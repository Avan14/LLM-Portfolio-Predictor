/**
 * Backtest library entry point
 */

import { Candle, PortfolioWeight, BacktestResult, BacktestMetrics } from '@/lib/types'
import { calculateReturns, calculatePortfolioReturns, calculateEquityCurve, alignCandlesByDate } from './portfolio'
import { calculateAllMetrics } from './metrics'

/**
 * Run backtest for a portfolio
 */
export async function runBacktest(
  weights: PortfolioWeight[],
  candlesBySymbol: Record<string, Candle[]>,
  benchmarkCandles: Candle[],
  startDate: string,
  endDate: string
): Promise<BacktestResult> {
  // Align all candles by date
  const { dates, aligned } = alignCandlesByDate(candlesBySymbol)

  // Filter by date range
  const startIdx = dates.findIndex((d) => d >= startDate)
  const endIdx = dates.findIndex((d) => d > endDate)
  const filteredDates = dates.slice(
    Math.max(0, startIdx),
    endIdx > 0 ? endIdx : dates.length
  )

  if (filteredDates.length === 0) {
    throw new Error('No data available for backtest period')
  }

  // Calculate returns for each stock
  const stockReturns: Record<string, number[]> = {}
  for (const symbol of Object.keys(aligned)) {
    const symbolCandles = aligned[symbol].filter((c) => filteredDates.includes(c.date))
    stockReturns[symbol] = calculateReturns(symbolCandles)
  }

  // Calculate benchmark returns
  const benchmarkFiltered = benchmarkCandles.filter(
    (c) => c.date >= startDate && c.date <= endDate
  )
  const benchmarkReturns = calculateReturns(benchmarkFiltered)

  // Calculate portfolio returns
  const portfolioReturns = calculatePortfolioReturns(stockReturns, weights)

  // Align portfolio and benchmark returns (take minimum length)
  const minLength = Math.min(portfolioReturns.length, benchmarkReturns.length)
  const alignedPortfolioReturns = portfolioReturns.slice(0, minLength)
  const alignedBenchmarkReturns = benchmarkReturns.slice(0, minLength)

  // Calculate equity curve
  const equityCurve = calculateEquityCurve(alignedPortfolioReturns)

  // Calculate metrics
  const metrics = calculateAllMetrics(
    alignedPortfolioReturns,
    alignedBenchmarkReturns,
    equityCurve
  )

  // Create equity curve data points
  const equityCurveData = equityCurve.map((value, idx) => ({
    date: filteredDates[Math.min(idx, filteredDates.length - 1)],
    value,
  }))

  return {
    metrics,
    equityCurve: equityCurveData,
    weights,
    model: 'unknown' as any, // Will be set by caller
  }
}

export * from './portfolio'
export * from './metrics'

