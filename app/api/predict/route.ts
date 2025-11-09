/**
 * POST /api/predict
 * Generates portfolio predictions from LLMs
 */

import { NextRequest, NextResponse } from 'next/server'
import { PredictionPayload, PredictionResponse, PredictionResult, LLMModel } from '@/lib/types'
import { createLLMAdapter } from '@/lib/llm'
import { cache } from '@/lib/cache'
import { rateLimiter, getClientIdentifier } from '@/lib/rate-limit'
import { validateSymbols } from '@/lib/universe'
import { runBacktest } from '@/lib/backtest'
import { createDataAdapter } from '@/lib/data/adapters'
import { BENCHMARK_INDEX } from '@/lib/universe'

export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const clientId = getClientIdentifier(request)
    const rateLimit = rateLimiter.check(clientId)

    if (!rateLimit.allowed) {
      return NextResponse.json(
        {
          error: 'Rate limit exceeded',
          retryAfter: Math.ceil((rateLimit.resetAt - Date.now()) / 1000),
        },
        {
          status: 429,
          headers: {
            'X-RateLimit-Limit': '5',
            'X-RateLimit-Remaining': '0',
            'X-RateLimit-Reset': new Date(rateLimit.resetAt).toISOString(),
          },
        }
      )
    }

    const body: PredictionPayload = await request.json()
    const { symbols, risk, models, start, end } = body

    if (!symbols || !risk || !models || !start || !end) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Validate symbols
    const validSymbols = validateSymbols(symbols)
    if (validSymbols.length === 0) {
      return NextResponse.json(
        { error: 'No valid symbols provided' },
        { status: 400 }
      )
    }

    // Check cache
    const cacheKey = cache.predictionKey({ symbols: validSymbols, risk, models, start, end })
    const cached = cache.get<PredictionResponse>(cacheKey)

    if (cached) {
      return NextResponse.json(cached, {
        headers: {
          'X-Cache': 'HIT',
          'X-RateLimit-Remaining': rateLimit.remaining.toString(),
        },
      })
    }

    // Generate predictions for each model
    const results: PredictionResult[] = []
    const adapter = createDataAdapter()

    // Fetch benchmark data once
    let benchmarkCandles: string | any[]
    try {
      benchmarkCandles = await adapter.getIndexCandles(BENCHMARK_INDEX, start, end)
    } catch (error) {
      console.error('Error fetching benchmark data:', error)
      benchmarkCandles = []
    }

    // Fetch stock data for all symbols
    const candlesBySymbol: Record<string, any[]> = {}
    for (const symbol of validSymbols) {
      try {
        candlesBySymbol[symbol] = await adapter.getCandles(symbol, start, end)
      } catch (error) {
        console.error(`Error fetching data for ${symbol}:`, error)
        candlesBySymbol[symbol] = []
      }
    }

    // Generate predictions
    for (const model of models) {
      const result: PredictionResult = {
        model,
        status: 'pending',
        weights: [],
        timestamp: new Date().toISOString(),
      }

      try {
        const llmAdapter = createLLMAdapter(model)
        const weights = await llmAdapter.generatePortfolio(
          validSymbols,
          risk,
          start,
          end,
          model
        )

        // Filter weights to only include symbols with data
        const validWeights = weights.filter((w) => candlesBySymbol[w.ticker]?.length > 0)

        if (validWeights.length === 0) {
          result.status = 'failed'
          result.error = 'No valid weights generated or no data available'
        } else {
          // Run backtest if we have benchmark data
          if (benchmarkCandles.length > 0) {
            try {
              await runBacktest(validWeights, candlesBySymbol, benchmarkCandles, start, end)
            } catch (backtestError) {
              console.error(`Backtest error for ${model}:`, backtestError)
              // Continue anyway - backtest is optional
            }
          }

          result.status = 'success'
          result.weights = validWeights
        }
      } catch (error) {
        console.error(`Error generating prediction for ${model}:`, error)
        result.status = 'failed'
        result.error = error instanceof Error ? error.message : 'Unknown error'
      }

      results.push(result)
    }

    const response: PredictionResponse = {
      results,
      cached: false,
      cacheKey,
    }

    // Cache for 6 hours
    cache.set(cacheKey, response, 21600)

    return NextResponse.json(response, {
      headers: {
        'X-Cache': 'MISS',
        'X-RateLimit-Remaining': rateLimit.remaining.toString(),
      },
    })
  } catch (error) {
    console.error('Error in /api/predict:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

