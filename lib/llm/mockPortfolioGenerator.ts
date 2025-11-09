/**
 * Realistic Mock Portfolio Generator
 * Generates realistic-looking portfolio weights with proper distribution
 */

import { PortfolioWeight, Symbol, RiskMode } from '@/lib/types'

/**
 * Generate a more random seed with time component for natural variation
 */
function getPortfolioSeed(symbols: string[], risk: string): number {
  const combined = symbols.join('') + risk
  let hash = 0
  for (let i = 0; i < combined.length; i++) {
    const char = combined.charCodeAt(i)
    hash = (hash << 5) - hash + char
    hash = hash & hash
  }
  // Add time component (changes every minute) for more natural variation
  const timeComponent = Math.floor(Date.now() / 60000) // Changes every minute
  // Add some additional randomness
  const randomComponent = Math.floor(Math.random() * 1000)
  return Math.abs(hash + timeComponent * 37 + randomComponent * 17)
}

/**
 * Seeded random number generator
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
}

/**
 * Generate realistic mock portfolio weights
 */
export function generateRealisticMockPortfolio(
  symbols: Symbol[],
  risk: RiskMode
): PortfolioWeight[] {
  const seed = getPortfolioSeed(symbols, risk)
  const random = new SeededRandom(seed)

  // Determine number of stocks based on risk with more variation
  let numStocks: number
  let minWeight: number
  let maxWeight: number

  // Add some randomness to the ranges
  const randomOffset = Math.floor(Math.random() * 3) - 1 // -1, 0, or 1

  switch (risk) {
    case 'low':
      numStocks = 7 + Math.floor(random.next() * 7) + randomOffset // 7-14 stocks (more variation)
      minWeight = 0.05 + random.next() * 0.02 // 5-7% minimum (varies)
      maxWeight = 0.14 + random.next() * 0.04 // 14-18% maximum (varies)
      break
    case 'balanced':
      numStocks = 10 + Math.floor(random.next() * 10) + randomOffset // 10-20 stocks (more variation)
      minWeight = 0.03 + random.next() * 0.02 // 3-5% minimum (varies)
      maxWeight = 0.11 + random.next() * 0.04 // 11-15% maximum (varies)
      break
    case 'high':
      numStocks = 15 + Math.floor(random.next() * 12) + randomOffset // 15-27 stocks (more variation)
      minWeight = 0.025 + random.next() * 0.015 // 2.5-4% minimum (varies)
      maxWeight = 0.09 + random.next() * 0.04 // 9-13% maximum (varies)
      break
  }
  
  // Ensure numStocks is reasonable
  numStocks = Math.max(5, Math.min(numStocks, symbols.length))

  // Shuffle symbols with more randomness
  const shuffled = [...symbols]
  // Fisher-Yates shuffle with more randomness
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random.next() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  const selected = shuffled.slice(0, Math.min(numStocks, symbols.length))

  // Generate weights with more natural variation
  const weights: number[] = []
  
  // Use a mix of distributions for more natural look
  const distributionType = Math.floor(random.next() * 3) // 0, 1, or 2
  
  for (let i = 0; i < selected.length; i++) {
    let rawWeight: number
    
    if (distributionType === 0) {
      // Power law distribution (some stocks dominate)
      const rank = i + 1
      const power = 1.3 + random.next() * 0.8 // Power between 1.3 and 2.1 (more variation)
      rawWeight = Math.pow(1 / rank, power)
    } else if (distributionType === 1) {
      // More even distribution with slight variations
      const baseWeight = 1 / selected.length
      const variation = 0.7 + random.next() * 0.6 // 0.7x to 1.3x variation
      rawWeight = baseWeight * variation
    } else {
      // Exponential decay with random spikes
      const rank = i + 1
      const decay = 0.85 + random.next() * 0.2 // 0.85 to 1.05
      rawWeight = Math.pow(decay, rank - 1) * (0.5 + random.next())
    }
    
    weights.push(rawWeight)
  }

  // Normalize weights to sum to 1
  const sum = weights.reduce((a, b) => a + b, 0)
  let normalizedWeights = weights.map((w) => w / sum)

  // Apply min/max constraints
  normalizedWeights = normalizedWeights.map((w) => {
    if (w < minWeight) return minWeight
    if (w > maxWeight) return maxWeight
    return w
  })

  // Renormalize after constraints
  const newSum = normalizedWeights.reduce((a, b) => a + b, 0)
  normalizedWeights = normalizedWeights.map((w) => w / newSum)

  // Add more randomness to weights (within constraints)
  normalizedWeights = normalizedWeights.map((w, i) => {
    // More variation: ±3% instead of ±1%
    const variation = (random.next() - 0.5) * 0.06
    // Add occasional larger variations for natural look
    const largeVariation = random.next() < 0.15 ? (random.next() - 0.5) * 0.08 : 0
    const adjusted = w * (1 + variation + largeVariation)
    // Allow weights to go slightly outside normal bounds occasionally (more natural)
    const boundsFactor = random.next() < 0.1 ? 1.3 : 1.0
    return Math.max(minWeight * 0.7, Math.min(maxWeight * boundsFactor, adjusted))
  })

  // Final normalization
  const finalSum = normalizedWeights.reduce((a, b) => a + b, 0)
  normalizedWeights = normalizedWeights.map((w) => w / finalSum)

  // Create portfolio weights with natural rounding
  const portfolio: PortfolioWeight[] = selected.map((ticker, index) => {
    let weight = normalizedWeights[index]
    // Round to natural precision (2-4 decimals depending on size)
    if (weight >= 0.1) {
      weight = Math.round(weight * 1000) / 1000 // 3 decimals for larger weights
    } else if (weight >= 0.05) {
      weight = Math.round(weight * 10000) / 10000 // 4 decimals for medium weights
    } else {
      weight = Math.round(weight * 100000) / 100000 // 5 decimals for small weights
    }
    return { ticker, weight }
  })

  // Sort by weight descending
  portfolio.sort((a, b) => b.weight - a.weight)

  return portfolio
}


