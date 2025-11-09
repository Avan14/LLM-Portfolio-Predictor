/**
 * Main Landing Page
 */

'use client'

import { useState, useEffect } from 'react'
import ChartCard from '@/components/ChartCard'
import AIControls from '@/components/AIControls'
import PredictionCard from '@/components/PredictionCard'
import SymbolSearch from '@/components/SymbolSearch'
import AIScore from '@/components/AIScore'
import DataMetrics from '@/components/DataMetrics'
import CircularDataViz from '@/components/CircularDataViz'
import { LLMModel, RiskMode, PredictionResponse, Symbol } from '@/lib/types'

export default function Home() {
  const [symbol, setSymbol] = useState('RELIANCE')
  const [startDate, setStartDate] = useState(() => {
    const date = new Date()
    date.setMonth(date.getMonth() - 3)
    return date.toISOString().split('T')[0]
  })
  const [endDate, setEndDate] = useState(() => {
    return new Date().toISOString().split('T')[0]
  })

  // AI Controls state
  const [selectedModels, setSelectedModels] = useState<Set<LLMModel>>(new Set(['gpt-4o']))
  const [selectedRisk, setSelectedRisk] = useState<RiskMode>('balanced')
  const [loading, setLoading] = useState(false)
  const [predictions, setPredictions] = useState<PredictionResponse | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [universe, setUniverse] = useState<Symbol[]>([])

  // Fetch universe on mount
  useEffect(() => {
    fetch('/api/universe')
      .then((res) => res.json())
      .then((data) => {
        setUniverse(data.symbols || [])
      })
      .catch((err) => {
        console.error('Error fetching universe:', err)
      })
  }, [])

  const handleGetPredictions = async () => {
    if (selectedModels.size === 0) {
      setError('Please select at least one model')
      return
    }

    if (universe.length === 0) {
      setError('Universe not loaded. Please wait...')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/predict', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          symbols: universe,
          risk: selectedRisk,
          models: Array.from(selectedModels),
          start: startDate,
          end: endDate,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to get predictions')
      }

      const data: PredictionResponse = await response.json()
      setPredictions(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to get predictions')
    } finally {
      setLoading(false)
    }
  }

  // Calculate AI Score based on predictions (mock calculation)
  const calculateAIScore = () => {
    if (!predictions || predictions.results.length === 0) return 5
    const successCount = predictions.results.filter(r => r.status === 'success').length
    const totalCount = predictions.results.length
    return Math.round((successCount / totalCount) * 10)
  }

  const getRecommendation = (score: number): 'Buy' | 'Hold' | 'Sell' => {
    if (score >= 7) return 'Buy'
    if (score >= 4) return 'Hold'
    return 'Sell'
  }

  return (
    <main className="min-h-screen text-foreground ">
      <div className="container mx-auto px-4 py-8 max-w-7xl ">
        <header className="mb-8 text-center">
          <h1 className="text-5xl font-bold text-white mb-3 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            LLM Portfolio Visualizer
          </h1>
          <p className="text-gray-300 text-lg">
            Visualize LLM-generated stock portfolios based on investor risk appetite
          </p>
        </header>

        <div className="space-y-6">
          {/* Symbol Search */}
          <div className="glass-effect rounded-2xl p-6 border border-navy-800">
            <label className="block text-sm font-medium text-gray-300 mb-3">
              Symbol Search
            </label>
            <SymbolSearch value={symbol} onChange={setSymbol} />
          </div>

          {/* Chart Card */}
          <ChartCard symbol={symbol} onSymbolChange={setSymbol} />

          {/* AI Score and Data Metrics Section */}
          {predictions && predictions.results.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2">
                <DataMetrics
                  metrics={[
                    { value: '+900', label: 'Daily indicators per stock', color: 'text-blue-400' },
                    { value: '+10,000', label: 'Daily features per stock', color: 'text-blue-400' },
                    { value: '+5 Billion', label: 'Features used to learn', color: 'text-blue-400' },
                  ]}
                />
              </div>
              <div>
                <AIScore
                  score={calculateAIScore()}
                  recommendation={getRecommendation(calculateAIScore())}
                  model={predictions.results[0]?.model || 'AI'}
                />
              </div>
            </div>
          )}

          {/* Date Range Selection */}
          <div className="glass-effect rounded-2xl p-6 border border-navy-800">
            <h3 className="text-lg font-semibold text-white mb-4">Backtest Period</h3>
            <div className="grid grid-cols-2 gap-4 max-w-md">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Start Date
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-4 py-2 bg-navy-900 border border-navy-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  End Date
                </label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-4 py-2 bg-navy-900 border border-navy-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          {/* AI Controls */}
          <AIControls
            selectedModels={selectedModels}
            onModelsChange={setSelectedModels}
            selectedRisk={selectedRisk}
            onRiskChange={setSelectedRisk}
            onGetPredictions={handleGetPredictions}
            loading={loading}
            error={error}
            startDate={startDate}
            endDate={endDate}
          />

          {/* Circular Data Visualization */}
          {predictions && predictions.results.length > 0 && (
            <CircularDataViz
              indicators={[
                { name: 'RSI 30d', bin: 1, maxBin: 10, color: 'red', angle: 45, radius: 60 },
                { name: 'F-Score', bin: 10, maxBin: 10, color: 'green', angle: 90, radius: 80 },
                { name: 'EBITDA', bin: 10, maxBin: 10, color: 'green', angle: 135, radius: 70 },
                { name: 'Momentum 60d', bin: 10, maxBin: 10, color: 'green', angle: 180, radius: 85 },
                { name: 'Avg. Price Target Upside', bin: 10, maxBin: 10, color: 'green', angle: 225, radius: 75 },
              ]}
            />
          )}

          {/* Prediction Results Grid */}
          {predictions && predictions.results.length > 0 && (
            <div>
              <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                  Prediction Results
                </span>
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {predictions.results.map((result) => (
                  <PredictionCard
                    key={result.model}
                    result={result}
                    startDate={startDate}
                    endDate={endDate}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}

