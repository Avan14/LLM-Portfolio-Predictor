/**
 * POST /api/backtest
 * Runs backtest for a portfolio
 */

import { NextRequest, NextResponse } from 'next/server'
import { PortfolioWeight } from '@/lib/types'
import { runBacktest } from '@/lib/backtest'
import { createDataAdapter } from '@/lib/data/adapters'
import { BENCHMARK_INDEX } from '@/lib/universe'

export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { weights, start, end } = body

    if (!weights || !start || !end) {
      return NextResponse.json(
        { error: 'Missing required fields: weights, start, end' },
        { status: 400 }
      )
    }

    const adapter = createDataAdapter()
    const symbols = weights.map((w: PortfolioWeight) => w.ticker)

    // Fetch benchmark data
    const benchmarkCandles = await adapter.getIndexCandles(BENCHMARK_INDEX, start, end)

    // Fetch stock data
    const candlesBySymbol: Record<string, any[]> = {}
    for (const symbol of symbols) {
      try {
        candlesBySymbol[symbol] = await adapter.getCandles(symbol, start, end)
      } catch (err) {
        console.error(`Error fetching data for ${symbol}:`, err)
      }
    }

    // Run backtest
    const result = await runBacktest(
      weights,
      candlesBySymbol,
      benchmarkCandles,
      start,
      end
    )

    // Set model if provided
    if (body.model) {
      result.model = body.model
    }

    return NextResponse.json(result)
  } catch (error) {
    console.error('Error in /api/backtest:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

