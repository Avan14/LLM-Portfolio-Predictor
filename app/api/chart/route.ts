/**
 * GET /api/chart?symbol=...&tf=1D&range=1M
 * Returns chart data (OHLCV candles) for a symbol
 */

import { NextRequest, NextResponse } from 'next/server'
import { ChartData, ChartQueryParams, Timeframe } from '@/lib/types'
import { createDataAdapter } from '@/lib/data/adapters'
import { cache } from '@/lib/cache'
import { BENCHMARK_INDEX } from '@/lib/universe'

export const dynamic = 'force-dynamic'

function getDateRange(timeframe: Timeframe): { start: string; end: string } {
  const end = new Date()
  const start = new Date()

  switch (timeframe) {
    case '1D':
      start.setDate(start.getDate() - 1)
      break
    case '1W':
      start.setDate(start.getDate() - 7)
      break
    case '1M':
      start.setMonth(start.getMonth() - 1)
      break
    case '3M':
      start.setMonth(start.getMonth() - 3)
      break
    case '1Y':
      start.setFullYear(start.getFullYear() - 1)
      break
    case 'ALL':
      start.setFullYear(start.getFullYear() - 5) // 5 years default
      break
  }

  return {
    start: start.toISOString().split('T')[0],
    end: end.toISOString().split('T')[0],
  }
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const symbol = searchParams.get('symbol')?.toUpperCase()
    const tf = (searchParams.get('tf') || '1M') as Timeframe
    const range = searchParams.get('range')

    if (!symbol) {
      return NextResponse.json({ error: 'Symbol parameter is required' }, { status: 400 })
    }

    // Check cache
    const cacheKey = cache.chartKey(symbol, tf, range || 'default')
    const cached = cache.get<ChartData>(cacheKey)

    if (cached) {
      return NextResponse.json(cached, {
        headers: {
          'X-Cache': 'HIT',
        },
      })
    }

    // Get date range
    const { start, end } = getDateRange(tf)

    // Fetch data
    const adapter = createDataAdapter()
    let candles

    try {
      candles = await adapter.getCandles(symbol, start, end)
    } catch (error) {
      console.error(`Error fetching candles for ${symbol}:`, error)

      // Fallback to index data if symbol data unavailable
      try {
        candles = await adapter.getIndexCandles(BENCHMARK_INDEX, start, end)
      } catch (indexError) {
        console.error('Error fetching index data:', indexError)
        return NextResponse.json(
          { error: 'Failed to load chart data' },
          { status: 500 }
        )
      }
    }

    const chartData: ChartData = {
      symbol,
      timeframe: tf,
      candles,
      lastUpdated: new Date().toISOString(),
    }

    // Cache for 15 minutes
    cache.set(cacheKey, chartData, 900)

    return NextResponse.json(chartData, {
      headers: {
        'X-Cache': 'MISS',
      },
    })
  } catch (error) {
    console.error('Error in /api/chart:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

