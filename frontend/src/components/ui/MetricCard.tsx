'use client'

import { cn } from '@utils'

interface MetricCardProps {
  label: string
  value: string
  change: string
  changePositive: boolean
  icon: React.ComponentType<{ className?: string }>
  iconColor: string
  trend: 'up' | 'down' | 'neutral'
}

export function MetricCard({ label, value, change, changePositive, icon: Icon, iconColor, trend }: MetricCardProps) {
  return (
    <div className="metric-card card p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="metric-label">{label}</p>
          <p className="metric-value">{value}</p>
        </div>
        <div className={cn('w-10 h-10 rounded-lg flex items-center justify-center', iconColor, 'bg-current/10')}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
      <div className="flex items-center justify-between mt-4 pt-4 border-t border-vfo-dark-navy">
        <span className={cn('metric-change-positive', changePositive ? 'text-vfo-green' : 'text-vfo-red')}>
          {changePositive ? '▲' : '▼'} {change}
        </span>
        <TrendIndicator trend={trend} />
      </div>
    </div>
  )
}

function TrendIndicator({ trend }: { trend: 'up' | 'down' | 'neutral' }) {
  const colors = {
    up: 'text-vfo-green',
    down: 'text-vfo-red',
    neutral: 'text-vfo-gray',
  }

  const paths = {
    up: 'M5 15l5-5 5 5',
    down: 'M5 9l5 5 5-5',
    neutral: 'M5 12h14',
  }

  return (
    <svg className={cn('w-6 h-6', colors[trend])} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[trend]} />
    </svg>
  )
}