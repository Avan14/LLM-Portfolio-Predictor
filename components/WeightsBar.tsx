/**
 * Weights Bar Component
 * Displays portfolio weights as a mini bar chart
 */

'use client'

import { PortfolioWeight } from '@/lib/types'

interface WeightsBarProps {
  weights: PortfolioWeight[]
}

export default function WeightsBar({ weights }: WeightsBarProps) {
  // Sort by weight descending and take top 10
  const topWeights = [...weights]
    .sort((a, b) => b.weight - a.weight)
    .slice(0, 10)

  const maxWeight = Math.max(...weights.map((w) => w.weight))

  return (
    <div className="space-y-3">
      <h4 className="text-sm font-semibold text-white">Portfolio Weights (Top 10)</h4>
      <div className="space-y-2">
        {topWeights.map((weight) => (
          <div key={weight.ticker} className="flex items-center gap-3">
            <div className="w-24 text-xs font-medium text-gray-300 truncate">{weight.ticker}</div>
            <div className="flex-1 bg-navy-900 rounded-full h-3 relative overflow-hidden border border-navy-700">
              <div
                className="bg-gradient-to-r from-blue-500 to-purple-500 h-full rounded-full transition-all"
                style={{ width: `${(weight.weight / maxWeight) * 100}%` }}
              />
            </div>
            <div className="w-14 text-xs font-semibold text-white text-right">
              {(weight.weight * 100).toFixed(1)}%
            </div>
          </div>
        ))}
      </div>
      {weights.length > 10 && (
        <div className="text-xs text-gray-400 mt-2 italic">
          + {weights.length - 10} more stocks
        </div>
      )}
    </div>
  )
}

