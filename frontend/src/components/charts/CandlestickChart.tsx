'use client'

import { useMemo, useRef, useEffect, useState } from 'react'
import { cn } from '@utils'

interface CandlestickChartProps {
  data: { time: number; open: number; high: number; low: number; close: number; volume?: number }[]
  timeframe: string
  pair: string
  showVolume?: boolean
  crosshair?: { x: number; y: number } | null
  onCrosshairMove?: (pos: { x: number; y: number }) => void
  indicators?: any
  drawings?: any[]
  activeTool?: string | null
  onDrawingComplete?: (drawing: any) => void
}

export function CandlestickChart({ 
  data, 
  timeframe, 
  pair, 
  showVolume = true, 
  crosshair, 
  onCrosshairMove,
  indicators,
  drawings,
  activeTool,
  onDrawingComplete,
}: CandlestickChartProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [dimensions, setDimensions] = useState({ width: 800, height: 400 })
  const [hoveredCandle, setHoveredCandle] = useState<{ index: number; data: any } | null>(null)

  useEffect(() => {
    const resizeObserver = new ResizeObserver(entries => {
      for (const entry of entries) {
        setDimensions({
          width: entry.contentRect.width,
          height: entry.contentRect.height,
        })
      }
    })

    if (containerRef.current) {
      resizeObserver.observe(containerRef.current)
    }

    return () => resizeObserver.disconnect()
  }, [])

  useEffect(() => {
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d')
      if (ctx) {
        drawChart(ctx)
      }
    }
  }, [data, dimensions, crosshair, hoveredCandle, indicators, drawings])

  const { width, height } = dimensions
  const padding = { top: 20, right: 60, bottom: showVolume ? 80 : 40, left: 60 }
  const chartHeight = height - padding.top - padding.bottom
  const chartWidth = width - padding.left - padding.right

  const isJPY = pair.includes('JPY')
  const isGold = pair.includes('XAU')
  const decimals = isJPY || isGold ? 2 : 5

  const priceRange = useMemo(() => {
    if (data.length === 0) return { min: 0, max: 1 }
    const highs = data.map(d => d.high)
    const lows = data.map(d => d.low)
    const max = Math.max(...highs)
    const min = Math.min(...lows)
    const range = max - min
    return { min: min - range * 0.1, max: max + range * 0.1 }
  }, [data])

  const volumeMax = useMemo(() => {
    if (data.length === 0) return 1
    return Math.max(...data.map(d => d.volume || 0), 1)
  }, [data])

  const xScale = (index: number) => padding.left + (index / Math.max(1, data.length - 1)) * chartWidth
  const yScale = (price: number) => padding.top + chartHeight - ((price - priceRange.min) / (priceRange.max - priceRange.min)) * chartHeight

  const drawChart = (ctx: CanvasRenderingContext2D) => {
    ctx.clearRect(0, 0, width, height)
    
    // Background
    ctx.fillStyle = '#0A0E17'
    ctx.fillRect(0, 0, width, height)

    // Grid
    drawGrid(ctx)

    // Indicators
    if (indicators) {
      drawIndicators(ctx, indicators)
    }

    // Candlesticks
    drawCandlesticks(ctx)

    // Drawings
    if (drawings) {
      drawDrawings(ctx, drawings)
    }

    // Crosshair
    if (crosshair) {
      drawCrosshair(ctx, crosshair)
    }

    // Volume
    if (showVolume) {
      drawVolume(ctx)
    }

    // Axes
    drawAxes(ctx)

    // Hovered candle info
    if (hoveredCandle) {
      drawCandleInfo(ctx, hoveredCandle)
    }
  }

  const drawGrid = (ctx: CanvasRenderingContext2D) => {
    ctx.strokeStyle = '#1A2A3A'
    ctx.lineWidth = 0.5

    // Horizontal lines
    for (let i = 0; i <= 5; i++) {
      const y = padding.top + (i / 5) * chartHeight
      ctx.beginPath()
      ctx.moveTo(padding.left, y)
      ctx.lineTo(width - padding.right, y)
      ctx.stroke()
    }

    // Vertical lines
    for (let i = 0; i <= 10; i++) {
      const x = padding.left + (i / 10) * chartWidth
      ctx.beginPath()
      ctx.moveTo(x, padding.top)
      ctx.lineTo(x, height - padding.bottom)
      ctx.stroke()
    }
  }

  const drawCandlesticks = (ctx: CanvasRenderingContext2D) => {
    const candleWidth = Math.max(1, chartWidth / data.length * 0.8)

    data.forEach((candle, i) => {
      const x = xScale(i)
      const openY = yScale(candle.open)
      const closeY = yScale(candle.close)
      const highY = yScale(candle.high)
      const lowY = yScale(candle.low)
      const isGreen = candle.close >= candle.open
      const color = isGreen ? '#2ED573' : '#FF4757'

      // Wick
      ctx.beginPath()
      ctx.strokeStyle = color
      ctx.lineWidth = 1
      ctx.moveTo(x, highY)
      ctx.lineTo(x, lowY)
      ctx.stroke()

      // Body
      const bodyTop = Math.min(openY, closeY)
      const bodyHeight = Math.max(1, Math.abs(openY - closeY))
      
      ctx.fillStyle = color
      ctx.fillRect(x - candleWidth / 2, bodyTop, candleWidth, bodyHeight)

      // Highlight hovered
      if (hoveredCandle && hoveredCandle.index === i) {
        ctx.strokeStyle = '#00D4FF'
        ctx.lineWidth = 2
        ctx.strokeRect(x - candleWidth / 2 - 1, bodyTop - 1, candleWidth + 2, bodyHeight + 2)
      }
    })
  }

  const drawVolume = (ctx: CanvasRenderingContext2D) => {
    const volumeHeight = 60
    const volumeTop = height - padding.bottom + 10
    const candleWidth = Math.max(1, chartWidth / data.length * 0.6)

    data.forEach((candle, i) => {
      const x = xScale(i)
      const vol = candle.volume || 0
      const barHeight = (vol / volumeMax) * volumeHeight
      const isGreen = candle.close >= candle.open
      
      ctx.fillStyle = isGreen ? 'rgba(46, 213, 115, 0.6)' : 'rgba(255, 71, 87, 0.6)'
      ctx.fillRect(x - candleWidth / 2, volumeTop + volumeHeight - barHeight, candleWidth, barHeight)
    })

    // Volume label
    ctx.fillStyle = '#8892B0'
    ctx.font = '10px monospace'
    ctx.textAlign = 'left'
    ctx.fillText('VOLUME', padding.left, volumeTop - 5)
  }

  const drawIndicators = (ctx: CanvasRenderingContext2D, ind: any) => {
    // Moving Averages
    if (ind.ma?.values) {
      drawLineIndicator(ctx, ind.ma.values, '#00D4FF', 1)
    }
    if (ind.ema?.values) {
      drawLineIndicator(ctx, ind.ema.values, '#FFD700', 1)
    }
    // Bollinger Bands
    if (ind.bollinger?.upper && ind.bollinger?.lower) {
      drawBollingerBands(ctx, ind.bollinger.upper, ind.bollinger.middle, ind.bollinger.lower)
    }
  }

  const drawLineIndicator = (ctx: CanvasRenderingContext2D, values: { time: number; value: number }[], color: string, width: number) => {
    if (values.length < 2) return
    
    ctx.beginPath()
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'

    values.forEach((v, i) => {
      const idx = data.findIndex(d => d.time === v.time)
      if (idx >= 0) {
        const x = xScale(idx)
        const y = yScale(v.value)
        if (i === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      })
    })
    ctx.stroke()
  }

  const drawBollingerBands = (ctx: CanvasRenderingContext2D, upper: any[], middle: any[], lower: any[]) => {
    const drawBand = (values: any[], color: string, dash?: number[]) => {
      ctx.beginPath()
      ctx.strokeStyle = color
      ctx.lineWidth = 1
      if (dash) ctx.setLineDash(dash)
      
      values.forEach((v, i) => {
        const idx = data.findIndex(d => d.time === v.time)
        if (idx >= 0) {
          const x = xScale(idx)
          const y = yScale(v.value)
          if (i === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
      })
      ctx.stroke()
      ctx.setLineDash([])
    }

    drawBand(upper, 'rgba(255, 215, 0, 0.5)', [5, 5])
    drawBand(middle, 'rgba(255, 215, 0, 0.8)')
    drawBand(lower, 'rgba(255, 215, 0, 0.5)', [5, 5])
  }

  const drawDrawings = (ctx: CanvasRenderingContext2D, drawings: any[]) => {
    ctx.strokeStyle = '#00D4FF'
    ctx.lineWidth = 2
    ctx.lineCap = 'round'

    drawings.forEach(drawing => {
      switch (drawing.type) {
        case 'trendline':
          ctx.beginPath()
          ctx.moveTo(xScale(drawing.startIndex), yScale(drawing.startPrice))
          ctx.lineTo(xScale(drawing.endIndex), yScale(drawing.endPrice))
          ctx.stroke()
          break
        case 'horizontal':
          ctx.beginPath()
          ctx.setLineDash([5, 5])
          ctx.moveTo(padding.left, yScale(drawing.price))
          ctx.lineTo(width - padding.right, yScale(drawing.price))
          ctx.stroke()
          ctx.setLineDash([])
          break
        case 'fibonacci':
          drawing.levels.forEach((level: any) => {
            ctx.beginPath()
            ctx.setLineDash([3, 3])
            ctx.moveTo(padding.left, yScale(level.price))
            ctx.lineTo(width - padding.right, yScale(level.price))
            ctx.stroke()
            ctx.setLineDash([])
            
            ctx.fillStyle = '#00D4FF'
            ctx.font = '10px monospace'
            ctx.textAlign = 'right'
            ctx.fillText(`${level.level} (${level.price.toFixed(5)})`, width - padding.right - 5, yScale(level.price) + 3)
          })
          break
      }
    })
  }

  const drawCrosshair = (ctx: CanvasRenderingContext2D, ch: { x: number; y: number }) => {
    ctx.strokeStyle = 'rgba(0, 212, 255, 0.5)'
    ctx.lineWidth = 1
    ctx.setLineDash([4, 4])

    // Vertical line
    ctx.beginPath()
    ctx.moveTo(ch.x, padding.top)
    ctx.lineTo(ch.x, height - padding.bottom)
    ctx.stroke()

    // Horizontal line
    ctx.beginPath()
    ctx.moveTo(padding.left, ch.y)
    ctx.lineTo(width - padding.right, ch.y)
    ctx.stroke()

    ctx.setLineDash([])

    // Price label on right
    const price = priceRange.max - ((ch.y - padding.top) / chartHeight) * (priceRange.max - priceRange.min)
    ctx.fillStyle = '#00D4FF'
    ctx.fillRect(width - padding.right + 2, ch.y - 10, padding.right - 4, 20)
    ctx.fillStyle = '#0A0E17'
    ctx.font = '11px monospace'
    ctx.textAlign = 'center'
    ctx.fillText(price.toFixed(decimals), width - padding.right / 2, ch.y + 4)
  }

  const drawAxes = (ctx: CanvasRenderingContext2D) => {
    ctx.fillStyle = '#8892B0'
    ctx.font = '10px monospace'
    ctx.textAlign = 'right'

    // Y-axis (price)
    for (let i = 0; i <= 5; i++) {
      const price = priceRange.max - (i / 5) * (priceRange.max - priceRange.min)
      const y = padding.top + (i / 5) * chartHeight
      ctx.fillText(price.toFixed(decimals), padding.left - 8, y + 3)
    }

    // X-axis (time)
    ctx.textAlign = 'center'
    for (let i = 0; i <= 5; i++) {
      const idx = Math.floor((i / 5) * (data.length - 1))
      if (data[idx]) {
        const x = xScale(idx)
        const date = new Date(data[idx].time)
        ctx.fillText(date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), x, height - padding.bottom + 20)
      }
    }
  }

  const drawCandleInfo = (ctx: CanvasRenderingContext2D, hc: { index: number; data: any }) => {
    const c = hc.data
    const x = xScale(hc.index)
    const y = yScale(c.close)

    const info = [
      `O: ${c.open.toFixed(decimals)}`,
      `H: ${c.high.toFixed(decimals)}`,
      `L: ${c.low.toFixed(decimals)}`,
      `C: ${c.close.toFixed(decimals)}`,
      c.volume ? `V: ${c.volume.toLocaleString()}` : '',
    ].filter(Boolean)

    const boxWidth = 140
    const boxHeight = info.length * 16 + 10
    const boxX = Math.min(x + 20, width - padding.right - boxWidth - 10)
    const boxY = Math.max(y - boxHeight - 10, padding.top + 10)

    ctx.fillStyle = 'rgba(13, 27, 42, 0.95)'
    ctx.fillRect(boxX, boxY, boxWidth, boxHeight)
    ctx.strokeStyle = '#00D4FF'
    ctx.strokeRect(boxX, boxY, boxWidth, boxHeight)

    ctx.fillStyle = '#E6F1FF'
    ctx.font = '11px monospace'
    ctx.textAlign = 'left'
    info.forEach((line, i) => {
      ctx.fillText(line, boxX + 8, boxY + 16 + i * 16)
    })
  }

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    onCrosshairMove?.({ x, y })

    // Find hovered candle
    if (x >= padding.left && x <= width - padding.right) {
      const index = Math.round(((x - padding.left) / chartWidth) * (data.length - 1))
      const clampedIndex = Math.max(0, Math.min(data.length - 1, index))
      if (data[clampedIndex]) {
        setHoveredCandle({ index: clampedIndex, data: data[clampedIndex] })
      }
    } else {
      setHoveredCandle(null)
    }
  }

  const handleMouseLeave = () => {
    onCrosshairMove?.({ x: 0, y: 0 })
    setHoveredCandle(null)
  }

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!activeTool) return
    
    const rect = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    const index = Math.round(((x - padding.left) / chartWidth) * (data.length - 1))
    const price = priceRange.max - ((y - padding.top) / chartHeight) * (priceRange.max - priceRange.min)

    // This would create drawing objects
    console.log('Drawing:', activeTool, { index, price })
  }

  return (
    <div ref={containerRef} className="relative w-full h-full" style={{ height: '100%' }}>
      <canvas
        ref={canvasRef}
        width={width * window.devicePixelRatio}
        height={height * window.devicePixelRatio}
        style={{ width: '100%', height: '100%', display: 'block' }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onClick={handleClick}
        className={cn('cursor-crosshair', activeTool && 'cursor-crosshair')}
      />
      {data.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center text-vfo-gray">
          <p>No chart data available for {pair} ({timeframe})</p>
        </div>
      )}
    </div>
  )
}