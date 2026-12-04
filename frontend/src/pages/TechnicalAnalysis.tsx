'use client'

import { useState, useRef, useEffect } from 'react'
import { 
  ChartCandle, 
  BarChart3, 
  TrendingUp, 
  TrendingDown, 
  Minus,
  Search,
  Download,
  Settings,
  Layers,
  Eye,
  EyeOff,
  Plus,
  Minus as MinusIcon,
  RotateCcw,
  Target,
  Flag,
  PenTool,
} from 'lucide-react'
import { useTradingStore } from '@stores/tradingStore'
import { cn, formatPrice, formatPips } from '@utils'
import { TIMEFRAMES, FOREX_PAIRS } from '@constants'
import { CandlestickChart } from '@components/charts/CandlestickChart'
import { IndicatorPanel } from '@components/charts/IndicatorPanel'
import { DrawingTools } from '@components/charts/DrawingTools'

export function TechnicalAnalysis() {
  const { 
    forexPairs, 
    selectedPair, 
    setSelectedPair, 
    selectedTimeframe, 
    setSelectedTimeframe,
    candlestickData,
    technicalIndicators,
    setCandlestickData,
    setTechnicalIndicators,
    getCandlestickData,
    getTechnicalIndicators,
  } = useTradingStore()

  const [showIndicators, setShowIndicators] = useState(true)
  const [showDrawings, setShowDrawings] = useState(true)
  const [showVolume, setShowVolume] = useState(true)
  const [crosshair, setCrosshair] = useState<{ x: number; y: number } | null>(null)
  const [activeDrawingTool, setActiveDrawingTool] = useState<string | null>(null)
  const [chartData, setChartData] = useState<any[]>([])
  const [indicators, setIndicators] = useState<string[]>(['MA', 'EMA', 'RSI', 'MACD'])

  const pairData = getCandlestickData(selectedPair, selectedTimeframe)
  const indicatorData = getTechnicalIndicators(selectedPair, selectedTimeframe)

  useEffect(() => {
    if (pairData) {
      setChartData(pairData)
    }
  }, [pairData])

  useEffect(() => {
    if (indicatorData) {
      setIndicators(Object.keys(indicatorData))
    }
  }, [indicatorData])

  const handlePairChange = (symbol: string) => {
    setSelectedPair(symbol)
  }

  const handleTimeframeChange = (tf: string) => {
    setSelectedTimeframe(tf as any)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-vfo-white">Technical Analysis</h1>
          <p className="text-vfo-gray mt-1">Advanced charting with indicators and drawing tools</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="btn-ghost" title="Reset Chart"><RotateCcw className="w-4 h-4" /></button>
          <button className="btn-ghost" title="Chart Settings"><Settings className="w-4 h-4" /></button>
          <button className="btn-secondary flex items-center gap-2"><Download className="w-4 h-4" /> Export</button>
        </div>
      </div>

      {/* Toolbar */}
      <div className="card p-4">
        <div className="flex flex-wrap items-center gap-4">
          {/* Pair Selector */}
          <div className="flex items-center gap-2">
            <label className="text-sm text-vfo-gray">Pair:</label>
            <select
              value={selectedPair}
              onChange={(e) => handlePairChange(e.target.value)}
              className="px-3 py-2 bg-vfo-dark-navy border border-vfo-dark-navy text-vfo-white rounded-lg focus:outline-none focus:border-vfo-cyan min-w-[140px]"
            >
              {forexPairs.map(pair => (
                <option key={pair.symbol} value={pair.symbol}>{pair.name}</option>
              ))}
            </select>
          </div>

          {/* Timeframe Selector */}
          <div className="flex items-center gap-1 bg-vfo-dark-navy rounded-lg p-1">
            {TIMEFRAMES.map(tf => (
              <button
                key={tf.value}
                onClick={() => handleTimeframeChange(tf.value)}
                className={cn(
                  'px-3 py-1.5 text-sm font-medium rounded transition-all duration-200',
                  selectedTimeframe === tf.value
                    ? 'bg-vfo-cyan text-vfo-black shadow-sm'
                    : 'text-vfo-gray hover:text-vfo-white'
                )}
              >
                {tf.label}
              </button>
            ))}
          </div>

          {/* Chart Type */}
          <div className="flex items-center gap-1 bg-vfo-dark-navy rounded-lg p-1 ml-auto">
            <button className={cn('p-2 rounded transition-colors', showIndicators ? 'bg-vfo-cyan/20 text-vfo-cyan' : 'text-vfo-gray hover:text-vfo-white')}>
              <Layers className="w-4 h-4" />
            </button>
            <button className={cn('p-2 rounded transition-colors', showDrawings ? 'bg-vfo-cyan/20 text-vfo-cyan' : 'text-vfo-gray hover:text-vfo-white')}>
              <PenTool className="w-4 h-4" />
            </button>
            <button className={cn('p-2 rounded transition-colors', showVolume ? 'bg-vfo-cyan/20 text-vfo-cyan' : 'text-vfo-gray hover:text-vfo-white')}>
              <BarChart3 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Chart Area */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Chart */}
        <div className="lg:col-span-3 space-y-4">
          {/* Main Chart */}
          <div className="card p-4 relative">
            <CandlestickChart
              data={chartData}
              timeframe={selectedTimeframe}
              pair={selectedPair}
              showVolume={showVolume}
              crosshair={crosshair}
              onCrosshairMove={setCrosshair}
              indicators={showIndicators ? indicatorData : null}
              drawings={showDrawings ? [] : null}
              activeTool={activeDrawingTool}
              onDrawingComplete={(drawing) => console.log('Drawing complete:', drawing)}
            />

            {/* Crosshair Info */}
            {crosshair && (
              <CrosshairInfo 
                crosshair={crosshair} 
                data={chartData} 
                pair={selectedPair}
              />
            )}
          </div>

          {/* Indicator Panels */}
          {showIndicators && indicators.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {indicators.map(indicator => (
                <IndicatorPanel 
                  key={indicator}
                  indicator={indicator}
                  data={indicatorData?.[indicator]}
                  pair={selectedPair}
                />
              ))}
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Current Price */}
          <CurrentPriceCard pair={forexPairs.find(p => p.symbol === selectedPair)} />

          {/* Quick Stats */}
          <QuickStatsCard data={chartData} pair={selectedPair} />

          {/* Drawing Tools */}
          <DrawingToolsPanel 
            activeTool={activeDrawingTool}
            onToolChange={setActiveDrawingTool}
          />

          {/* Support/Resistance */}
          <SupportResistanceCard indicatorData={indicatorData} />

          {/* Active Indicators */}
          <ActiveIndicatorsCard 
            indicators={indicators}
            onToggle={(ind) => setIndicators(prev => 
              prev.includes(ind) ? prev.filter(i => i !== ind) : [...prev, ind]
            )}
          />
        </div>
      </div>
    </div>
  )
}

function CurrentPriceCard({ pair }: { pair?: typeof FOREX_PAIRS[0] & { bid: number; ask: number; change: number; changePercent: number } }) {
  if (!pair) return null

  const isPositive = pair.change >= 0
  const isJPY = pair.symbol.includes('JPY')
  const isGold = pair.symbol.includes('XAU')
  const decimals = isJPY || isGold ? 2 : 5

  return (
    <div className="card p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-vfo-white">Current Price</h3>
        <span className="text-xs text-vfo-gray font-mono">{pair.symbol}</span>
      </div>
      <div className="text-center">
        <p className="text-4xl font-bold font-mono text-vfo-white mb-2">{pair.bid.toFixed(decimals)}</p>
        <div className="flex items-center justify-center gap-2">
          <span className={cn('font-mono font-medium', isPositive ? 'text-vfo-green' : 'text-vfo-red')}>
            {isPositive ? '+' : ''}{pair.change.toFixed(decimals)}
          </span>
          <span className={cn('font-mono font-medium', isPositive ? 'text-vfo-green' : 'text-vfo-red')}>
            ({isPositive ? '+' : ''}{pair.changePercent.toFixed(2)}%)
          </span>
        </div>
        <div className="flex justify-center gap-4 mt-3 text-xs text-vfo-gray">
          <span>Spread: {pair.spread.toFixed(decimals)}</span>
          <span>High: {pair.high24h.toFixed(decimals)}</span>
          <span>Low: {pair.low24h.toFixed(decimals)}</span>
        </div>
      </div>
    </div>
  )
}

function QuickStatsCard({ data, pair }: { data: any[]; pair: string }) {
  if (!data || data.length === 0) return null

  const latest = data[data.length - 1]
  const first = data[0]
  const change = latest.close - first.open
  const changePct = (change / first.open) * 100
  const high = Math.max(...data.map(d => d.high))
  const low = Math.min(...data.map(d => d.low))
  const avgVolume = data.reduce((sum, d) => sum + (d.volume || 0), 0) / data.length

  return (
    <div className="card p-4">
      <h3 className="font-semibold text-vfo-white mb-3">Quick Stats</h3>
      <div className="space-y-3">
        <StatRow label="Period Change" value={formatPips(change, pair)} change={changePct} />
        <StatRow label="Period High" value={high.toFixed(pair.includes('JPY') || pair.includes('XAU') ? 2 : 5)} />
        <StatRow label="Period Low" value={low.toFixed(pair.includes('JPY') || pair.includes('XAU') ? 2 : 5)} />
        <StatRow label="Range" value={formatPips(high - low, pair)} />
        <StatRow label="Avg Volume" value={Math.round(avgVolume).toLocaleString()} />
        <StatRow label="Bars" value={data.length} />
      </div>
    </div>
  )
}

function StatRow({ label, value, change }: { label: string; value: string; change?: number }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm text-vfo-gray">{label}</span>
      <div className="flex items-center gap-2">
        <span className="font-mono font-semibold text-vfo-white">{value}</span>
        {change !== undefined && (
          <span className={cn('text-xs font-mono', change >= 0 ? 'text-vfo-green' : 'text-vfo-red')}>
            {change >= 0 ? '+' : ''}{change.toFixed(2)}%
          </span>
        )}
      </div>
    </div>
  )
}

function DrawingToolsPanel({ activeTool, onToolChange }: { activeTool: string | null; onToolChange: (tool: string | null) => void }) {
  const tools = [
    { id: 'trendline', label: 'Trendline', icon: '📈' },
    { id: 'horizontal', label: 'Horizontal', icon: '➖' },
    { id: 'vertical', label: 'Vertical', icon: '⏐' },
    { id: 'fibonacci', label: 'Fibonacci', icon: '📊' },
    { id: 'rectangle', label: 'Rectangle', icon: '⬜' },
    { id: 'text', label: 'Text', icon: '📝' },
  ]

  return (
    <div className="card p-4">
      <h3 className="font-semibold text-vfo-white mb-3">Drawing Tools</h3>
      <div className="grid grid-cols-3 gap-2">
        {tools.map(tool => (
          <button
            key={tool.id}
            onClick={() => onToolChange(activeTool === tool.id ? null : tool.id)}
            className={cn(
              'p-2 rounded-lg transition-colors text-center',
              activeTool === tool.id
                ? 'bg-vfo-cyan/20 text-vfo-cyan border border-vfo-cyan/30'
                : 'text-vfo-gray hover:text-vfo-white hover:bg-vfo-dark-navy'
            )}
          >
            <div className="text-xl mb-1">{tool.icon}</div>
            <div className="text-xs">{tool.label}</div>
          </button>
        ))}
      </div>
      <button
        onClick={() => onToolChange(null)}
        className="w-full mt-3 btn-ghost text-xs"
      >
        Clear All Drawings
      </button>
    </div>
  )
}

function SupportResistanceCard({ indicatorData }: { indicatorData?: any }) {
  const sr = indicatorData?.supportResistance

  if (!sr) return null

  return (
    <div className="card p-4">
      <h3 className="font-semibold text-vfo-white mb-3 flex items-center gap-2">
        <Target className="w-4 h-4 text-vfo-gold" />
        Support & Resistance
      </h3>
      <div className="space-y-2">
        {sr.resistance?.slice(0, 3).map((r: any, i: number) => (
          <div key={i} className="flex items-center justify-between p-2 bg-vfo-red/10 rounded border border-vfo-red/20">
            <span className="text-xs text-vfo-red">R{4 - i}</span>
            <span className="font-mono font-semibold text-vfo-white">{r.price.toFixed(5)}</span>
            <span className="text-xs text-vfo-gray">Strength: {r.strength}</span>
          </div>
        ))}
        <div className="h-px bg-gradient-to-r from-transparent via-vfo-gray to-transparent my-2" />
        {sr.support?.slice(0, 3).map((s: any, i: number) => (
          <div key={i} className="flex items-center justify-between p-2 bg-vfo-green/10 rounded border border-vfo-green/20">
            <span className="text-xs text-vfo-green">S{i + 1}</span>
            <span className="font-mono font-semibold text-vfo-white">{s.price.toFixed(5)}</span>
            <span className="text-xs text-vfo-gray">Strength: {s.strength}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function ActiveIndicatorsCard({ indicators, onToggle }: { indicators: string[]; onToggle: (ind: string) => void }) {
  const availableIndicators = [
    { id: 'MA', label: 'Moving Average', color: '#00D4FF' },
    { id: 'EMA', label: 'Exp. Moving Average', color: '#2ED573' },
    { id: 'RSI', label: 'RSI', color: '#FF6B6B' },
    { id: 'MACD', label: 'MACD', color: '#A855F7' },
    { id: 'BB', label: 'Bollinger Bands', color: '#FFD700' },
    { id: 'FIB', label: 'Fibonacci', color: '#FFA502' },
  ]

  return (
    <div className="card p-4">
      <h3 className="font-semibold text-vfo-white mb-3">Indicators</h3>
      <div className="space-y-2">
        {availableIndicators.map(ind => (
          <label key={ind.id} className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={indicators.includes(ind.id)}
              onChange={() => onToggle(ind.id)}
              className="w-4 h-4 rounded border-vfo-dark-navy bg-vfo-dark-navy text-vfo-cyan focus:ring-vfo-cyan"
            />
            <div className="w-3 h-3 rounded" style={{ backgroundColor: ind.color }} />
            <span className="text-sm text-vfo-light-gray">{ind.label}</span>
          </label>
        ))}
      </div>
    </div>
  )
}

function CrosshairInfo({ crosshair, data, pair }: { crosshair: { x: number; y: number }; data: any[]; pair: string }) {
  if (!data.length) return null

  const isJPY = pair.includes('JPY')
  const isGold = pair.includes('XAU')
  const decimals = isJPY || isGold ? 2 : 5

  return (
    <div className="absolute top-4 right-4 bg-vfo-navy/95 backdrop-blur border border-vfo-dark-navy rounded-lg p-3 text-xs font-mono min-w-[180px] pointer-events-none z-10">
      <div className="flex items-center justify-between mb-2">
        <span className="font-semibold text-vfo-white">{pair}</span>
        <span className="text-vfo-gray">Crosshair</span>
      </div>
      <div className="space-y-1 text-vfo-light-gray">
        <div className="flex justify-between"><span>Price:</span><span className="text-vfo-white">{crosshair.y.toFixed(decimals)}</span></div>
        <div className="flex justify-between"><span>Time:</span><span className="text-vfo-white">{new Date(crosshair.x).toLocaleString()}</span></div>
      </div>
    </div>
  )
}

import { cn } from '@utils'
import { formatPrice, formatPips } from '@utils'