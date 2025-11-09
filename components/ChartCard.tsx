/**
 * Chart Card Component
 * Displays price chart with timeframe tabs and error handling
 */

'use client'

import { useState, useEffect, useCallback } from 'react'
import { Tab } from '@headlessui/react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { ChartData, Timeframe } from '@/lib/types'
import { ArrowPathIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline'
import { validateSymbol } from '@/lib/universe'

interface ChartCardProps {
  symbol: string
  onSymbolChange?: (symbol: string) => void
}

const timeframes: Timeframe[] = ['1D', '1W', '1M', '3M', '1Y', 'ALL']

function classNames(...classes: string[]) {
  return classes.filter(Boolean).join(' ')
}

export default function ChartCard({ symbol, onSymbolChange }: ChartCardProps) {
  const [selectedTimeframe, setSelectedTimeframe] = useState<Timeframe>('1M')
  const [chartData, setChartData] = useState<ChartData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [lastUpdated, setLastUpdated] = useState<string | null>(null)
  const [isValidSymbol, setIsValidSymbol] = useState(false)

  // Validate symbol whenever it changes
  useEffect(() => {
    if (!symbol) {
      setIsValidSymbol(false)
      setChartData(null)
      setError(null)
      return
    }

    const isValid = validateSymbol(symbol)
    setIsValidSymbol(isValid)

    // Clear chart data if symbol becomes invalid
    if (!isValid) {
      setChartData(null)
      setError(null)
    }
  }, [symbol])

  const fetchChartData = useCallback(async (tf: Timeframe) => {
    if (!symbol || !isValidSymbol) {
      setChartData(null)
      return
    }

    setLoading(true)
    setError(null)

    try {
      const response = await fetch(`/api/chart?symbol=${symbol}&tf=${tf}`)
      if (!response.ok) {
        throw new Error(`Failed to load chart data: ${response.statusText}`)
      }

      const data: ChartData = await response.json()
      setChartData(data)
      setLastUpdated(data.lastUpdated)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load chart data')
      setChartData(null)
    } finally {
      setLoading(false)
    }
  }, [symbol, isValidSymbol])

  // Only fetch when symbol is valid and changes
  useEffect(() => {
    if (isValidSymbol && symbol) {
      fetchChartData(selectedTimeframe)
    }
  }, [symbol, selectedTimeframe, isValidSymbol, fetchChartData])

  const handleRefresh = () => {
    fetchChartData(selectedTimeframe)
  }

  const handleRetry = () => {
    setError(null)
    fetchChartData(selectedTimeframe)
  }

  // Prepare chart data for Recharts
  const chartPoints = chartData?.candles.map((candle) => ({
    date: new Date(candle.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    price: candle.close,
    fullDate: candle.date,
  })) || []

  return (
    <div className="glass-effect rounded-2xl p-6 border border-navy-800">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold text-white">
          Price Chart – {symbol || 'Select Symbol'}
        </h2>
        <div className="flex items-center gap-2">
          {lastUpdated && (
            <span className="text-sm text-gray-400">
              Updated: {new Date(lastUpdated).toLocaleTimeString()}
            </span>
          )}
          <button
            onClick={handleRefresh}
            disabled={loading || !symbol || !isValidSymbol}
            className="p-2 text-gray-400 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            title="Refresh"
          >
            <ArrowPathIcon
              className={`h-5 w-5 ${loading ? 'animate-spin' : ''}`}
            />
          </button>
        </div>
      </div>

      {/* Timeframe Tabs */}
      <Tab.Group 
        selectedIndex={timeframes.indexOf(selectedTimeframe)} 
        onChange={(index) => {
          if (isValidSymbol && symbol) {
            setSelectedTimeframe(timeframes[index])
          }
        }}
      >
        <Tab.List className="flex space-x-1 rounded-xl bg-navy-900 p-1 mb-4">
          {timeframes.map((tf) => (
            <Tab
              key={tf}
              disabled={!isValidSymbol || !symbol}
              className={({ selected, disabled }) =>
                classNames(
                  'w-full rounded-lg py-2.5 text-sm font-medium leading-5 transition-colors',
                  'ring-white ring-opacity-60 ring-offset-2 ring-offset-blue-400 focus:outline-none focus:ring-2',
                  disabled
                    ? 'opacity-50 cursor-not-allowed text-gray-600'
                    : selected
                    ? 'bg-blue-600 text-white shadow-lg'
                    : 'text-gray-400 hover:bg-navy-800 hover:text-white'
                )
              }
            >
              {tf}
            </Tab>
          ))}
        </Tab.List>
      </Tab.Group>

      {/* Error Overlay */}
      {error && (
        <div className="relative mb-4 p-4 bg-red-900/20 border border-red-500/50 rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <ExclamationTriangleIcon className="h-5 w-5 text-red-400" />
            <p className="text-red-300 font-medium">Failed to load chart data</p>
          </div>
          <p className="text-red-400 text-sm mb-3">{error}</p>
          <button
            onClick={handleRetry}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            Retry
          </button>
        </div>
      )}

      {/* Chart */}
      {loading && !chartData && (
        <div className="h-64 flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
        </div>
      )}

      {!loading && chartData && chartPoints.length > 0 && (
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartPoints}>
              <CartesianGrid strokeDasharray="3 3" stroke="#243b53" />
              <XAxis dataKey="date" stroke="#9ca3af" />
              <YAxis domain={['auto', 'auto']} stroke="#9ca3af" />
              <Tooltip
                contentStyle={{ 
                  backgroundColor: '#102a43', 
                  border: '1px solid #243b53',
                  borderRadius: '8px',
                  color: '#f0f4f8'
                }}
                formatter={(value: number) => [`₹${value.toFixed(2)}`, 'Price']}
                labelFormatter={(label) => `Date: ${label}`}
              />
              <Line
                type="monotone"
                dataKey="price"
                stroke="#3b82f6"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {!loading && !chartData && !error && symbol && isValidSymbol && (
        <div className="h-64 flex items-center justify-center text-gray-400">
          No data available
        </div>
      )}

      {symbol && !isValidSymbol && (
        <div className="h-64 flex items-center justify-center">
          <div className="text-center">
            <p className="text-gray-300 font-medium mb-2">Invalid Symbol</p>
            <p className="text-sm text-gray-400">
              Please select a valid stock symbol from the suggestions
            </p>
          </div>
        </div>
      )}

      {!symbol && (
        <div className="h-64 flex items-center justify-center text-gray-500">
          Enter a symbol to view chart
        </div>
      )}
    </div>
  )
}

