/**
 * Data Metrics Component
 * Displays key data analysis metrics
 */

'use client'

interface Metric {
  value: string
  label: string
  color: string
}

interface DataMetricsProps {
  metrics: Metric[]
}

export default function DataMetrics({ metrics }: DataMetricsProps) {
  const gradientColors = [
    'from-blue-500 via-cyan-500 to-teal-500',
    'from-purple-500 via-pink-500 to-rose-500',
    'from-emerald-500 via-green-500 to-lime-500',
  ]

  return (
    <div className="glass-effect rounded-2xl p-6 border border-navy-800 relative overflow-hidden">
      {/* Animated background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-600/10 via-purple-600/10 to-pink-600/10 animate-pulse"></div>
      <div className="relative z-10">
        <h3 className="text-xl font-bold text-white mb-2 bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
          Data Analyzed to Calculate the AI Score
        </h3>
        <p className="text-sm text-gray-400 mb-6">Powered by advanced AI analysis</p>
        
        <div className="grid grid-cols-3 gap-4 mb-6">
          {metrics.map((metric, index) => (
            <div 
              key={index} 
              className="group relative text-center p-5 bg-gradient-to-br from-navy-900/80 to-navy-800/80 rounded-xl border border-navy-700/50 hover:border-blue-500/50 transition-all duration-300 hover:shadow-2xl hover:shadow-blue-500/20 hover:-translate-y-1"
            >
              {/* Glowing background effect */}
              <div className={`absolute inset-0 bg-gradient-to-br ${gradientColors[index % 3]} opacity-0 group-hover:opacity-10 rounded-xl transition-opacity duration-300 blur-xl`}></div>
              
              {/* Animated number with gradient */}
              <div className="relative z-10">
                <div className={`text-4xl font-black mb-2 bg-gradient-to-r ${gradientColors[index % 3]} bg-clip-text text-transparent drop-shadow-lg`}>
                  {metric.value}
                </div>
                <div className="text-xs text-gray-300 leading-relaxed font-medium">{metric.label}</div>
              </div>
              
              {/* Decorative corner accent */}
              <div className={`absolute top-0 right-0 w-12 h-12 bg-gradient-to-br ${gradientColors[index % 3]} opacity-20 rounded-bl-full`}></div>
            </div>
          ))}
        </div>

        <div className="text-sm text-gray-200 leading-relaxed mb-6 p-5 bg-gradient-to-r from-navy-900/60 via-purple-900/30 to-navy-900/60 rounded-xl border border-purple-500/30 backdrop-blur-sm">
          <p className="flex items-start gap-2">
            <span className="text-2xl">📊</span>
            <span>
              <span className="font-bold text-blue-400 bg-blue-400/10 px-2 py-1 rounded">+600 technical, 150 fundamental, and 150 sentiment</span> daily indicators per stock, 
              processed into more than <span className="font-bold text-purple-400 bg-purple-400/10 px-2 py-1 rounded">+10,000 daily features</span> by our Artificial Intelligence.
            </span>
          </p>
        </div>

        <button className="group relative w-full px-6 py-4 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 hover:from-blue-500 hover:via-purple-500 hover:to-pink-500 text-white rounded-xl transition-all font-semibold shadow-2xl shadow-purple-500/50 hover:shadow-purple-500/70 hover:scale-[1.02] overflow-hidden">
          <span className="relative z-10 flex items-center justify-center gap-2">
            <span>How it Works</span>
            <span className="group-hover:translate-x-1 transition-transform">→</span>
          </span>
          {/* Shine effect on hover */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
        </button>
      </div>
    </div>
  )
}

