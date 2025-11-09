/**
 * Portfolio calculation utilities
 */

import { Candle, PortfolioWeight } from '@/lib/types'

/**
 * Calculate daily returns from candles
 */
export function calculateReturns(candles: Candle[]): number[] {
  const returns: number[] = []
  for (let i = 1; i < candles.length; i++) {
    const prevClose = candles[i - 1].close
    const currentClose = candles[i].close
    returns.push((currentClose - prevClose) / prevClose)
  }
  return returns
}

/**
 * Calculate portfolio returns from individual stock returns and weights
 */
export function calculatePortfolioReturns(
  stockReturns: Record<string, number[]>,
  weights: PortfolioWeight[]
): number[] {
  const tickers = weights.map((w) => w.ticker)
  const numDays = Math.min(...tickers.map((t) => stockReturns[t]?.length || 0))

  if (numDays === 0) {
    return []
  }

  const portfolioReturns: number[] = []

  for (let day = 0; day < numDays; day++) {
    let dayReturn = 0
    for (const weight of weights) {
      const stockReturn = stockReturns[weight.ticker]?.[day] || 0
      dayReturn += weight.weight * stockReturn
    }
    portfolioReturns.push(dayReturn)
  }

  return portfolioReturns
}

/**
 * Calculate cumulative equity curve from returns
 */
export function calculateEquityCurve(returns: number[], initialValue = 1): number[] {
  const equityCurve: number[] = [initialValue]
  let currentValue = initialValue

  for (const ret of returns) {
    currentValue *= 1 + ret
    equityCurve.push(currentValue)
  }

  return equityCurve
}

/**
 * Align candles by date for multiple symbols
 */
export function alignCandlesByDate(
  candlesBySymbol: Record<string, Candle[]>
): { dates: string[]; aligned: Record<string, Candle[]> } {
  // Get all unique dates
  const allDates = new Set<string>()
  for (const candles of Object.values(candlesBySymbol)) {
    for (const candle of candles) {
      allDates.add(candle.date)
    }
  }

  const sortedDates = Array.from(allDates).sort()

  // Create aligned candles (forward fill missing days)
  const aligned: Record<string, Candle[]> = {}
  for (const symbol of Object.keys(candlesBySymbol)) {
    const candles = candlesBySymbol[symbol]
    const candleMap = new Map(candles.map((c) => [c.date, c]))

    aligned[symbol] = sortedDates.map((date) => {
      if (candleMap.has(date)) {
        return candleMap.get(date)!
      }
      // Forward fill from previous day
      const prevCandle = aligned[symbol]?.[aligned[symbol].length - 1]
      if (prevCandle) {
        return {
          ...prevCandle,
          date,
        }
      }
      // Fallback: use first available candle
      return candles[0]
    })
  }

  return { dates: sortedDates, aligned }
}

