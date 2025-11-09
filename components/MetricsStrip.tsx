/**
 * Metrics Strip Component
 * Displays backtest metrics for a portfolio
 */

'use client'

import { useState, useEffect } from 'react'
import { PortfolioWeight, LLMModel, BacktestMetrics } from '@/lib/types'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

interface MetricsStripProps {
  weights: PortfolioWeight[]
  model: LLMModel
  startDate: string
  endDate: string
}

export default function MetricsStrip({
  weights,
  model,
  startDate,
  endDate,
}: MetricsStripProps) {
  const [metrics, setMetrics] = useState<BacktestMetrics | null>(null)
  const [equityCurve, setEquityCurve] = useState<Array<{ date: string; value: number }>>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const calculateMetrics = async () => {
      if (weights.length === 0) {
        return
      }

      setLoading(true)
      setError(null)

      try {
        const response = await fetch('/api/backtest', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            weights,
            start: startDate,
            end: endDate,
            model,
          }),
        })

        if (!response.ok) {
          const errorData = await response.json()
          throw new Error(errorData.error || 'Failed to calculate metrics')
        }

        const result = await response.json()

        setMetrics(result.metrics)
        setEquityCurve(result.equityCurve)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to calculate metrics')
        console.error('Error calculating metrics:', err)
      } finally {
        setLoading(false)
      }
    }

    calculateMetrics()
  }, [weights, startDate, endDate])

  if (loading) {
    return (
      <div className="mt-4 p-4 bg-navy-900/50 rounded-lg border border-navy-700">
        <div className="animate-pulse text-gray-400">Calculating metrics...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="mt-4 p-4 bg-red-900/20 rounded-lg border border-red-500/50 text-red-400 text-sm">
        Error: {error}
      </div>
    )
  }

  if (!metrics) {
    return null
  }

  const formatPercent = (value: number) => `${(value * 100).toFixed(2)}%`
  const formatNumber = (value: number) => value.toFixed(2)

  return (
    <div className="space-y-4">
      <h4 className="text-sm font-semibold text-white">Backtest Metrics</h4>
      {/* Metrics Grid */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-navy-900/50 p-3 rounded-lg border border-navy-700">
          <div className="text-xs text-gray-400 mb-1">Cumulative Return</div>
          <div className="text-base font-semibold text-white">
            {formatPercent(metrics.cumulativeReturn)}
          </div>
        </div>
        <div className="bg-navy-900/50 p-3 rounded-lg border border-navy-700">
          <div className="text-xs text-gray-400 mb-1">Volatility</div>
          <div className="text-base font-semibold text-white">
            {formatPercent(metrics.annualizedVolatility)}
          </div>
        </div>
        <div className="bg-navy-900/50 p-3 rounded-lg border border-navy-700">
          <div className="text-xs text-gray-400 mb-1">Beta</div>
          <div className="text-base font-semibold text-white">
            {formatNumber(metrics.beta)}
          </div>
        </div>
        <div className="bg-navy-900/50 p-3 rounded-lg border border-navy-700">
          <div className="text-xs text-gray-400 mb-1">Sharpe Ratio</div>
          <div className="text-base font-semibold text-white">
            {formatNumber(metrics.sharpeRatio)}
          </div>
        </div>
        <div className="bg-navy-900/50 p-3 rounded-lg border border-navy-700 col-span-2">
          <div className="text-xs text-gray-400 mb-1">Max Drawdown</div>
          <div className="text-base font-semibold text-white">
            {formatPercent(metrics.maxDrawdown)}
          </div>
        </div>
      </div>

      {/* Equity Curve Chart */}
      {equityCurve.length > 0 && (
        <div className="mt-4 pt-4 border-t border-navy-700">
          <h4 className="text-sm font-semibold text-white mb-2">Equity Curve</h4>
          <div className="h-40">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={equityCurve}>
                <CartesianGrid strokeDasharray="3 3" stroke="#243b53" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#9ca3af' }} />
                <YAxis tick={{ fontSize: 10, fill: '#9ca3af' }} />
                <Tooltip
                  contentStyle={{ 
                    backgroundColor: '#102a43', 
                    border: '1px solid #243b53',
                    borderRadius: '8px',
                    color: '#f0f4f8'
                  }}
                  formatter={(value: number) => [value.toFixed(2), 'Equity']}
                  labelFormatter={(label) => `Date: ${label}`}
                />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#10b981"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  )
}

