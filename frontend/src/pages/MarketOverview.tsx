'use client'

import { useState, useMemo } from 'react'
import { 
  Search, 
  Filter, 
  RefreshCw, 
  Download, 
  Columns,
  TrendingUp,
  TrendingDown,
  Minus,
  Globe,
  Zap,
  ExternalLink,
} from 'lucide-react'
import { useTradingStore } from '@stores/tradingStore'
import { cn, formatPercent } from '@utils'
import { FOREX_PAIRS } from '@constants'

export function MarketOverview() {
  const { forexPairs, setForexPairs, isLoadingPairs } = useTradingStore()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedSession, setSelectedSession] = useState<string>('ALL')
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' }>({ key: 'changePercent', direction: 'desc' })

  const sessions = ['ALL', 'SYDNEY', 'TOKYO', 'LONDON', 'NEW_YORK']

  const filteredPairs = useMemo(() => {
    let result = [...forexPairs]

    if (searchTerm) {
      result = result.filter(p => 
        p.symbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.name.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    if (selectedSession !== 'ALL') {
      result = result.filter(p => p.session === selectedSession)
    }

    result.sort((a, b) => {
      const aVal = a[sortConfig.key as keyof typeof a]
      const bVal = b[sortConfig.key as keyof typeof b]
      if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1
      if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1
      return 0
    })

    return result
  }, [forexPairs, searchTerm, selectedSession, sortConfig])

  const handleSort = (key: string) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
    }))
  }

  const stats = useMemo(() => {
    const gainers = forexPairs.filter(p => p.changePercent > 0).length
    const losers = forexPairs.filter(p => p.changePercent < 0).length
    const unchanged = forexPairs.filter(p => p.changePercent === 0).length
    const avgChange = forexPairs.reduce((sum, p) => sum + p.changePercent, 0) / forexPairs.length
    return { gainers, losers, unchanged, avgChange }
  }, [forexPairs])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-vfo-white">Market Overview</h1>
          <p className="text-vfo-gray mt-1">Real-time forex market data and session information</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="btn-secondary flex items-center gap-2" disabled={isLoadingPairs}>
            <RefreshCw className={cn('w-4 h-4', isLoadingPairs && 'animate-spin')} />
            Refresh
          </button>
          <button className="btn-ghost flex items-center gap-2">
            <Download className="w-4 h-4" />
            Export
          </button>
        </div>
      </div>

      {/* Market Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard title="Gainers" value={stats.gainers} icon={TrendingUp} color="text-vfo-green" bg="bg-vfo-green/10" />
        <StatCard title="Losers" value={stats.losers} icon={TrendingDown} color="text-vfo-red" bg="bg-vfo-red/10" />
        <StatCard title="Unchanged" value={stats.unchanged} icon={Minus} color="text-vfo-gray" bg="bg-vfo-gray/10" />
        <StatCard title="Avg Change" value={formatPercent(stats.avgChange)} icon={Globe} color="text-vfo-cyan" bg="bg-vfo-cyan/10" changePositive={stats.avgChange >= 0} />
      </div>

      {/* Filters */}
      <div className="card p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-vfo-gray" />
            <input
              type="text"
              placeholder="Search pairs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field pl-10"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-vfo-gray" />
            <select
              value={selectedSession}
              onChange={(e) => setSelectedSession(e.target.value)}
              className="px-3 py-2 bg-vfo-dark-navy border border-vfo-dark-navy text-vfo-white rounded-lg focus:outline-none focus:border-vfo-cyan"
            >
              {sessions.map(s => <option key={s} value={s}>{s === 'ALL' ? 'All Sessions' : s}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-2 text-sm text-vfo-gray">
            <Zap className="w-4 h-4 text-vfo-gold" />
            <span>Demo Mode - Simulated Data</span>
          </div>
        </div>
      </div>

      {/* Pairs Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-vfo-dark-navy">
                <th className="px-4 py-3 text-left text-xs font-semibold text-vfo-gray uppercase tracking-wider">Pair</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-vfo-gray uppercase tracking-wider">Bid</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-vfo-gray uppercase tracking-wider">Ask</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-vfo-gray uppercase tracking-wider">Spread</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-vfo-gray uppercase tracking-wider">High 24h</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-vfo-gray uppercase tracking-wider">Low 24h</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-vfo-gray uppercase tracking-wider">
                  <button onClick={() => handleSort('change')} className="flex items-center gap-1 justify-end">
                    Change
                    {sortConfig.key === 'change' && (sortConfig.direction === 'asc' ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />)}
                  </button>
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-vfo-gray uppercase tracking-wider">
                  <button onClick={() => handleSort('changePercent')} className="flex items-center gap-1 justify-end">
                    % Change
                    {sortConfig.key === 'changePercent' && (sortConfig.direction === 'asc' ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />)}
                  </button>
                </th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-vfo-gray uppercase tracking-wider">Session</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-vfo-gray uppercase tracking-wider">Status</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-vfo-gray uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-vfo-dark-navy/50">
              {filteredPairs.map(pair => (
                <MarketRow key={pair.symbol} pair={pair} />
              ))}
            </tbody>
          </table>
        </div>
        
        {filteredPairs.length === 0 && (
          <div className="p-8 text-center text-vfo-gray">
            <Globe className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>No pairs match your filters</p>
          </div>
        )}
      </div>

      {/* Market Heatmap */}
      <div className="card p-4">
        <h3 className="font-semibold text-vfo-white mb-4">Market Heatmap</h3>
        <MarketHeatmap pairs={forexPairs} />
      </div>
    </div>
  )
}

function StatCard({ title, value, icon: Icon, color, bg, changePositive }: { title: string; value: string | number; icon: React.ComponentType<{ className?: string }>; color: string; bg: string; changePositive?: boolean }) {
  return (
    <div className={cn('card p-4', bg)}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-vfo-gray">{title}</p>
          <p className="text-2xl font-bold font-mono text-vfo-white mt-1">{value}</p>
        </div>
        <div className={cn('w-10 h-10 rounded-lg flex items-center justify-center', color, bg.replace('/10', '/20'))}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </div>
  )
}

function MarketRow({ pair }: { pair: typeof FOREX_PAIRS[0] & { bid: number; ask: number; spread: number; change: number; changePercent: number; high24h: number; low24h: number; session: string; status: string } }) {
  const isPositive = pair.change >= 0
  const isJPY = pair.symbol.includes('JPY')
  const isGold = pair.symbol.includes('XAU')
  const decimals = isJPY || isGold ? 2 : 5

  return (
    <tr className="hover:bg-vfo-dark-navy/50 transition-colors">
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <span className="font-mono font-semibold text-vfo-white">{pair.symbol}</span>
          <span className="text-sm text-vfo-gray">{pair.name}</span>
        </div>
      </td>
      <td className="px-4 py-3 text-right font-mono text-vfo-white">{pair.bid.toFixed(decimals)}</td>
      <td className="px-4 py-3 text-right font-mono text-vfo-gray">{pair.ask.toFixed(decimals)}</td>
      <td className="px-4 py-3 text-right font-mono text-xs text-vfo-gray">{pair.spread.toFixed(decimals)}</td>
      <td className="px-4 py-3 text-right font-mono text-vfo-gray">{pair.high24h.toFixed(decimals)}</td>
      <td className="px-4 py-3 text-right font-mono text-vfo-gray">{pair.low24h.toFixed(decimals)}</td>
      <td className="px-4 py-3 text-right font-mono" style={{ color: isPositive ? '#2ED573' : '#FF4757' }}>
        {isPositive ? '+' : ''}{pair.change.toFixed(decimals)}
      </td>
      <td className="px-4 py-3 text-right font-mono font-medium" style={{ color: isPositive ? '#2ED573' : '#FF4757' }}>
        {isPositive ? '+' : ''}{pair.changePercent.toFixed(2)}%
      </td>
      <td className="px-4 py-3 text-center">
        <span className="text-xs px-2 py-1 bg-vfo-dark-navy rounded text-vfo-light-gray capitalize">{pair.session.toLowerCase()}</span>
      </td>
      <td className="px-4 py-3 text-center">
        <span className={cn('text-xs px-2 py-1 rounded', pair.status === 'OPEN' ? 'bg-vfo-green/20 text-vfo-green' : 'bg-vfo-gray/20 text-vfo-gray')}>
          {pair.status}
        </span>
      </td>
      <td className="px-4 py-3 text-center">
        <button className="btn-ghost p-1.5" title="View Chart">
          <ExternalLink className="w-4 h-4" />
        </button>
      </td>
    </tr>
  )
}

function MarketHeatmap({ pairs }: { pairs: typeof FOREX_PAIRS }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-2">
      {pairs.map(pair => {
        const isPositive = pair.changePercent >= 0
        const intensity = Math.min(Math.abs(pair.changePercent) * 20, 100)
        const bgColor = isPositive 
          ? `rgba(46, 213, 115, ${0.1 + intensity * 0.008})`
          : `rgba(255, 71, 87, ${0.1 + intensity * 0.008})`
        const borderColor = isPositive 
          ? `rgba(46, 213, 115, ${0.3 + intensity * 0.007})`
          : `rgba(255, 71, 87, ${0.3 + intensity * 0.007})`

        return (
          <div
            key={pair.symbol}
            className="rounded-lg p-3 text-center transition-all duration-300 hover:scale-[1.02]"
            style={{ backgroundColor: bgColor, borderColor: borderColor }}
          >
            <p className="font-mono font-semibold text-vfo-white">{pair.symbol}</p>
            <p className="text-xs text-vfo-gray">{pair.name}</p>
            <p className="text-sm font-mono font-bold mt-1" style={{ color: isPositive ? '#2ED573' : '#FF4757' }}>
              {isPositive ? '+' : ''}{pair.changePercent.toFixed(2)}%
            </p>
            <p className="text-xs font-mono text-vfo-gray mt-1">{pair.bid.toFixed(pair.symbol.includes('JPY') || pair.symbol.includes('XAU') ? 2 : 5)}</p>
          </div>
        )
      })}
    </div>
  )
}