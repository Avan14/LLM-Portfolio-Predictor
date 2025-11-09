/**
 * Simple in-memory rate limiter
 * In production, use Redis or a dedicated service
 */

interface RateLimitEntry {
  count: number
  resetAt: number
}

class RateLimiter {
  private store: Map<string, RateLimitEntry> = new Map()
  private requestsPerMinute: number

  constructor(requestsPerMinute = 5) {
    this.requestsPerMinute = requestsPerMinute
    // Clean up expired entries every minute
    setInterval(() => this.cleanup(), 60000)
  }

  check(identifier: string): { allowed: boolean; remaining: number; resetAt: number } {
    const now = Date.now()
    const entry = this.store.get(identifier)

    if (!entry || now > entry.resetAt) {
      // Create new entry
      const resetAt = now + 60000 // 1 minute
      this.store.set(identifier, {
        count: 1,
        resetAt,
      })
      return {
        allowed: true,
        remaining: this.requestsPerMinute - 1,
        resetAt,
      }
    }

    if (entry.count >= this.requestsPerMinute) {
      return {
        allowed: false,
        remaining: 0,
        resetAt: entry.resetAt,
      }
    }

    entry.count++
    return {
      allowed: true,
      remaining: this.requestsPerMinute - entry.count,
      resetAt: entry.resetAt,
    }
  }

  private cleanup() {
    const now = Date.now()
    for (const [key, entry] of this.store.entries()) {
      if (now > entry.resetAt) {
        this.store.delete(key)
      }
    }
  }
}

export const rateLimiter = new RateLimiter(
  parseInt(process.env.RATE_LIMIT_REQUESTS_PER_MINUTE || '5', 10)
)

/**
 * Get client identifier from request
 */
export function getClientIdentifier(request: Request): string {
  // Try to get IP from headers (Vercel, Cloudflare, etc.)
  const forwarded = request.headers.get('x-forwarded-for')
  const realIp = request.headers.get('x-real-ip')
  const ip = forwarded?.split(',')[0] || realIp || 'unknown'

  return ip
}

