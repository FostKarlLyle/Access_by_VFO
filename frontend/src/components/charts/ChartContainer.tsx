'use client'

import { ExternalLink, Maximize2, Minimize2 } from 'lucide-react'
import { cn } from '@utils'

interface ChartContainerProps {
  title: string
  subtitle?: string
  height?: number
  children: React.ReactNode
  actions?: React.ReactNode
  className?: string
}

export function ChartContainer({ title, subtitle, height = 300, children, actions, className }: ChartContainerProps) {
  return (
    <div className={cn('card', className)}>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-vfo-white">{title}</h3>
          {subtitle && <p className="text-sm text-vfo-gray">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-2">
          {actions}
          <button className="p-1.5 rounded hover:bg-vfo-dark-navy transition-colors text-vfo-gray hover:text-vfo-cyan">
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>
      </div>
      <div className="h-[{height}px] w-full" style={{ height: `${height}px` }}>
        {children}
      </div>
    </div>
  )
}