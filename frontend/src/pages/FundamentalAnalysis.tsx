'use client'

import { useState } from 'react'
import { 
  Landmark, 
  TrendingUp, 
  TrendingDown, 
  Target, 
  Calendar, 
  Newspaper, 
  AlertTriangle,
  Filter,
  Download,
  Globe,
  Banknote,
  Percent,
  Users,
  Factory,
  ShoppingCart,
} from 'lucide-react'
import { useTradingStore } from '@stores/tradingStore'
import { cn } from '@utils'
import { FOREX_PAIRS } from '@constants'

const economicEvents = [
  { id: '1', time: '00:30', currency: 'AUD', event: 'Retail Sales MoM', impact: 'HIGH', actual: '0.5%', forecast: '0.3%', previous: '0.2%' },
  { id: '2', time: '01:45', currency: 'CNY', event: 'Caixin Manufacturing PMI', impact: 'HIGH', actual: '51.2', forecast: '50.8', previous: '50.5' },
  { id: '3', time: '07:00', currency: 'EUR', event: 'German Retail Sales', impact: 'MEDIUM', actual: '-1.2%', forecast: '0.1%', previous: '0.4%' },
  { id: '4', time: '08:00', currency: 'EUR', event: 'ECB Interest Rate Decision', impact: 'HIGH', actual: '4.00%', forecast: '4.00%', previous: '4.00%' },
  { id: '5', time: '08:30', currency: 'GBP', event: 'Manufacturing PMI', impact: 'HIGH', actual: '48.5', forecast: '49.0', previous: '49.2' },
  { id: '6', time: '09:00', currency: 'EUR', event: 'CPI Flash Estimate YoY', impact: 'HIGH', actual: '2.8%', forecast: '2.7%', previous: '2.6%' },
  { id: '7', time: '12:30', currency: 'USD', event: 'Non-Farm Payrolls', impact: 'HIGH', actual: '187K', forecast: '170K', previous: '187K' },
  { id: '8', time: '12:30', currency: 'USD', event: 'Unemployment Rate', impact: 'HIGH', actual: '3.8%', forecast: '3.8%', previous: '3.7%' },
  { id: '9', time: '12:30', currency: 'USD', event: 'Average Hourly Earnings', impact: 'MEDIUM', actual: '0.3%', forecast: '0.3%', previous: '0.4%' },
  { id: '10', time: '14:00', currency: 'USD', event: 'ISM Services PMI', impact: 'HIGH', actual: '52.5', forecast: '51.8', previous: '51.2' },
  { id: '11', time: '15:00', currency: 'CAD', event: 'BOC Rate Decision', impact: 'HIGH', actual: '5.00%', forecast: '5.00%', previous: '5.00%' },
  { id: '12', time: '16:30', currency: 'USD', event: 'Fed Chair Powell Speech', impact: 'HIGH', actual: '-', forecast: '-', previous: '-' },
]

const interestRates = [
  { currency: 'USD', bank: 'Federal Reserve', rate: 5.50, lastChange: '2024-07-31', nextMeeting: '2024-12-18', trend: 'neutral' },
  { currency: 'EUR', bank: 'ECB', rate: 4.00, lastChange: '2024-09-12', nextMeeting: '2024-12-12', trend: 'down' },
  { currency: 'JPY', bank: 'Bank of Japan', rate: 0.25, lastChange: '2024-07-31', nextMeeting: '2024-12-19', trend: 'up' },
  { currency: 'GBP', bank: 'Bank of England', rate: 5.25, lastChange: '2024-08-01', nextMeeting: '2024-12-19', trend: 'neutral' },
  { currency: 'AUD', bank: 'RBA', rate: 4.35, lastChange: '2024-11-05', nextMeeting: '2024-12-10', trend: 'neutral' },
  { currency: 'CAD', bank: 'Bank of Canada', rate: 5.00, lastChange: '2024-10-23', nextMeeting: '2024-12-11', trend: 'down' },
  { currency: 'CHF', bank: 'SNB', rate: 1.75, lastChange: '2024-09-26', nextMeeting: '2024-12-12', trend: 'down' },
  { currency: 'NZD', bank: 'RBNZ', rate: 5.50, lastChange: '2024-11-27', nextMeeting: '2024-12-18', trend: 'up' },
]

const newsItems = [
  { id: '1', title: 'Fed\'s Powell: Inflation Progress Continues But Policy Restrictive', source: 'Reuters', time: '2 hours ago', impact: 'HIGH', currencies: ['USD'], sentiment: 'NEUTRAL' },
  { id: '2', title: 'ECB\'s Lagarde: Rate Cuts Dependent on Data, Not Calendar', source: 'Bloomberg', time: '3 hours ago', impact: 'HIGH', currencies: ['EUR'], sentiment: 'NEGATIVE' },
  { id: '3', title: 'BOJ\'s Ueda: Wage Growth Key to Sustained Inflation', source: 'Nikkei', time: '4 hours ago', impact: 'MEDIUM', currencies: ['JPY'], sentiment: 'POSITIVE' },
  { id: '4', title: 'UK Economy Shows Signs of Stagnation as PMI Contracts', source: 'Financial Times', time: '5 hours ago', impact: 'MEDIUM', currencies: ['GBP'], sentiment: 'NEGATIVE' },
  { id: '5', title: 'China Caixin PMI Beats Estimates, Signaling Recovery', source: 'Caixin', time: '6 hours ago', impact: 'MEDIUM', currencies: ['AUD', 'NZD'], sentiment: 'POSITIVE' },
  { id: '6', title: 'Oil Prices Surge on Middle East Tensions', source: 'CNBC', time: '1 hour ago', impact: 'MEDIUM', currencies: ['CAD', 'NOK'], sentiment: 'POSITIVE' },
]

export function FundamentalAnalysis() {
  const [activeTab, setActiveTab] = useState<'calendar' | 'rates' | 'news' | 'indicators'>('calendar')
  const [filterImpact, setFilterImpact] = useState<'ALL' | 'HIGH' | 'MEDIUM' | 'LOW'>('ALL')
  const [filterCurrency, setFilterCurrency] = useState<string>('ALL')

  const tabs = [
    { id: 'calendar', label: 'Economic Calendar', icon: Calendar },
    { id: 'rates', label: 'Interest Rates', icon: Banknote },
    { id: 'news', label: 'Market News', icon: Newspaper },
    { id: 'indicators', label: 'Key Indicators', icon: TrendingUp },
  ]

  const filteredEvents = economicEvents.filter(e => {
    if (filterImpact !== 'ALL' && e.impact !== filterImpact) return false
    if (filterCurrency !== 'ALL' && e.currency !== filterCurrency) return false
    return true
  })

  const currencies = ['ALL', 'USD', 'EUR', 'GBP', 'JPY', 'AUD', 'CAD', 'CHF', 'NZD', 'CNY']

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-vfo-white">Fundamental Analysis</h1>
          <p className="text-vfo-gray mt-1">Economic calendar, central bank rates, and market-moving news</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="btn-secondary flex items-center gap-2"><Download className="w-4 h-4" /> Export Calendar</button>
        </div>
      </div>

      {/* Tabs */}
      <div className="card overflow-hidden">
        <div className="border-b border-vfo-dark-navy">
          <nav className="flex overflow-x-auto" aria-label="Fundamental analysis tabs">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={cn(
                  'flex items-center gap-2 px-6 py-4 text-sm font-medium border-b-2 transition-colors',
                  activeTab === tab.id
                    ? 'border-vfo-cyan text-vfo-cyan'
                    : 'border-transparent text-vfo-gray hover:text-vfo-white'
                )}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-4">
          {activeTab === 'calendar' && (
            <EconomicCalendarTab 
              events={filteredEvents} 
              filterImpact={filterImpact}
              setFilterImpact={setFilterImpact}
              filterCurrency={filterCurrency}
              setFilterCurrency={setFilterCurrency}
              currencies={currencies}
            />
          )}

          {activeTab === 'rates' && (
            <InterestRatesTab rates={interestRates} />
          )}

          {activeTab === 'news' && (
            <NewsTab news={newsItems} />
          )}

          {activeTab === 'indicators' && (
            <IndicatorsTab />
          )}
        </div>
      </div>

      {/* Currency Strength Meter */}
      <CurrencyStrengthMeter />
    </div>
  )
}

function EconomicCalendarTab({ 
  events, 
  filterImpact, 
  setFilterImpact, 
  filterCurrency, 
  setFilterCurrency, 
  currencies 
}: { 
  events: typeof economicEvents
  filterImpact: string
  setFilterImpact: (v: string) => void
  filterCurrency: string
  setFilterCurrency: (v: string) => void
  currencies: string[]
}) {
  const impactColors: Record<string, string> = {
    HIGH: 'bg-vfo-red/20 text-vfo-red border-vfo-red/30',
    MEDIUM: 'bg-vfo-gold/20 text-vfo-gold border-vfo-gold/30',
    LOW: 'bg-vfo-gray/20 text-vfo-gray border-vfo-gray/30',
  }

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-wrap items-center gap-4 p-3 bg-vfo-dark-navy/50 rounded-lg">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-vfo-gray" />
          <select
            value={filterImpact}
            onChange={(e) => setFilterImpact(e.target.value)}
            className="px-3 py-2 bg-vfo-navy border border-vfo-dark-navy text-vfo-white rounded-lg text-sm focus:outline-none focus:border-vfo-cyan"
          >
            <option value="ALL">All Impact</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>
          <select
            value={filterCurrency}
            onChange={(e) => setFilterCurrency(e.target.value)}
            className="px-3 py-2 bg-vfo-navy border border-vfo-dark-navy text-vfo-white rounded-lg text-sm focus:outline-none focus:border-vfo-cyan"
          >
            {currencies.map(c => <option key={c} value={c}>{c === 'ALL' ? 'All Currencies' : c}</option>)}
          </select>
        </div>
        <span className="text-sm text-vfo-gray">{events.length} events</span>
      </div>

      {/* Events Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-vfo-dark-navy">
              <th className="px-4 py-3 text-left text-xs font-semibold text-vfo-gray uppercase tracking-wider">Time (WIB)</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-vfo-gray uppercase tracking-wider">Currency</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-vfo-gray uppercase tracking-wider">Impact</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-vfo-gray uppercase tracking-wider">Event</th>
              <th className="px-4 py-3 text-right text-xs font-semibold text-vfo-gray uppercase tracking-wider">Actual</th>
              <th className="px-4 py-3 text-right text-xs font-semibold text-vfo-gray uppercase tracking-wider">Forecast</th>
              <th className="px-4 py-3 text-right text-xs font-semibold text-vfo-gray uppercase tracking-wider">Previous</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-vfo-dark-navy/50">
            {events.map(event => (
              <tr key={event.id} className="hover:bg-vfo-dark-navy/50">
                <td className="px-4 py-3 font-mono text-vfo-white">{event.time}</td>
                <td className="px-4 py-3">
                  <span className="font-semibold text-vfo-white">{event.currency}</span>
                </td>
                <td className="px-4 py-3">
                  <span className={cn('px-2 py-1 rounded text-xs font-medium', impactColors[event.impact])}>
                    {event.impact}
                  </span>
                </td>
                <td className="px-4 py-3 text-vfo-light-gray">{event.event}</td>
                <td className="px-4 py-3 text-right font-mono text-vfo-cyan">{event.actual}</td>
                <td className="px-4 py-3 text-right font-mono text-vfo-gray">{event.forecast}</td>
                <td className="px-4 py-3 text-right font-mono text-vfo-gray">{event.previous}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function InterestRatesTab({ rates }: { rates: typeof interestRates }) {
  return (
    <div className="space-y-4">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-vfo-dark-navy">
              <th className="px-4 py-3 text-left text-xs font-semibold text-vfo-gray uppercase tracking-wider">Currency</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-vfo-gray uppercase tracking-wider">Central Bank</th>
              <th className="px-4 py-3 text-center text-xs font-semibold text-vfo-gray uppercase tracking-wider">Current Rate</th>
              <th className="px-4 py-3 text-center text-xs font-semibold text-vfo-gray uppercase tracking-wider">Trend</th>
              <th className="px-4 py-3 text-center text-xs font-semibold text-vfo-gray uppercase tracking-wider">Last Change</th>
              <th className="px-4 py-3 text-center text-xs font-semibold text-vfo-gray uppercase tracking-wider">Next Meeting</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-vfo-dark-navy/50">
            {rates.map(rate => (
              <tr key={rate.currency} className="hover:bg-vfo-dark-navy/50">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-vfo-white text-lg">{rate.currency}</span>
                    <span className="text-xs px-2 py-1 bg-vfo-dark-navy rounded text-vfo-gray">{rate.currency}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-vfo-light-gray">{rate.bank}</td>
                <td className="px-4 py-3 text-center">
                  <span className="font-mono text-xl font-bold text-vfo-white">{rate.rate.toFixed(2)}%</span>
                </td>
                <td className="px-4 py-3 text-center">
                  <TrendBadge trend={rate.trend} />
                </td>
                <td className="px-4 py-3 text-center text-vfo-gray font-mono">{rate.lastChange}</td>
                <td className="px-4 py-3 text-center text-vfo-gray font-mono">{rate.nextMeeting}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function TrendBadge({ trend }: { trend: string }) {
  const configs: Record<string, { icon: any; color: string; bg: string; label: string }> = {
    up: { icon: TrendingUp, color: 'text-vfo-green', bg: 'bg-vfo-green/20', label: 'Hiking' },
    down: { icon: TrendingDown, color: 'text-vfo-red', bg: 'bg-vfo-red/20', label: 'Cutting' },
    neutral: { icon: Minus, color: 'text-vfo-gray', bg: 'bg-vfo-gray/20', label: 'Hold' },
  }
  const config = configs[trend] || configs.neutral
  return (
    <span className={cn('flex items-center justify-center gap-1 px-2 py-1 rounded text-xs font-medium', config.color, config.bg)}>
      <config.icon className="w-3 h-3" />
      {config.label}
    </span>
  )
}

function NewsTab({ news }: { news: typeof newsItems }) {
  const sentimentColors: Record<string, string> = {
    POSITIVE: 'text-vfo-green',
    NEGATIVE: 'text-vfo-red',
    NEUTRAL: 'text-vfo-gray',
  }

  return (
    <div className="space-y-3">
      {news.map(item => (
        <div key={item.id} className="card p-4 hover:bg-vfo-dark-navy/50 transition-colors">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-lg bg-vfo-dark-navy flex items-center justify-center flex-shrink-0">
              <Newspaper className="w-5 h-5 text-vfo-cyan" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-medium text-vfo-white truncate">{item.title}</h4>
                <span className="text-xs text-vfo-gray">{item.time}</span>
              </div>
              <p className="text-sm text-vfo-gray mt-1">{item.source}</p>
              <div className="flex items-center gap-2 mt-2">
                <span className={cn('px-2 py-0.5 rounded text-xs font-medium', sentimentColors[item.sentiment])}>
                  {item.sentiment}
                </span>
                <span className="px-2 py-0.5 rounded text-xs font-medium bg-vfo-red/20 text-vfo-red">
                  {item.impact}
                </span>
                {item.currencies.map(c => (
                  <span key={c} className="px-2 py-0.5 rounded text-xs font-mono bg-vfo-cyan/20 text-vfo-cyan">{c}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

function IndicatorsTab() {
  const indicators = [
    { name: 'GDP (US)', current: '2.1%', previous: '2.0%', forecast: '2.2%', trend: 'up', importance: 'HIGH' },
    { name: 'CPI (US)', current: '3.2%', previous: '3.1%', forecast: '3.1%', trend: 'up', importance: 'HIGH' },
    { name: 'Unemployment (US)', current: '3.8%', previous: '3.7%', forecast: '3.8%', trend: 'neutral', importance: 'HIGH' },
    { name: 'Retail Sales (US)', current: '0.6%', previous: '0.3%', forecast: '0.4%', trend: 'up', importance: 'MEDIUM' },
    { name: 'Industrial Production (EU)', current: '-0.5%', previous: '-0.3%', forecast: '-0.2%', trend: 'down', importance: 'MEDIUM' },
    { name: 'CPI (EU)', current: '2.8%', previous: '2.6%', forecast: '2.7%', trend: 'up', importance: 'HIGH' },
    { name: 'GDP (UK)', current: '0.2%', previous: '0.1%', forecast: '0.2%', trend: 'neutral', importance: 'MEDIUM' },
    { name: 'Tankan Index (JP)', current: '12', previous: '10', forecast: '11', trend: 'up', importance: 'MEDIUM' },
  ]

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-vfo-dark-navy">
            <th className="px-4 py-3 text-left text-xs font-semibold text-vfo-gray uppercase tracking-wider">Indicator</th>
            <th className="px-4 py-3 text-center text-xs font-semibold text-vfo-gray uppercase tracking-wider">Current</th>
            <th className="px-4 py-3 text-center text-xs font-semibold text-vfo-gray uppercase tracking-wider">Previous</th>
            <th className="px-4 py-3 text-center text-xs font-semibold text-vfo-gray uppercase tracking-wider">Forecast</th>
            <th className="px-4 py-3 text-center text-xs font-semibold text-vfo-gray uppercase tracking-wider">Trend</th>
            <th className="px-4 py-3 text-center text-xs font-semibold text-vfo-gray uppercase tracking-wider">Importance</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-vfo-dark-navy/50">
          {indicators.map((ind, i) => (
            <tr key={i} className="hover:bg-vfo-dark-navy/50">
              <td className="px-4 py-3 font-medium text-vfo-white">{ind.name}</td>
              <td className="px-4 py-3 text-center font-mono font-bold text-vfo-cyan">{ind.current}</td>
              <td className="px-4 py-3 text-center font-mono text-vfo-gray">{ind.previous}</td>
              <td className="px-4 py-3 text-center font-mono text-vfo-gray">{ind.forecast}</td>
              <td className="px-4 py-3 text-center">
                <TrendBadge trend={ind.trend} />
              </td>
              <td className="px-4 py-3 text-center">
                <span className={cn('px-2 py-1 rounded text-xs font-medium', ind.importance === 'HIGH' ? 'bg-vfo-red/20 text-vfo-red' : 'bg-vfo-gold/20 text-vfo-gold')}>
                  {ind.importance}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function CurrencyStrengthMeter() {
  const strengths = [
    { currency: 'USD', strength: 85, change: 2 },
    { currency: 'EUR', strength: 45, change: -3 },
    { currency: 'GBP', strength: 55, change: -1 },
    { currency: 'JPY', strength: 30, change: -5 },
    { currency: 'CHF', strength: 60, change: 1 },
    { currency: 'AUD', strength: 40, change: -2 },
    { currency: 'CAD', strength: 50, change: 0 },
    { currency: 'NZD', strength: 35, change: -4 },
  ]

  return (
    <div className="card p-4">
      <h3 className="font-semibold text-vfo-white mb-4 flex items-center gap-2">
        <Globe className="w-5 h-5 text-vfo-cyan" />
        Currency Strength Meter (WIB)
      </h3>
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
        {strengths.map(item => (
          <div 
            key={item.currency} 
            className="p-3 rounded-lg bg-vfo-dark-navy/50 text-center hover:bg-vfo-dark-navy transition-colors"
          >
            <p className="font-bold text-lg text-vfo-white">{item.currency}</p>
            <div className="h-2 bg-vfo-navy rounded-full mt-2 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{ 
                  width: `${item.strength}%`,
                  background: `linear-gradient(90deg, ${item.strength > 70 ? '#FF4757' : item.strength > 50 ? '#FFA502' : '#2ED573'}, ${item.strength > 70 ? '#FF6B6B' : item.strength > 50 ? '#FFD700' : '#00D4FF'})`
                }}
              />
            </div>
            <p className="text-xs font-mono text-vfo-cyan mt-1">{item.strength}/100</p>
            <p className={cn('text-[10px] font-mono mt-1', item.change >= 0 ? 'text-vfo-green' : 'text-vfo-red')}>
              {item.change >= 0 ? '+' : ''}{item.change}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}

import { Minus } from 'lucide-react'
import { cn } from '@utils'