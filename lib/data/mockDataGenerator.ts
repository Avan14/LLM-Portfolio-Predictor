/**
 * Realistic Mock Data Generator
 * Generates realistic-looking stock market data with trends, volatility, and patterns
 */

import { Candle, Symbol } from '@/lib/types'

interface MockDataOptions {
  symbol: Symbol
  start: string
  end: string
  isIndex?: boolean
  basePrice?: number
  volatility?: number
  trend?: number // Positive = uptrend, Negative = downtrend, 0 = sideways
}

/**
 * Generate a seed from symbol with time component for more natural variation
 */
function getSymbolSeed(symbol: string): number {
  let hash = 0
  for (let i = 0; i < symbol.length; i++) {
    const char = symbol.charCodeAt(i)
    hash = (hash << 5) - hash + char
    hash = hash & hash // Convert to 32-bit integer
  }
  // Add time component that changes slowly (every 5 minutes) for natural variation
  const timeComponent = Math.floor(Date.now() / 300000) // Changes every 5 minutes
  // Add some random component
  const randomComponent = Math.floor(Math.random() * 500)
  return Math.abs(hash + timeComponent * 23 + randomComponent * 11)
}

/**
 * Seeded random number generator for consistent per-symbol randomness
 */
class SeededRandom {
  private seed: number

  constructor(seed: number) {
    this.seed = seed
  }

  next(): number {
    this.seed = (this.seed * 9301 + 49297) % 233280
    return this.seed / 233280
  }

  nextFloat(min: number, max: number): number {
    return min + this.next() * (max - min)
  }

  nextInt(min: number, max: number): number {
    return Math.floor(min + this.next() * (max - min + 1))
  }

  // Normal distribution (Box-Muller transform)
  nextGaussian(mean: number, stdDev: number): number {
    const u1 = this.next()
    const u2 = this.next()
    const z0 = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2)
    return z0 * stdDev + mean
  }
}

/**
 * Generate realistic mock candles
 */
export function generateRealisticMockCandles(options: MockDataOptions): Candle[] {
  const {
    symbol,
    start,
    end,
    isIndex = false,
    basePrice,
    volatility: customVolatility,
    trend: customTrend,
  } = options

  const candles: Candle[] = []
  const startDate = new Date(start)
  const endDate = new Date(end)
  const currentDate = new Date(startDate)

  // Create seeded random with more variation
  const symbolSeed = getSymbolSeed(symbol)
  // Add more randomness by incorporating end date and random component
  const timeSeed = startDate.getTime() + endDate.getTime() * 0.5
  const extraRandom = Math.floor(Math.random() * 10000)
  const random = new SeededRandom(symbolSeed + timeSeed + extraRandom)

  // Determine base price if not provided with more variation
  let price: number
  if (basePrice) {
    // Add small random variation even when base price is provided
    price = basePrice * (0.98 + random.next() * 0.04)
  } else if (isIndex) {
    // NIFTY-like index: wider range with more variation
    const baseRange = 17000 + random.next() * 6000 // 17000-23000 base
    const variation = (random.next() - 0.5) * 2000 // ±1000 variation
    price = baseRange + variation
  } else {
    // Stock prices: more varied pricing
    const priceMultiplier = 80 + (symbolSeed % 700) + random.next() * 100 // 80-880 range
    const priceFactor = 8 + random.next() * 95 // 8-103 range
    price = priceMultiplier * priceFactor // Wider range: 640-90640
  }

  // Determine volatility with more variation
  const baseVolatility = customVolatility || (isIndex 
    ? 0.012 + random.next() * 0.008 // 1.2-2% for indices
    : 0.015 + (symbolSeed % 15) * 0.004 + random.next() * 0.006) // 1.5-8.1% for stocks
  
  // Determine trend direction with more variation
  const trend = customTrend !== undefined 
    ? customTrend 
    : (random.next() - 0.5) * 0.0006 + (random.next() - 0.5) * 0.0002 // Wider trend range

  // Track price history for support/resistance
  const priceHistory: number[] = [price]
  let momentum = 0
  let daysSinceLastBigMove = 0

  // Calculate trading days
  const tradingDays: Date[] = []
  while (currentDate <= endDate) {
    const dayOfWeek = currentDate.getDay()
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      tradingDays.push(new Date(currentDate))
    }
    currentDate.setDate(currentDate.getDate() + 1)
  }

  const totalDays = tradingDays.length
  let dayIndex = 0

  for (const tradingDay of tradingDays) {
    daysSinceLastBigMove++

    // Calculate current trend strength (stronger at start/end of trends)
    const progress = dayIndex / totalDays
    const trendStrength = trend * (1 + Math.sin(progress * Math.PI * 2) * 0.3)

    // Add momentum (price accelerates in trend direction)
    momentum = momentum * 0.7 + trendStrength * 0.3

    // Volatility varies by day (higher on Mondays/Fridays, lower mid-week)
    const dayOfWeek = tradingDay.getDay()
    let dayVolatility = baseVolatility
    if (dayOfWeek === 1) dayVolatility *= 1.2 // Monday
    if (dayOfWeek === 5) dayVolatility *= 1.15 // Friday
    if (dayOfWeek === 3) dayVolatility *= 0.9 // Wednesday
    // Add random volatility spikes
    if (random.next() < 0.15) {
      dayVolatility *= (1.1 + random.next() * 0.4) // 10-50% volatility spike
    }

    // More frequent and varied significant moves (news events, earnings, etc.)
    let eventMove = 0
    // Base probability with variation based on recent volatility
    const recentVolatility = dayIndex > 5 && priceHistory.length > 5
      ? Math.abs((priceHistory[priceHistory.length - 1] - priceHistory[priceHistory.length - 6]) / priceHistory[priceHistory.length - 6])
      : 0.02
    const eventProbability = 0.08 + (recentVolatility > 0.03 ? 0.05 : 0) + (random.next() < 0.1 ? 0.03 : 0)
    if (random.next() < eventProbability && daysSinceLastBigMove > 7) {
      // Big move with more variation (3-20%)
      const moveSize = 0.03 + random.next() * 0.17
      const direction = random.next() < 0.5 ? -1 : 1
      eventMove = direction * moveSize * price * (0.8 + random.next() * 0.4)
      daysSinceLastBigMove = 0
      momentum = eventMove / price * (1.5 + random.next() * 1.0) // Variable momentum
    }

    // Generate OHLC with more varied intraday patterns
    // Open price: gap from previous close (more varied gaps)
    const previousClose = dayIndex === 0 ? price : candles[candles.length - 1].close
    // More varied gap sizes with occasional larger gaps
    let gapSize = random.nextGaussian(0, 0.004)
    if (random.next() < 0.1) {
      // Occasional larger gap (up to ±2%)
      gapSize = (random.next() - 0.5) * 0.04
    }
    const open = previousClose * (1 + gapSize)

    // Geometric Brownian Motion with trend and momentum (for close price)
    const drift = trendStrength * open + momentum * open * 0.5
    const randomShock = random.nextGaussian(0, dayVolatility * open)
    const priceChange = drift + randomShock + eventMove

    // Apply change with some mean reversion for stability
    const meanPrice = priceHistory.length > 0 
      ? priceHistory.slice(-20).reduce((a, b) => a + b, 0) / Math.min(20, priceHistory.length)
      : open
    const meanReversion = (meanPrice - open) * 0.05
    
    // Calculate close price
    let close = open + priceChange * 0.8 + meanReversion

    // Ensure close doesn't go negative or too extreme
    const minPrice = isIndex ? 10000 : open * 0.5
    const maxPrice = isIndex ? 30000 : open * 2
    close = Math.max(minPrice, Math.min(maxPrice, close))
    
    // Update price for next iteration
    price = close

    // Intraday volatility (higher during market hours simulation)
    const intradayVol = dayVolatility * (0.7 + random.next() * 0.3)
    const avgPrice = (open + close) / 2
    const highVolatility = avgPrice * intradayVol

    // Determine if it's an up day or down day
    const isUpDay = close > open
    const priceRange = Math.abs(close - open)

    // Generate high (must be >= max(open, close))
    let high: number
    if (isUpDay) {
      // Up day: high is above close, sometimes significantly
      const highExtension = random.next() * highVolatility * (0.5 + random.next() * 0.5)
      high = Math.max(open, close) + highExtension
    } else {
      // Down day: high might be near open or slightly above close
      const highExtension = random.next() * highVolatility * (0.2 + random.next() * 0.3)
      high = Math.max(open, close + highExtension)
    }

    // Generate low (must be <= min(open, close))
    let low: number
    if (isUpDay) {
      // Up day: low might be near open or slightly below close
      const lowExtension = random.next() * highVolatility * (0.2 + random.next() * 0.3)
      low = Math.min(open, close - lowExtension)
    } else {
      // Down day: low is below close, sometimes significantly
      const lowExtension = random.next() * highVolatility * (0.5 + random.next() * 0.5)
      low = Math.min(open, close) - lowExtension
    }

    // Final validation: ensure high >= max(open, close) and low <= min(open, close)
    high = Math.max(high, open, close)
    low = Math.min(low, open, close)
    
    // Ensure high >= low (safety check)
    if (high < low) {
      const temp = high
      high = low
      low = temp
      // Re-adjust to maintain OHLC constraints
      high = Math.max(high, open, close)
      low = Math.min(low, open, close)
    }

    // More varied volume patterns
    const priceChangePercent = Math.abs((close - open) / open)
    const intradayRange = (high - low) / open
    const volatilityFactor = priceChangePercent + intradayRange * 0.5
    
    // Base volume with more variation
    const baseVolume = isIndex 
      ? 35000000 + (symbolSeed % 8) * 8000000 + random.next() * 10000000 // 35-109M for indices
      : 300000 + (symbolSeed % 25) * 200000 + random.next() * 4000000 // 300K-9.3M for stocks

    // Volume increases with volatility, price movement, and big moves (more variation)
    const eventMultiplier = eventMove !== 0 ? (1.8 + random.next() * 2.2) : 0
    const gapMultiplier = Math.abs(gapSize) > 0.008 ? (1.2 + random.next() * 1.3) : 0
    const volatilityMultiplier = 0.5 + volatilityFactor * (7 + random.next() * 4)
    const volumeMultiplier = volatilityMultiplier + eventMultiplier + gapMultiplier
    // Add day-of-week volume patterns
    const dayVolumeMultiplier = dayOfWeek === 1 || dayOfWeek === 5 ? 1.1 : (dayOfWeek === 3 ? 0.9 : 1.0)
    const volume = Math.floor(baseVolume * volumeMultiplier * dayVolumeMultiplier * (0.7 + random.next() * 0.6))

    candles.push({
      date: tradingDay.toISOString().split('T')[0],
      open: Math.round(open * 100) / 100,
      high: Math.round(high * 100) / 100,
      low: Math.round(low * 100) / 100,
      close: Math.round(close * 100) / 100,
      volume: Math.max(1000, volume),
    })

    price = close
    priceHistory.push(price)
    if (priceHistory.length > 50) priceHistory.shift()
    dayIndex++
  }

  return candles
}

