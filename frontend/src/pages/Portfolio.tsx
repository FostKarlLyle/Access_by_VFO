'use client'

import { useState, useMemo } from 'react'
import { 
  Briefcase, 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Download, 
  Filter,
  Calendar,
  PieChart,
  BarChart3,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react'
import { useTradingStore } from '@stores/tradingStore'
import { useOfficeStore } from '@stores/officeStore'
import { cn, formatCurrency, formatPercent, formatNumber } from '@utils'

export function Portfolio() {
  const { tradeHistory, positions, strategies, accounts } = useTradingStore()
  const { companyMetrics } = useOfficeStore()
  const [dateRange, setDateRange] = useState<{ from: Date; to: Date }>({
    from: new Date(Date.now() - 30 * 86400000),
    to: new Date(),
  })
  const [filterPair, setFilterPair] = useState<string>('ALL')
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'WIN' | 'LOSS'>('ALL')

  const account = accounts[0]
  const closedTrades = tradeHistory.filter(t => t.closeTime)
  const filteredTrades = useMemo(() => {
    let result = [...closedTrades]
    if (filterPair !== 'ALL') result = result.filter(t => t.symbol === filterPair)
    if (filterStatus !== 'ALL') result = result.filter(t => (filterStatus === 'WIN' ? t.profit > 0 : t.profit < 0))
    result = result.filter(t => t.closeTime >= dateRange.from && t.closeTime <= dateRange.to)
    return result.sort((a, b) => new Date(b.closeTime).getTime() - new Date(a.closeTime).getTime())
  }, [closedTrades, filterPair, filterStatus, dateRange])

  const stats = useMemo(() => {
    if (filteredTrades.length === 0) return null
    const wins = filteredTrades.filter(t => t.profit > 0)
    const losses = filteredTrades.filter(t => t.profit < 0)
    const totalProfit = filteredTrades.reduce((sum, t) => sum + t.profit, 0)
    const grossProfit = wins.reduce((sum, t) => sum + t.profit, 0)
    const grossLoss = Math.abs(losses.reduce((sum, t) => sum + t.profit, 0))
    const winRate = (wins.length / filteredTrades.length) * 100
    const profitFactor = grossLoss > 0 ? grossProfit / grossLoss : 0
    const avgWin = wins.length > 0 ? grossProfit / wins.length : 0
    const avgLoss = losses.length > 0 ? grossLoss / losses.length : 0
    const expectancy = (winRate / 100) * avgWin - (1 - winRate / 100) * avgLoss
    const maxWin = wins.length > 0 ? Math.max(...wins.map(t => t.profit)) : 0
    const maxLoss = losses.length > 0 ? Math.min(...losses.map(t => t.profit)) : 0
    return { wins: wins.length, losses: losses.length, totalProfit, winRate, profitFactor, avgWin, avgLoss, expectancy, maxWin, maxLoss }
  }, [filteredTrades])

  const pairs = useMemo(() => {
    const pairMap = new Map()
    closedTrades.forEach(t => {
      if (!pairMap.has(t.symbol)) pairMap.set(t.symbol, { trades: 0, profit: 0, wins: 0 })
      const p = pairMap.get(t.symbol)
      p.trades++
      p.profit += t.profit
      if (t.profit > 0) p.wins++
    })
    return Array.from(pairMap.entries()).map(([symbol, data]) => ({
      symbol,
      ...data,
      winRate: data.trades > 0 ? (data.wins / data.trades) * 100 : 0,
    }))
  }, [closedTrades])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-vfo-white">Portfolio & Trade History</h1>
          <p className="text-vfo-gray mt-1">Performance analytics and trade journal</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="btn-secondary flex items-center gap-2">
            <Download className="w-4 h-4" />
            Export Report
          </button>
        </div>
      </div>

      {/* Account Summary */}
      <AccountSummaryCard account={account} metrics={companyMetrics} stats={stats} />

      {/* Performance Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <EquityCurveChart trades={filteredTrades} />
        <MonthlyPerformanceChart trades={filteredTrades} />
      </div>

      {/* Statistics Grid */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
          <StatBox label="Net Profit" value={formatCurrency(stats.totalProfit)} color={stats.totalProfit >= 0 ? 'text-vfo-green' : 'text-vfo-red'} icon={DollarSign} />
          <StatBox label="Win Rate" value={formatPercent(stats.winRate)} color="text-vfo-cyan" icon={TrendingUp} />
          <StatBox label="Profit Factor" value={stats.profitFactor.toFixed(2)} color={stats.profitFactor >= 1 ? 'text-vfo-green' : 'text-vfo-red'} icon={PieChart} />
          <StatBox label="Expectancy" value={formatCurrency(stats.expectancy)} color={stats.expectancy >= 0 ? 'text-vfo-green' : 'text-vfo-red'} icon={BarChart3} />
          <StatBox label="Total Trades" value={filteredTrades.length.toString()} color="text-vfo-white" icon={Briefcase} />
          <StatBox label="Wins / Losses" value={`${stats.wins} / ${stats.losses}`} color="text-vfo-gray" icon={TrendingUp} />
          <StatBox label="Avg Win" value={formatCurrency(stats.avgWin)} color="text-vfo-green" icon={ArrowUpRight} />
          <StatBox label="Avg Loss" value={formatCurrency(stats.avgLoss)} color="text-vfo-red" icon={ArrowDownRight} />
        </div>
      )}

      {/* Filters */}
      <div className="card p-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-vfo-gray" />
            <input
              type="date"
              value={dateRange.from.toISOString().split('T')[0]}
              onChange={(e) => setDateRange(prev => ({ ...prev, from: new Date(e.target.value) }))}
              className="input-field w-40"
            />
            <span className="text-vfo-gray">to</span>
            <input
              type="date"
              value={dateRange.to.toISOString().split('T')[0]}
              onChange={(e) => setDateRange(prev => ({ ...prev, to: new Date(e.target.value) }))}
              className="input-field w-40"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-vfo-gray" />
            <select value={filterPair} onChange={(e) => setFilterPair(e.target.value)} className="input-field w-40">
              <option value="ALL">All Pairs</option>
              {pairs.map(p => <option key={p.symbol} value={p.symbol}>{p.symbol}</option>)}
            </select>
            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value as any)} className="input-field w-32">
              <option value="ALL">All</option>
              <option value="WIN">Wins Only</option>
              <option value="LOSS">Losses Only</option>
            </select>
          </div>
          <span className="text-sm text-vfo-gray">{filteredTrades.length} trades</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="card overflow-hidden">
        <div className="border-b border-vfo-dark-navy">
          <nav className="flex overflow-x-auto" aria-label="Portfolio tabs">
            <TabButton id="history" label="Trade History" icon="📋" active={true} />
            <TabButton id="by-pair" label="By Pair" icon="📊" active={false} />
            <TabButton id="by-strategy" label="By Strategy" icon="🎯" active={false} />
            <TabButton id="journal" label="Trading Journal" icon="📓" active={false} />
          </nav>
        </div>

        <div className="p-4">
          {/* Trade History Table */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-vfo-dark-navy">
                  <th className="px-4 py-3 text-left text-xs font-semibold text-vfo-gray uppercase tracking-wider">Date/Time</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-vfo-gray uppercase tracking-wider">Pair</th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-vfo-gray uppercase tracking-wider">Side</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-vfo-gray uppercase tracking-wider">Volume</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-vfo-gray uppercase tracking-wider">Entry</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-vfo-gray uppercase tracking-wider">Exit</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-vfo-gray uppercase tracking-wider">P/L</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-vfo-gray uppercase tracking-wider">Pips</th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-vfo-gray uppercase tracking-wider">Strategy</th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-vfo-gray uppercase tracking-wider">Tags</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-vfo-dark-navy/50">
                {filteredTrades.slice(0, 50).map((trade, i) => (
                  <TradeRow key={trade.id} trade={trade} />
                ))}
              </tbody>
            </table>
          </div>

          {filteredTrades.length === 0 && (
            <div className="text-center py-12 text-vfo-gray">
              <Briefcase className="w-16 h-16 mx-auto mb-4 opacity-30" />
              <p className="text-lg">No trades in selected period</p>
              <p className="text-sm mt-1">Adjust filters or start trading</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function AccountSummaryCard({ account, metrics, stats }: { account?: any; metrics?: any; stats: any }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      <SummaryCard label="Balance" value={formatCurrency(account?.balance || 0)} icon="💰" />
      <SummaryCard label="Equity" value={formatCurrency(account?.equity || 0)} icon="📊" color="text-vfo-cyan" />
      <SummaryCard label="Floating P/L" value={formatCurrency(metrics?.floatingPL || 0)} color={metrics?.floatingPL >= 0 ? 'text-vfo-green' : 'text-vfo-red'} icon="📈" />
      <SummaryCard label="Net P/L (Period)" value={stats ? formatCurrency(stats.totalProfit) : '$0.00'} color={stats?.totalProfit >= 0 ? 'text-vfo-green' : 'text-vfo-red'} icon="🎯" />
    </div>
  )
}

function SummaryCard({ label, value, icon, color = 'text-vfo-white' }: { label: string; value: string; icon: string; color?: string }) {
  return (
    <div className="card p-4 text-center">
      <div className="text-2xl mb-1">{icon}</div>
      <p className="text-xs text-vfo-gray uppercase tracking-wider">{label}</p>
      <p className={cn('font-mono font-bold text-lg', color)}>{value}</p>
    </div>
  )
}

function StatBox({ label, value, color, icon: Icon }: { label: string; value: string; color: string; icon: React.ComponentType<{ className?: string }> }) {
  return (
    <div className="card p-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-vfo-gray">{label}</p>
          <p className={cn('font-mono font-bold text-lg mt-1', color)}>{value}</p>
        </div>
        <div className="w-10 h-10 rounded-lg bg-current/10 flex items-center justify-center" style={{ color }}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </div>
  )
}

function EquityCurveChart({ trades }: { trades: any[] }) {
  const data = useMemo(() => {
    let equity = 100000
    return trades
      .slice()
      .reverse()
      .map(t => {
        equity += t.profit
        return { time: new Date(t.closeTime).getTime(), value: equity }
      })
  }, [trades])

  return (
    <div className="card p-4 h-[300px]">
      <h3 className="font-semibold text-vfo-white mb-4">Equity Curve</h3>
      <EquityChart data={data} />
    </div>
  )
}

function MonthlyPerformanceChart({ trades }: { trades: any[] }) {
  const monthlyData = useMemo(() => {
    const months = new Map()
    trades.forEach(t => {
      const month = new Date(t.closeTime).toISOString().slice(0, 7)
      if (!months.has(month)) months.set(month, { profit: 0, trades: 0, wins: 0 })
      const m = months.get(month)
      m.profit += t.profit
      m.trades++
      if (t.profit > 0) m.wins++
    })
    return Array.from(months.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([month, data]) => ({ month, ...data, winRate: data.trades > 0 ? (data.wins / data.trades) * 100 : 0 }))
  }, [trades])

  return (
    <div className="card p-4 h-[300px]">
      <h3 className="font-semibold text-vfo-white mb-4">Monthly Performance</h3>
      <MonthlyChart data={monthlyData} />
    </div>
  )
}

function EquityChart({ data }: { data: { time: number; value: number }[] }) {
  if (data.length === 0) return <div className="h-full flex items-center justify-center text-vfo-gray">No data</div>

  const width = 800
  const height = 220
  const padding = 40

  const values = data.map(d => d.value)
  const minVal = Math.min(...values)
  const maxVal = Math.max(...values)
  const range = maxVal - minVal || 1
  const startVal = data[0].value

  const points = data.map((d, i) => {
    const x = padding + (i / Math.max(1, data.length - 1)) * (width - 2 * padding)
    const y = padding + height - ((d.value - minVal) / range) * height
    return `${x},${y}`
  }).join(' ')

  const isPositive = values[values.length - 1] >= startVal
  const strokeColor = isPositive ? '#2ED573' : '#FF4757'

  return (
    <svg viewBox={`0 0 ${width} ${height + padding}`} className="w-full h-full" preserveAspectRatio="none">
      <defs>
        <linearGradient id="equityGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={isPositive ? '#2ED573' : '#FF4757'} stopOpacity="0.3" />
          <stop offset="100%" stopColor={isPositive ? '#2ED573' : '#FF4757'} stopOpacity="0" />
        </linearGradient>
      </defs>

      <path d={`M ${points} L ${width - padding},${height + padding} L ${padding},${height + padding} Z`} fill="url(#equityGrad)" />
      <path d={`M ${points}`} stroke={strokeColor} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />

      <g fontSize="10" fill="#8892B0" fontFamily="monospace" textAnchor="end">
        {[0, 0.5, 1].map((ratio, i) => (
          <text key={i} x={padding - 8} y={padding + height * (1 - ratio) + 4}>
            {formatCurrency(startVal + (maxVal - startVal) * (1 - ratio), 'USD', 0)}
          </text>
        ))}
      </g>
    </svg>
  )
}

function MonthlyChart({ data }: { data: { month: string; profit: number; trades: number; wins: number; winRate: number }[] }) {
  if (data.length === 0) return <div className="h-full flex items-center justify-center text-vfo-gray">No data</div>

  const width = 800
  const height = 220
  const padding = 40
  const barWidth = (width - 2 * padding) / data.length * 0.8

  const maxProfit = Math.max(...data.map(d => Math.abs(d.profit)), 1)

  return (
    <svg viewBox={`0 0 ${width} ${height + padding}`} className="w-full h-full" preserveAspectRatio="none">
      {/* Zero line */}
      <line x1={padding} y1={padding + height / 2} x2={width - padding} y2={padding + height / 2} stroke="#1A2A3A" strokeWidth="1" />

      {data.map((d, i) => {
        const x = padding + i * (width - 2 * padding) / data.length + (width - 2 * padding) / data.length / 2
        const barHeight = (Math.abs(d.profit) / maxProfit) * (height / 2)
        const y = d.profit >= 0 ? padding + height / 2 - barHeight : padding + height / 2
        const h = d.profit >= 0 ? barHeight : barHeight

        return (
          <g key={i}>
            <rect x={x - barWidth / 2} y={y} width={barWidth} height={h} fill={d.profit >= 0 ? '#2ED573' : '#FF4757'} rx={2} />
            <text x={x} y={padding + height + 20} textAnchor="middle" fontSize="9" fill="#8892B0" fontFamily="monospace">{d.month.slice(5)}</text>
            <text x={x} y={d.profit >= 0 ? y - 5 : y + h + 15} textAnchor="middle" fontSize="9" fill={d.profit >= 0 ? '#2ED573' : '#FF4757'} fontFamily="monospace">{d.profit >= 0 ? '+' : ''}{d.profit.toFixed(0)}</text>
          </g>
        )
      })}
    </svg>
  )
}

function TradeRow({ trade }: { trade: any }) {
  const isWin = trade.profit > 0
  const isJPY = trade.symbol.includes('JPY')
  const isGold = trade.symbol.includes('XAU')
  const decimals = isJPY || isGold ? 2 : 5
  const pips = Math.round((trade.closePrice - trade.openPrice) * (isJPY || isGold ? 100 : 10000)) * (trade.side === 'LONG' ? 1 : -1)

  return (
    <tr className="hover:bg-vfo-dark-navy/50">
      <td className="px-4 py-2 text-sm text-vfo-gray font-mono">{new Date(trade.closeTime).toLocaleString()}</td>
      <td className="px-4 py-2 font-mono font-medium text-vfo-white">{trade.symbol}</td>
      <td className="px-4 py-2 text-center">
        <span className={cn('px-2 py-0.5 rounded text-xs font-medium', trade.side === 'LONG' ? 'bg-vfo-green/20 text-vfo-green' : 'bg-vfo-red/20 text-vfo-red')}>
          {trade.side === 'LONG' ? 'BUY' : 'SELL'}
        </span>
      </td>
      <td className="px-4 py-2 text-right font-mono text-vfo-gray">{trade.volume}</td>
      <td className="px-4 py-2 text-right font-mono text-vfo-gray">{trade.openPrice.toFixed(decimals)}</td>
      <td className="px-4 py-2 text-right font-mono text-vfo-white">{trade.closePrice.toFixed(decimals)}</td>
      <td className="px-4 py-2 text-right font-mono" style={{ color: isWin ? '#2ED573' : '#FF4757' }}>
        {isWin ? '+' : ''}{trade.profit.toFixed(2)}
      </td>
      <td className="px-4 py-2 text-right font-mono" style={{ color: pips >= 0 ? '#2ED573' : '#FF4757' }}>
        {pips >= 0 ? '+' : ''}{pips}
      </td>
      <td className="px-4 py-2 text-center text-xs text-vfo-gray">{trade.strategyId || '-'}</td>
      <td className="px-4 py-2 text-center text-xs text-vfo-gray">{trade.tags.join(', ') || '-'}</td>
    </tr>
  )
}

function TabButton({ id, label, icon, active }: { id: string; label: string; icon: string; active: boolean }) {
  return (
    <button className={cn('flex items-center gap-2 px-6 py-4 text-sm font-medium border-b-2 transition-colors', active ? 'border-vfo-cyan text-vfo-cyan' : 'border-transparent text-vfo-gray hover:text-vfo-white')}>
      <span>{icon}</span>
      {label}
    </button>
  )
}

import { useMemo } from 'react'
import { cn, formatCurrency, formatPercent } from '@utils'