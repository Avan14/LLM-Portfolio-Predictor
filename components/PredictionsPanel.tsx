/**
 * Predictions Panel Component
 * Displays LLM selection and prediction results
 */

'use client'

import { useState, useEffect } from 'react'
import { LLMModel, RiskMode, PredictionResponse, PredictionResult, Symbol } from '@/lib/types'
import MetricsStrip from '@/components/MetricsStrip'
import WeightsBar from './WeightsBar'

const availableModels: LLMModel[] = ['gpt-4o', 'gpt-3.5-turbo', 'gemini-pro', 'gemini-1.5-pro', 'llama-3', 'qwen', 'mistral', 'claude-3']
const riskModes: RiskMode[] = ['low', 'balanced', 'high']

interface PredictionsPanelProps {
  symbols: string[] // Currently not used - uses full universe instead
  startDate: string
  endDate: string
}

export default function PredictionsPanel({ symbols, startDate, endDate }: PredictionsPanelProps) {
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

  const handleModelToggle = (model: LLMModel) => {
    const newSelected = new Set(selectedModels)
    if (newSelected.has(model)) {
      newSelected.delete(model)
    } else {
      newSelected.add(model)
    }
    setSelectedModels(newSelected)
  }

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
          symbols: universe, // Use full universe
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

  const getStatusColor = (status: PredictionResult['status']) => {
    switch (status) {
      case 'success':
        return 'bg-green-100 text-green-800'
      case 'failed':
        return 'bg-red-100 text-red-800'
      case 'pending':
        return 'bg-yellow-100 text-yellow-800'
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-4">AI Predictions</h2>

      {/* Risk Mode Selection */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">Risk Mode</label>
        <div className="flex gap-2">
          {riskModes.map((risk) => (
            <button
              key={risk}
              onClick={() => setSelectedRisk(risk)}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                selectedRisk === risk
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {risk.charAt(0).toUpperCase() + risk.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Model Selection */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Select LLM Models
        </label>
        <div className="space-y-2">
          {availableModels.map((model) => (
            <label key={model} className="flex items-center">
              <input
                type="checkbox"
                checked={selectedModels.has(model)}
                onChange={() => handleModelToggle(model)}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="ml-2 text-sm text-gray-700">{model}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Get Predictions Button */}
      <button
        onClick={handleGetPredictions}
        disabled={loading || selectedModels.size === 0}
        className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors mb-4"
      >
        {loading ? 'Generating Predictions...' : `Get Predictions (${selectedModels.size} models)`}
      </button>

      {/* Error Message */}
      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md text-red-800 text-sm">
          {error}
        </div>
      )}

      {/* Educational Disclaimer */}
      <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-md text-yellow-800 text-sm">
        <p className="font-medium mb-1">⚠️ Educational Disclaimer</p>
        <p>
          These predictions are for educational purposes only and do not constitute financial
          advice. Past performance does not guarantee future results. Always conduct your own
          research and consult with a financial advisor before making investment decisions.
        </p>
      </div>

      {/* Prediction Results */}
      {predictions && (
        <div className="space-y-4">
          {predictions.results.map((result) => (
            <div key={result.model} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold text-gray-900">{result.model}</h3>
                <span
                  className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                    result.status
                  )}`}
                >
                  {result.status.toUpperCase()}
                </span>
              </div>

              {result.status === 'success' && result.weights.length > 0 && (
                <div className="mt-4">
                  <WeightsBar weights={result.weights} />
                  <MetricsStrip
                    weights={result.weights}
                    model={result.model}
                    startDate={startDate}
                    endDate={endDate}
                  />
                </div>
              )}

              {result.status === 'failed' && result.error && (
                <div className="mt-2 text-sm text-red-600">
                  Error: {result.error}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

