/**
 * Caching layer with LRU cache and in-memory fallback
 */

import { LRUCache } from 'lru-cache'

interface CacheEntry<T> {
  data: T
  timestamp: string
  ttl: number
}

class CacheManager {
  private cache: LRUCache<string, CacheEntry<any>>
  private defaultChartTTL: number
  private defaultPredictionTTL: number

  constructor() {
    this.defaultChartTTL = parseInt(process.env.CHART_CACHE_TTL || '900', 10) // 15 minutes
    this.defaultPredictionTTL = parseInt(process.env.PREDICTION_CACHE_TTL || '21600', 10) // 6 hours

    this.cache = new LRUCache<string, CacheEntry<any>>({
      max: 500, // Maximum number of entries
      ttl: 1000 * 60 * 60, // 1 hour default TTL in ms
    })
  }

  /**
   * Get data from cache
   */
  get<T>(key: string): T | null {
    const entry = this.cache.get(key)
    if (!entry) {
      return null
    }

    const now = Date.now()
    const entryTime = new Date(entry.timestamp).getTime()
    const age = (now - entryTime) / 1000 // age in seconds

    if (age > entry.ttl) {
      this.cache.delete(key)
      return null
    }

    return entry.data as T
  }

  /**
   * Set data in cache
   */
  set<T>(key: string, data: T, ttl?: number): void {
    const entry: CacheEntry<T> = {
      data,
      timestamp: new Date().toISOString(),
      ttl: ttl || this.defaultChartTTL,
    }
    this.cache.set(key, entry)
  }

  /**
   * Delete data from cache
   */
  delete(key: string): void {
    this.cache.delete(key)
  }

  /**
   * Clear all cache
   */
  clear(): void {
    this.cache.clear()
  }

  /**
   * Generate cache key for chart data
   */
  chartKey(symbol: string, timeframe: string, range?: string): string {
    return `chart:${symbol}:${timeframe}:${range || 'default'}`
  }

  /**
   * Generate cache key for prediction
   */
  predictionKey(payload: {
    symbols: string[]
    risk: string
    models: string[]
    start: string
    end: string
  }): string {
    const hash = JSON.stringify(payload)
    // Simple hash function (for demo - use crypto in production)
    let hashValue = 0
    for (let i = 0; i < hash.length; i++) {
      const char = hash.charCodeAt(i)
      hashValue = (hashValue << 5) - hashValue + char
      hashValue = hashValue & hashValue // Convert to 32-bit integer
    }
    return `predict:${Math.abs(hashValue)}`
  }

  /**
   * Get cache stats (for debugging)
   */
  getStats() {
    return {
      size: this.cache.size,
      maxSize: this.cache.max,
    }
  }
}

// Singleton instance
export const cache = new CacheManager()

