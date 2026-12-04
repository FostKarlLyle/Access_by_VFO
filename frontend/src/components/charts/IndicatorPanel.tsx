'use client'

import { useMemo, useRef, useEffect } from 'react'
import { cn } from '@utils'

interface IndicatorPanelProps {
  indicator: string
  data: any
  pair: string
}

export function IndicatorPanel({ indicator, data, pair }: IndicatorPanelProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [dimensions, setDimensions] = useState({ width: 400, height: 150 })

  useEffect(() => {
    const resizeObserver = new ResizeObserver(entries => {
      for (const entry of entries) {
        setDimensions({
          width: entry.contentRect.width,
          height: entry.contentRect.height,
        })
      }
    })

    if (canvasRef.current) {
      resizeObserver.observe(canvasRef.current)
    }

    return () => resizeObserver.disconnect()
  }, [])

  useEffect(() => {
    if (canvasRef.current && data) {
      const ctx = canvasRef.current.getContext('2d')
      if (ctx) {
        drawIndicator(ctx, indicator, data)
      }
    }
  }, [data, dimensions, indicator])

  const { width, height } = dimensions
  const padding = { top: 20, right: 50, bottom: 30, left: 50 }
  const chartHeight = height - padding.top - padding.bottom
  const chartWidth = width - padding.left - padding.right

  const drawIndicator = (ctx: CanvasRenderingContext2D, ind: string, d: any) => {
    ctx.clearRect(0, 0, width, height)
    ctx.fillStyle = '#0A0E17'
    ctx.fillRect(0, 0, width, height)

    // Grid
    ctx.strokeStyle = '#1A2A3A'
    ctx.lineWidth = 0.5
    for (let i = 0; i <= 4; i++) {
      const y = padding.top + (i / 4) * chartHeight
      ctx.beginPath()
      ctx.moveTo(padding.left, y)
      ctx.lineTo(width - padding.right, y)
      ctx.stroke()
    }

    ctx.font = '9px monospace'
    ctx.fillStyle = '#8892B0'
    ctx.textAlign = 'right'

    switch (ind) {
      case 'RSI':
        drawRSI(ctx, d)
        break
      case 'MACD':
        drawMACD(ctx, d)
        break
      case 'BB':
      case 'Bollinger Bands':
        // Already drawn on main chart
        break
      default:
        drawGeneric(ctx, d, ind)
    }

    // Title
    ctx.fillStyle = '#E6F1FF'
    ctx.font = 'bold 11px monospace'
    ctx.textAlign = 'left'
    ctx.fillText(ind, padding.left, 15)
  }

  const drawRSI = (ctx: CanvasRenderingContext2D, d: any) => {
    if (!d?.values) return

    const values = d.values
    const min = 0
    const max = 100
    const range = max - min

    // 70/30 levels
    ctx.strokeStyle = 'rgba(255, 71, 87, 0.3)'
    ctx.lineWidth = 1
    ctx.setLineDash([4, 4])
    
    [30, 70].forEach(level => {
      const y = padding.top + chartHeight - ((level - min) / range) * chartHeight
      ctx.beginPath()
      ctx.moveTo(padding.left, y)
      ctx.lineTo(width - padding.right, y)
      ctx.stroke()
      
      ctx.fillStyle = '#FF4757'
      ctx.fillText(level.toString(), padding.left - 5, y + 3)
    })
    ctx.setLineDash([])

    // 50 level
    const y50 = padding.top + chartHeight / 2
    ctx.strokeStyle = 'rgba(0, 212, 255, 0.3)'
    ctx.beginPath()
    ctx.moveTo(padding.left, y50)
    ctx.lineTo(width - padding.right, y50)
    ctx.stroke()

    // RSI line
    ctx.beginPath()
    ctx.strokeStyle = '#FF6B6B'
    ctx.lineWidth = 2
    ctx.lineCap = 'round'

    values.forEach((v: any, i: number) => {
      const x = padding.left + (i / Math.max(1, values.length - 1)) * chartWidth
      const y = padding.top + chartHeight - ((v.value - min) / range) * chartHeight
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    })
    ctx.stroke()

    // Current value
    const last = values[values.length - 1]
    if (last) {
      ctx.fillStyle = last.value > 70 ? '#FF4757' : last.value < 30 ? '#2ED573' : '#E6F1FF'
      ctx.font = 'bold 11px monospace'
      ctx.textAlign = 'right'
      ctx.fillText(`RSI: ${last.value.toFixed(1)}`, width - padding.right, 15)
    }

    // Y-axis labels
    [0, 30, 50, 70, 100].forEach(level => {
      const y = padding.top + chartHeight - ((level - min) / range) * chartHeight
      ctx.fillStyle = '#8892B0'
      ctx.fillText(level.toString(), padding.left - 5, y + 3)
    })
  }

  const drawMACD = (ctx: CanvasRenderingContext2D, d: any) => {
    if (!d?.macd || !d?.signal || !d?.histogram) return

    const macd = d.macd
    const signal = d.signal
    const histogram = d.histogram

    const allValues = [...macd.map((v: any) => v.value), ...signal.map((v: any) => v.value), ...histogram.map((v: any) => v.value)]
    const min = Math.min(...allValues)
    const max = Math.max(...allValues)
    const range = max - min || 1
    const zeroY = padding.top + chartHeight - ((0 - min) / range) * chartHeight

    // Zero line
    ctx.strokeStyle = '#8892B0'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(padding.left, zeroY)
    ctx.lineTo(width - padding.right, zeroY)
    ctx.stroke()

    // Histogram
    histogram.forEach((h: any, i: number) => {
      const x = padding.left + (i / Math.max(1, histogram.length - 1)) * chartWidth
      const hY = padding.top + chartHeight - ((h.value - min) / range) * chartHeight
      const barHeight = Math.abs(hY - zeroY)
      const isPositive = h.value >= 0
      
      ctx.fillStyle = isPositive ? 'rgba(46, 213, 115, 0.6)' : 'rgba(255, 71, 87, 0.6)'
      if (isPositive) {
        ctx.fillRect(x - 2, zeroY, 4, -barHeight)
      } else {
        ctx.fillRect(x - 2, zeroY, 4, barHeight)
      }
    })

    // MACD line
    drawLine(ctx, macd, min, max, '#00D4FF', 2)
    // Signal line
    drawLine(ctx, signal, min, max, '#FFD700', 1)

    // Legend
    ctx.font = '9px monospace'
    ctx.fillStyle = '#00D4FF'
    ctx.textAlign = 'left'
    ctx.fillText('MACD', padding.left, padding.top + 12)
    ctx.fillStyle = '#FFD700'
    ctx.fillText('Signal', padding.left + 50, padding.top + 12)
  }

  const drawGeneric = (ctx: CanvasRenderingContext2D, d: any, name: string) => {
    if (!d?.values) return
    
    const values = d.values
    const min = Math.min(...values.map((v: any) => v.value))
    const max = Math.max(...values.map((v: any) => v.value))
    const range = max - min || 1

    drawLine(ctx, values, min, max, '#00D4FF', 2)

    ctx.font = 'bold 11px monospace'
    ctx.fillStyle = '#E6F1FF'
    ctx.textAlign = 'left'
    ctx.fillText(name, padding.left, 15)
  }

  const drawLine = (ctx: CanvasRenderingContext2D, values: any[], min: number, max: number, color: string, width: number) => {
    const range = max - min
    ctx.beginPath()
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.lineCap = 'round'

    values.forEach((v, i) => {
      const x = padding.left + (i / Math.max(1, values.length - 1)) * chartWidth
      const y = padding.top + chartHeight - ((v.value - min) / range) * chartHeight
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    })
    ctx.stroke()
  }

  return (
    <div className="card p-4">
      <canvas
        ref={canvasRef}
        width={width * window.devicePixelRatio}
        height={height * window.devicePixelRatio}
        style={{ width: '100%', height: '100%', display: 'block' }}
      />
    </div>
  )
}

import { useState } from 'react'