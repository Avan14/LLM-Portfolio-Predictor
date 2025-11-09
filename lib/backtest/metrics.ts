/**
 * Backtest metrics calculations
 */

import { BacktestMetrics } from '@/lib/types'

/**
 * Calculate annualized volatility from returns
 */
export function calculateAnnualizedVolatility(returns: number[], tradingDaysPerYear = 252): number {
  if (returns.length === 0) {
    return 0
  }

  const mean = returns.reduce((sum, r) => sum + r, 0) / returns.length
  const variance =
    returns.reduce((sum, r) => sum + Math.pow(r - mean, 2), 0) / returns.length
  const stdDev = Math.sqrt(variance)

  return stdDev * Math.sqrt(tradingDaysPerYear)
}

/**
 * Calculate cumulative return from returns array
 */
export function calculateCumulativeReturn(returns: number[]): number {
  if (returns.length === 0) {
    return 0
  }

  return returns.reduce((product, r) => product * (1 + r), 1) - 1
}

/**
 * Calculate beta (portfolio vs benchmark)
 */
export function calculateBeta(portfolioReturns: number[], benchmarkReturns: number[]): number {
  if (portfolioReturns.length !== benchmarkReturns.length || portfolioReturns.length === 0) {
    return 0
  }

  // Calculate covariance and variance
  const portfolioMean = portfolioReturns.reduce((sum, r) => sum + r, 0) / portfolioReturns.length
  const benchmarkMean = benchmarkReturns.reduce((sum, r) => sum + r, 0) / benchmarkReturns.length

  let covariance = 0
  let benchmarkVariance = 0

  for (let i = 0; i < portfolioReturns.length; i++) {
    const portDiff = portfolioReturns[i] - portfolioMean
    const benchDiff = benchmarkReturns[i] - benchmarkMean
    covariance += portDiff * benchDiff
    benchmarkVariance += benchDiff * benchDiff
  }

  covariance /= portfolioReturns.length
  benchmarkVariance /= benchmarkReturns.length

  if (benchmarkVariance === 0) {
    return 0
  }

  return covariance / benchmarkVariance
}

/**
 * Calculate Sharpe ratio
 */
export function calculateSharpeRatio(
  returns: number[],
  riskFreeRate = 0.05,
  tradingDaysPerYear = 252
): number {
  if (returns.length === 0) {
    return 0
  }

  const meanReturn = returns.reduce((sum, r) => sum + r, 0) / returns.length
  const annualizedReturn = meanReturn * tradingDaysPerYear
  const volatility = calculateAnnualizedVolatility(returns, tradingDaysPerYear)

  if (volatility === 0) {
    return 0
  }

  const excessReturn = annualizedReturn - riskFreeRate
  return excessReturn / volatility
}

/**
 * Calculate maximum drawdown
 */
export function calculateMaxDrawdown(equityCurve: number[]): number {
  if (equityCurve.length === 0) {
    return 0
  }

  let maxDrawdown = 0
  let peak = equityCurve[0]

  for (const value of equityCurve) {
    if (value > peak) {
      peak = value
    }
    const drawdown = (peak - value) / peak
    if (drawdown > maxDrawdown) {
      maxDrawdown = drawdown
    }
  }

  return maxDrawdown
}

/**
 * Calculate all metrics
 */
export function calculateAllMetrics(
  portfolioReturns: number[],
  benchmarkReturns: number[],
  equityCurve: number[],
  riskFreeRate = 0.05
): BacktestMetrics {
  return {
    cumulativeReturn: calculateCumulativeReturn(portfolioReturns),
    annualizedVolatility: calculateAnnualizedVolatility(portfolioReturns),
    beta: calculateBeta(portfolioReturns, benchmarkReturns),
    sharpeRatio: calculateSharpeRatio(portfolioReturns, riskFreeRate),
    maxDrawdown: calculateMaxDrawdown(equityCurve),
  }
}

