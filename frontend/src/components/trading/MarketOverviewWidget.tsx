'use client'

import { 
  TrendingUp, 
  TrendingDown, 
  Minus, 
  Globe, 
  Clock, 
  Zap,
  ExternalLink,
} from 'lucide-react'
import { cn } from '@utils'
import { FOREX_PAIRS, MARKET_SESSIONS } from '@constants'

interface MarketOverviewWidgetProps {
  pairs: Array<{
    symbol: string
    name: string
    bid: number
    ask: number
    spread: number
    change: number
    changePercent: number
    high24h: number
    low24h: number
    session: string
    status: string
  }>
}

export function MarketOverviewWidget({ pairs }: MarketOverviewWidgetProps) {
  const sortedPairs = [...pairs].sort((a, b) => Math.abs(b.changePercent) - Math.abs(a.changePercent))

  return (
    <div className="card p-4">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Globe className="w-5 h-5 text-vfo-cyan" />
          <h3 className="font-semibold text-vfo-white">Market Overview</h3>
        </div>
        <div className="flex items-center gap-2">
          <ExternalLink className="w-4 h-4 text-vfo-gray hover:text-vfo-cyan" />
        </div>
      </div>

      {/* Session Status */}
      <div className="flex items-center gap-4 mb-4 p-3 bg-vfo-dark-navy/50 rounded-lg">
        {Object.entries(MARKET_SESSIONS).map(([key, session]) => (
          <div 
            key={key} 
            className="flex items-center gap-1.5 px-2 py-1 rounded text-xs font-mono"
            style={{ 
              backgroundColor: session.color + '20',
              borderColor: session.color + '40',
              color: session.color,
            }}
          >
            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: session.color }} />
            <span>{session.name.slice(0, 3)}</span>
            <span className="text-vfo-gray">{session.open}-{session.close}</span>
          </div>
        ))}
      </div>

      {/* Pairs Table */}
      <div className="space-y-2">
        <div className="grid grid-cols-7 gap-2 px-2 text-xs text-vfo-gray font-medium uppercase tracking-wider">
          <span>Pair</span>
          <span className="text-right">Bid</span>
          <span className="text-right">Ask</span>
          <span className="text-right">Spread</span>
          <span className="text-right">Change</span>
          <span className="text-right">%</span>
          <span className="text-right">Session</span>
        </div>
        
        {sortedPairs.map(pair => (
          <MarketPairRow key={pair.symbol} pair={pair} />
        ))}
      </div>
    </div>
  )
}

function MarketPairRow({ pair }: { pair: MarketOverviewWidgetProps['pairs'][0] }) {
  const isPositive = pair.change >= 0
  const isJPY = pair.symbol.includes('JPY')
  const isGold = pair.symbol.includes('XAU')
  const decimals = isJPY || isGold ? 2 : 5

  return (
    <div className="grid grid-cols-7 gap-2 px-2 py-2 bg-vfo-dark-navy/30 rounded-lg hover:bg-vfo-dark-navy/50 transition-colors">
      <div className="flex items-center gap-2">
        <span className="text-xs font-mono text-vfo-cyan w-16">{pair.symbol}</span>
        <span className="text-[10px] text-vfo-gray hidden sm:block">{pair.name}</span>
      </div>
      <div className="text-right">
        <span className="font-mono text-sm text-vfo-white">{pair.bid.toFixed(decimals)}</span>
      </div>
      <div className="text-right">
        <span className="font-mono text-sm text-vfo-gray">{pair.ask.toFixed(decimals)}</span>
      </div>
      <div className="text-right">
        <span className="font-mono text-xs text-vfo-gray">{pair.spread.toFixed(decimals)}</span>
      </div>
      <div className="text-right">
        <span className={cn('font-mono text-sm', isPositive ? 'text-vfo-green' : 'text-vfo-red')}>
          {isPositive ? '+' : ''}{pair.change.toFixed(decimals)}
        </span>
      </div>
      <div className="text-right">
        <span className={cn('font-mono text-sm font-medium', isPositive ? 'text-vfo-green' : 'text-vfo-red')}>
          {isPositive ? '+' : ''}{pair.changePercent.toFixed(2)}%
        </span>
      </div>
      <div className="text-right">
        <span className="text-xs text-vfo-gray capitalize">{pair.session.toLowerCase()}</span>
      </div>
    </div>
  )
}

import { cn } from '@utils'