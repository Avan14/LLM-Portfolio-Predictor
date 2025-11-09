/**
 * AI Controls Component
 * Controls for selecting risk mode and LLM models
 */

'use client'

import { useState, useEffect } from 'react'
import { LLMModel, RiskMode, PredictionResponse, Symbol } from '@/lib/types'

const availableModels: LLMModel[] = ['gpt-4o', 'gpt-3.5-turbo', 'gemini-pro', 'gemini-1.5-pro', 'llama-3', 'qwen', 'mistral', 'claude-3']
const riskModes: RiskMode[] = ['low', 'balanced', 'high']

interface AIControlsProps {
  selectedModels: Set<LLMModel>
  onModelsChange: (models: Set<LLMModel>) => void
  selectedRisk: RiskMode
  onRiskChange: (risk: RiskMode) => void
  onGetPredictions: () => void
  loading: boolean
  error: string | null
  startDate: string
  endDate: string
}

export default function AIControls({
  selectedModels,
  onModelsChange,
  selectedRisk,
  onRiskChange,
  onGetPredictions,
  loading,
  error,
  startDate,
  endDate,
}: AIControlsProps) {
  const handleModelToggle = (model: LLMModel) => {
    const newSelected = new Set(selectedModels)
    if (newSelected.has(model)) {
      newSelected.delete(model)
    } else {
      newSelected.add(model)
    }
    onModelsChange(newSelected)
  }

  return (
    <div className="glass-effect rounded-2xl p-6 border border-navy-800">
      <h2 className="text-2xl font-bold text-white mb-6 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
        AI Portfolio Predictions
      </h2>

      {/* Risk Mode Selection */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-300 mb-3">Risk Mode</label>
        <div className="flex gap-3">
          {riskModes.map((risk) => (
            <button
              key={risk}
              onClick={() => onRiskChange(risk)}
              className={`px-6 py-3 rounded-lg text-sm font-medium transition-all ${
                selectedRisk === risk
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/50'
                  : 'bg-navy-900 text-gray-300 hover:bg-navy-800 border border-navy-700'
              }`}
            >
              {risk.charAt(0).toUpperCase() + risk.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Model Selection */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-300 mb-3">
          Select LLM Models
        </label>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {availableModels.map((model) => (
            <label
              key={model}
              className="flex items-center p-3 border border-navy-700 rounded-lg hover:bg-navy-900 cursor-pointer transition-colors bg-navy-900/50"
            >
              <input
                type="checkbox"
                checked={selectedModels.has(model)}
                onChange={() => handleModelToggle(model)}
                className="rounded border-navy-600 text-blue-600 focus:ring-blue-500 bg-navy-800"
              />
              <span className="ml-3 text-sm text-gray-300 font-medium">{model}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Get Predictions Button */}
      <button
        onClick={onGetPredictions}
        disabled={loading || selectedModels.size === 0}
        className="w-full px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-medium shadow-lg shadow-blue-500/50"
      >
        {loading ? 'Generating Predictions...' : `Get Predictions (${selectedModels.size} model${selectedModels.size !== 1 ? 's' : ''})`}
      </button>

      {/* Error Message */}
      {error && (
        <div className="mt-4 p-4 bg-red-900/20 border border-red-500/50 rounded-lg text-red-300 text-sm">
          {error}
        </div>
      )}

      {/* Educational Disclaimer */}
      <div className="mt-6 p-4 bg-yellow-900/20 border border-yellow-500/50 rounded-lg text-yellow-300 text-sm">
        <p className="font-medium mb-2">⚠️ Educational Disclaimer</p>
        <p className="text-xs leading-relaxed text-yellow-200/80">
          These predictions are for educational purposes only and do not constitute financial
          advice. Past performance does not guarantee future results. Always conduct your own
          research and consult with a financial advisor before making investment decisions.
        </p>
      </div>
    </div>
  )
}

