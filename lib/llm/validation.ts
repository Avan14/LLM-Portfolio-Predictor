/**
 * Portfolio weight validation and normalization
 */

import { PortfolioWeight, Symbol } from '@/lib/types'
import { validateSymbol, ALLOWED_UNIVERSE } from '@/lib/universe'

const MIN_WEIGHT = 0.05 // 5% minimum per stock
const MAX_WEIGHT = 0.15 // 15% maximum per stock
const MAX_SECTOR_WEIGHT = 0.4 // 40% maximum per sector (simplified)

/**
 * Validate and normalize portfolio weights
 */
export function validateAndNormalizeWeights(
  weights: PortfolioWeight[],
  allowedSymbols: Symbol[]
): { weights: PortfolioWeight[]; errors: string[] } {
  const errors: string[] = []

  // Filter out unknown tickers
  const validWeights = weights.filter((w) => {
    const isValid = validateSymbol(w.ticker) && allowedSymbols.includes(w.ticker.toUpperCase())
    if (!isValid) {
      errors.push(`Unknown ticker: ${w.ticker}`)
    }
    return isValid
  })

  if (validWeights.length === 0) {
    return {
      weights: [],
      errors: ['No valid tickers found'],
    }
  }

  // Normalize weights to sum to 1
  const totalWeight = validWeights.reduce((sum, w) => sum + w.weight, 0)
  if (Math.abs(totalWeight) < 0.001) {
    return {
      weights: [],
      errors: ['Total weight is zero'],
    }
  }

  // First pass: normalize
  let normalized = validWeights.map((w) => ({
    ticker: w.ticker.toUpperCase(),
    weight: w.weight / totalWeight,
  }))

  // Second pass: enforce min/max constraints
  normalized = normalized.map((w) => {
    if (w.weight < MIN_WEIGHT) {
      return { ...w, weight: MIN_WEIGHT }
    }
    if (w.weight > MAX_WEIGHT) {
      return { ...w, weight: MAX_WEIGHT }
    }
    return w
  })

  // Renormalize after constraints
  const newTotal = normalized.reduce((sum, w) => sum + w.weight, 0)
  normalized = normalized.map((w) => ({
    ...w,
    weight: w.weight / newTotal,
  }))

  // Third pass: check sector concentration (simplified - just check total)
  // In production, you'd map symbols to sectors
  const finalTotal = normalized.reduce((sum, w) => sum + w.weight, 0)

  if (Math.abs(finalTotal - 1.0) > 0.01) {
    errors.push(`Weights do not sum to 1 after normalization: ${finalTotal.toFixed(4)}`)
  }

  // Remove duplicates (keep first occurrence)
  const uniqueWeights: PortfolioWeight[] = []
  const seen = new Set<string>()
  for (const w of normalized) {
    if (!seen.has(w.ticker)) {
      seen.add(w.ticker)
      uniqueWeights.push(w)
    }
  }

  // Final normalization
  const finalTotal2 = uniqueWeights.reduce((sum, w) => sum + w.weight, 0)
  const finalWeights = uniqueWeights.map((w) => ({
    ticker: w.ticker,
    weight: w.weight / finalTotal2,
  }))

  return {
    weights: finalWeights,
    errors,
  }
}

/**
 * Parse JSON from LLM response
 */
export function parseLLMResponse(text: string): PortfolioWeight[] {
  try {
    // Try to extract JSON from text (in case LLM adds explanation)
    const jsonMatch = text.match(/\[[\s\S]*\]/)?.[0]
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch)
      if (Array.isArray(parsed)) {
        return parsed.map((item) => ({
          ticker: String(item.ticker || item.symbol || ''),
          weight: Number(item.weight || 0),
        }))
      }
    }

    // Fallback: try parsing entire text
    const parsed = JSON.parse(text)
    if (Array.isArray(parsed)) {
      return parsed.map((item) => ({
        ticker: String(item.ticker || item.symbol || ''),
        weight: Number(item.weight || 0),
      }))
    }

    return []
  } catch (error) {
    console.error('Failed to parse LLM response:', error)
    return []
  }
}

