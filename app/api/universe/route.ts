/**
 * GET /api/universe
 * Returns allowed symbols and last refresh timestamp
 */

import { NextResponse } from 'next/server'
import { getAllowedSymbols, getLastRefresh } from '@/lib/universe'
import { UniverseResponse } from '@/lib/types'
import { cache } from '@/lib/cache'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const cacheKey = 'universe:all'
    const cached = cache.get<UniverseResponse>(cacheKey)

    if (cached) {
      return NextResponse.json(cached, {
        headers: {
          'X-Cache': 'HIT',
        },
      })
    }

    const response: UniverseResponse = {
      symbols: getAllowedSymbols(),
      lastRefresh: getLastRefresh(),
    }

    // Cache for 1 hour
    cache.set(cacheKey, response, 3600)

    return NextResponse.json(response, {
      headers: {
        'X-Cache': 'MISS',
      },
    })
  } catch (error) {
    console.error('Error fetching universe:', error)
    return NextResponse.json(
      { error: 'Failed to fetch universe' },
      { status: 500 }
    )
  }
}

