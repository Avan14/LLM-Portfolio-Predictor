/**
 * Prediction Card Component
 * Individual prediction result card for grid display
 */

'use client'

import { PredictionResult, LLMModel } from '@/lib/types'
import MetricsStrip from './MetricsStrip'
import WeightsBar from './WeightsBar'

interface PredictionCardProps {
  result: PredictionResult
  startDate: string
  endDate: string
}

export default function PredictionCard({ result, startDate, endDate }: PredictionCardProps) {
  const getStatusColor = (status: PredictionResult['status']) => {
    switch (status) {
      case 'success':
        return 'bg-green-900/30 text-green-400 border-green-500/50'
      case 'failed':
        return 'bg-red-900/30 text-red-400 border-red-500/50'
      case 'pending':
        return 'bg-yellow-900/30 text-yellow-400 border-yellow-500/50'
    }
  }

  return (
    <div className="glass-effect rounded-2xl border border-navy-800 p-6 hover:shadow-xl hover:shadow-blue-500/10 transition-all">
      {/* Header */}
      <div className="flex items-center justify-between mb-4 pb-4 border-b border-navy-700">
        <h3 className="text-lg font-bold text-white">{result.model}</h3>
        <span
          className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(
            result.status
          )}`}
        >
          {result.status.toUpperCase()}
        </span>
      </div>

      {/* Content */}
      {result.status === 'success' && result.weights.length > 0 && (
        <div className="space-y-5">
          <div className="border-t border-navy-700 pt-4">
            <WeightsBar weights={result.weights} />
          </div>
          <div className="border-t border-navy-700 pt-4">
            <MetricsStrip
              weights={result.weights}
              model={result.model}
              startDate={startDate}
              endDate={endDate}
            />
          </div>
        </div>
      )}

      {result.status === 'failed' && result.error && (
        <div className="p-4 bg-red-900/20 border border-red-500/50 rounded-lg">
          <p className="text-sm font-medium text-red-300 mb-1">Error</p>
          <p className="text-sm text-red-400">{result.error}</p>
        </div>
      )}

      {result.status === 'pending' && (
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
        </div>
      )}
    </div>
  )
}

