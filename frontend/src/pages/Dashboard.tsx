'use client'

import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  Target, 
  Users, 
  Activity,
  AlertTriangle,
  CheckCircle,
  Clock,
  BarChart3,
  PieChart,
  ExternalLink,
} from 'lucide-react'
import { useOfficeStore } from '@stores/officeStore'
import { useEmployeeStore } from '@stores/employeeStore'
import { useTradingStore } from '@stores/tradingStore'
import { useUIStore } from '@stores/uiStore'
import { cn, formatCurrency, formatPercent, formatNumber, timeAgo } from '@utils'
import { DEPARTMENTS, EMPLOYEE_ROLES } from '@constants'
import { MetricCard } from '@components/ui/MetricCard'
import { ChartContainer } from '@components/charts/ChartContainer'
import { EmployeeActivityFeed } from '@components/employee/EmployeeActivityFeed'
import { MarketOverviewWidget } from '@components/trading/MarketOverviewWidget'
import { RiskAlertsWidget } from '@components/trading/RiskAlertsWidget'
import { QuickActions } from '@components/ui/QuickActions'

export function Dashboard() {
  const { companyMetrics, currentSession } = useOfficeStore()
  const { employees } = useEmployeeStore()
  const { forexPairs, positions, riskSettings, strategies } = useTradingStore()
  const { notifications, unreadCount } = useUIStore()

  const workingEmployees = employees.filter(e => e.status !== 'IDLE' && e.status !== 'OFFLINE')
  const activePositions = positions.length
  const totalRisk = positions.reduce((sum, p) => sum + Math.abs(p.unrealizedPL), 0)
  const marginLevel = companyMetrics?.marginLevel || 0

  const metrics = [
    {
      label: 'Account Balance',
      value: companyMetrics ? formatCurrency(companyMetrics.accountBalance) : '$100,000.00',
      change: companyMetrics?.dailyPL ? formatPercent((companyMetrics.dailyPL / companyMetrics.accountBalance) * 100) : '+0.00%',
      changePositive: companyMetrics ? companyMetrics.dailyPL >= 0 : true,
      icon: DollarSign,
      iconColor: 'text-vfo-green',
      trend: 'up',
    },
    {
      label: 'Equity',
      value: companyMetrics ? formatCurrency(companyMetrics.equity) : '$100,000.00',
      change: companyMetrics?.floatingPL ? formatPercent((companyMetrics.floatingPL / companyMetrics.equity) * 100) : '+0.00%',
      changePositive: companyMetrics ? companyMetrics.floatingPL >= 0 : true,
      icon: TrendingUp,
      iconColor: 'text-vfo-cyan',
      trend: 'up',
    },
    {
      label: 'Free Margin',
      value: companyMetrics ? formatCurrency(companyMetrics.availableMargin) : '$100,000.00',
      change: `${marginLevel.toFixed(0)}%`,
      changePositive: marginLevel > 200,
      icon: Target,
      iconColor: 'text-vfo-gold',
      trend: 'neutral',
    },
    {
      label: 'Daily P/L',
      value: companyMetrics ? formatCurrency(companyMetrics.dailyPL) : '$0.00',
      change: companyMetrics?.monthlyPL ? formatPercent((companyMetrics.monthlyPL / (companyMetrics.accountBalance || 100000)) * 100) : '+0.00%',
      changePositive: companyMetrics ? companyMetrics.dailyPL >= 0 : true,
      icon: companyMetrics && companyMetrics.dailyPL >= 0 ? TrendingUp : TrendingDown,
      iconColor: companyMetrics && companyMetrics.dailyPL >= 0 ? 'text-vfo-green' : 'text-vfo-red',
      trend: companyMetrics && companyMetrics.dailyPL >= 0 ? 'up' : 'down',
    },
  ]

  const statusCards = [
    {
      title: 'Open Positions',
      value: activePositions,
      subtitle: `Risk: ${formatCurrency(totalRisk)}`,
      icon: Activity,
      color: 'text-vfo-cyan',
      bgColor: 'bg-vfo-cyan/10',
      borderColor: 'border-vfo-cyan/20',
    },
    {
      title: 'Active Employees',
      value: workingEmployees.length,
      subtitle: `/ ${employees.length} total`,
      icon: Users,
      color: 'text-vfo-green',
      bgColor: 'bg-vfo-green/10',
      borderColor: 'border-vfo-green/20',
    },
    {
      title: 'Market Session',
      value: currentSession,
      subtitle: 'WIB (UTC+7)',
      icon: Clock,
      color: 'text-vfo-gold',
      bgColor: 'bg-vfo-gold/10',
      borderColor: 'border-vfo-gold/20',
    },
    {
      title: 'Risk Alerts',
      value: notifications.filter(n => n.type === 'RISK_ALERT' && !n.read).length,
      subtitle: `${unreadCount} unread total`,
      icon: AlertTriangle,
      color: 'text-vfo-red',
      bgColor: 'bg-vfo-red/10',
      borderColor: 'border-vfo-red/20',
    },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-vfo-white">Dashboard</h1>
          <p className="text-vfo-gray mt-1">Company overview and key metrics</p>
        </div>
        <div className="flex items-center gap-3">
          <QuickActions />
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((metric, index) => (
          <MetricCard key={index} {...metric} />
        ))}
      </div>

      {/* Status Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statusCards.map((card, index) => (
          <StatusCard key={index} {...card} />
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Charts */}
        <div className="lg:col-span-2 space-y-6">
          {/* Equity Curve */}
          <ChartContainer
            title="Equity Curve"
            subtitle="Account equity over time"
            height={300}
            actions={<ExternalLink className="w-4 h-4 text-vfo-gray hover:text-vfo-cyan" />}
          >
            <EquityChart data={generateEquityData()} />
          </ChartContainer>

          {/* Drawdown Chart */}
          <ChartContainer
            title="Drawdown Analysis"
            subtitle="Peak-to-trough decline"
            height={200}
          >
            <DrawdownChart data={generateDrawdownData()} />
          </ChartContainer>

          {/* Performance by Pair */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ChartContainer
              title="P/L by Pair"
              subtitle="Current session"
              height={250}
            >
              <PairPerformanceChart pairs={forexPairs} />
            </ChartContainer>

            <ChartContainer
              title="Win Rate by Strategy"
              subtitle="All time"
              height={250}
            >
              <StrategyWinRateChart strategies={strategies} />
            </ChartContainer>
          </div>
        </div>

        {/* Right Column - Widgets */}
        <div className="space-y-6">
          {/* Market Overview */}
          <MarketOverviewWidget pairs={forexPairs.slice(0, 8)} />

          {/* Risk Alerts */}
          <RiskAlertsWidget 
            positions={positions}
            riskSettings={riskSettings}
            marginLevel={marginLevel}
          />

          {/* Employee Activity */}
          <EmployeeActivityFeed employees={employees} limit={10} />

          {/* Quick Stats */}
          <QuickStatsWidget 
            metrics={companyMetrics}
            positions={positions}
            employees={employees}
          />
        </div>
      </div>
    </div>
  )
}

function StatusCard({ 
  title, 
  value, 
  subtitle, 
  icon: Icon, 
  color, 
  bgColor, 
  borderColor 
}: { 
  title: string
  value: string | number
  subtitle: string
  icon: React.ComponentType<{ className?: string }>
  color: string
  bgColor: string
  borderColor: string
}) {
  return (
    <div className={cn('card p-4', bgColor, borderColor)}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-vfo-gray uppercase tracking-wider">{title}</p>
          <p className="text-3xl font-bold font-mono text-vfo-white mt-1">{value}</p>
          <p className="text-xs text-vfo-gray mt-1">{subtitle}</p>
        </div>
        <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center', color, bgColor.replace('bg-', 'bg-').replace('/10', '/20'))}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
    </div>
  )
}

function EquityChart({ data }: { data: { time: number; value: number }[] }) {
  const svgWidth = '100%'
  const svgHeight = 300
  const padding = 40
  const width = 800
  const height = 260

  const values = data.map(d => d.value)
  const minVal = Math.min(...values)
  const maxVal = Math.max(...values)
  const range = maxVal - minVal || 1

  const points = data.map((d, i) => {
    const x = padding + (i / (data.length - 1)) * (width - 2 * padding)
    const y = padding + height - ((d.value - minVal) / range) * height
    return `${x},${y}`
  }).join(' ')

  const areaPoints = [
    `${padding},${padding + height}`,
    ...points.split(' '),
    `${width - padding},${padding + height}`,
  ].join(' ')

  const currentValue = values[values.length - 1]
  const startValue = values[0]
  const isPositive = currentValue >= startValue
  const strokeColor = isPositive ? '#2ED573' : '#FF4757'
  const fillColor = isPositive ? 'rgba(46, 213, 115, 0.1)' : 'rgba(255, 71, 87, 0.1)'

  return (
    <svg viewBox={`0 0 ${width} ${svgHeight}`} className="w-full h-full" preserveAspectRatio="none">
      <defs>
        <linearGradient id="equityGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={isPositive ? '#2ED573' : '#FF4757'} stopOpacity="0.3" />
          <stop offset="100%" stopColor={isPositive ? '#2ED573' : '#FF4757'} stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Grid */}
      <g stroke="#1A2A3A" strokeWidth="0.5">
        {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => (
          <line
            key={i}
            x1={padding}
            y1={padding + height * ratio}
            x2={width - padding}
            y2={padding + height * ratio}
          />
        ))}
        {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => (
          <line
            key={`v-${i}`}
            x1={padding + (width - 2 * padding) * ratio}
            y1={padding}
            x2={padding + (width - 2 * padding) * ratio}
            y2={padding + height}
          />
        ))}
      </g>

      {/* Y-axis labels */}
      <g fontSize="10" fill="#8892B0" fontFamily="monospace" textAnchor="end">
        {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => (
          <text key={i} x={padding - 8} y={padding + height * (1 - ratio) + 4}>
            {formatCurrency(startValue + (maxVal - startValue) * (1 - ratio), 'USD', 0)}
          </text>
        ))}
      </g>

      {/* Area */}
      <path
        d={`M ${areaPoints} Z`}
        fill="url(#equityGradient)"
      />

      {/* Line */}
      <path
        d={`M ${points}`}
        stroke={strokeColor}
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Current value indicator */}
      <circle
        cx={width - padding}
        cy={padding + height - ((currentValue - minVal) / range) * height}
        r={6}
        fill={strokeColor}
        stroke="#0A0E17"
        strokeWidth="2"
      />

      {/* Current value label */}
      <text
        x={width - padding + 15}
        y={padding + height - ((currentValue - minVal) / range) * height + 4}
        fill="#E6F1FF"
        fontSize="12"
        fontFamily="monospace"
        fontWeight="bold"
      >
        {formatCurrency(currentValue)}
      </text>
    </svg>
  )
}

function DrawdownChart({ data }: { data: { time: number; value: number }[] }) {
  const width = 800
  const height = 160
  const padding = 40

  const values = data.map(d => d.value)
  const minVal = Math.min(...values)
  const maxVal = 0
  const range = maxVal - minVal || 1

  const points = data.map((d, i) => {
    const x = padding + (i / (data.length - 1)) * (width - 2 * padding)
    const y = padding + height - ((d.value - minVal) / range) * height
    return `${x},${y}`
  }).join(' ')

  const areaPoints = [
    `${padding},${padding + height}`,
    ...points.split(' '),
    `${width - padding},${padding + height}`,
  ].join(' ')

  return (
    <svg viewBox={`0 0 ${width} ${height + padding}`} className="w-full h-full" preserveAspectRatio="none">
      <defs>
        <linearGradient id="drawdownGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FF4757" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#FF4757" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Zero line */}
      <line
        x1={padding}
        y1={padding + height * (maxVal - minVal) / range}
        x2={width - padding}
        y2={padding + height * (maxVal - minVal) / range}
        stroke="#FF4757"
        strokeWidth="1"
        strokeDasharray="4,4"
      />

      {/* Area */}
      <path
        d={`M ${areaPoints} Z`}
        fill="url(#drawdownGradient)"
      />

      {/* Line */}
      <path
        d={`M ${points}`}
        stroke="#FF4757"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Max drawdown label */}
      <text
        x={width / 2}
        y={padding + 15}
        fill="#FF4757"
        fontSize="11"
        fontFamily="monospace"
        textAnchor="middle"
      >
        Max Drawdown: {Math.abs(minVal).toFixed(2)}%
      </text>
    </svg>
  )
}

function PairPerformanceChart({ pairs }: { pairs: any[] }) {
  const sortedPairs = [...pairs].sort((a, b) => Math.abs(b.changePercent) - Math.abs(a.changePercent))

  return (
    <div className="space-y-3">
      {sortedPairs.slice(0, 8).map(pair => (
        <div key={pair.symbol} className="flex items-center justify-between p-3 bg-vfo-dark-navy/50 rounded-lg">
          <div className="flex items-center gap-3">
            <span className="text-xs font-medium text-vfo-gray font-mono w-20">{pair.symbol}</span>
            <div className="w-32 h-4 bg-vfo-navy rounded overflow-hidden">
              <div
                className="h-full rounded"
                style={{
                  width: `${Math.min(Math.abs(pair.changePercent) * 10, 100)}%`,
                  backgroundColor: pair.changePercent >= 0 ? '#2ED573' : '#FF4757',
                }}
              />
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm font-mono font-semibold text-vfo-white">{pair.bid.toFixed(pair.symbol.includes('JPY') || pair.symbol.includes('XAU') ? 2 : 5)}</p>
            <p className={cn('text-xs font-mono', pair.changePercent >= 0 ? 'text-vfo-green' : 'text-vfo-red')}>
              {pair.changePercent >= 0 ? '+' : ''}{pair.changePercent.toFixed(2)}%
            </p>
          </div>
        </div>
      ))}
    </div>
  )
}

function StrategyWinRateChart({ strategies }: { strategies: any[] }) {
  if (strategies.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-vfo-gray">
        No strategies available
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {strategies.map(strat => (
        <div key={strat.id} className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-vfo-white">{strat.name}</span>
            <span className="text-sm font-mono text-vfo-cyan">{strat.performance.winRate.toFixed(1)}%</span>
          </div>
          <div className="h-2 bg-vfo-navy rounded-full overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-vfo-cyan to-vfo-green"
              style={{ width: `${strat.performance.winRate}%` }}
            />
          </div>
          <div className="flex justify-between text-xs text-vfo-gray">
            <span>PF: {strat.performance.profitFactor.toFixed(2)}</span>
            <span>Trades: {strat.performance.totalTrades}</span>
            <span>DD: {strat.performance.maxDrawdown.toFixed(1)}%</span>
          </div>
        </div>
      ))}
    </div>
  )
}

function QuickStatsWidget({ metrics, positions, employees }: { metrics: any; positions: any[]; employees: any[] }) {
  const winningPositions = positions.filter(p => p.unrealizedPL > 0).length
  const losingPositions = positions.filter(p => p.unrealizedPL < 0).length
  const workingCount = employees.filter(e => e.status === 'WORKING' || e.status === 'ANALYZING').length

  const stats = [
    { label: 'Winning Positions', value: winningPositions, icon: CheckCircle, color: 'text-vfo-green' },
    { label: 'Losing Positions', value: losingPositions, icon: AlertTriangle, color: 'text-vfo-red' },
    { label: 'Analyzing', value: workingCount, icon: Activity, color: 'text-vfo-cyan' },
    { label: 'Max Drawdown', value: `${metrics?.maxDrawdown?.toFixed(2) || '0.00'}%`, icon: TrendingDown, color: 'text-vfo-red' },
  ]

  return (
    <div className="card p-4">
      <h3 className="font-semibold text-vfo-white mb-4">Quick Stats</h3>
      <div className="grid grid-cols-2 gap-4">
        {stats.map((stat, i) => (
          <div key={i} className="flex items-center gap-3 p-3 bg-vfo-dark-navy/50 rounded-lg">
            <stat.icon className={cn('w-5 h-5', stat.color)} />
            <div>
              <p className="text-xs text-vfo-gray">{stat.label}</p>
              <p className="text-xl font-bold font-mono text-vfo-white">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function generateEquityData() {
  const data = []
  let value = 100000
  for (let i = 0; i < 100; i++) {
    const change = (Math.random() - 0.48) * 200
    value += change
    data.push({ time: Date.now() - (100 - i) * 86400000, value })
  }
  return data
}

function generateDrawdownData() {
  const data = []
  let peak = 100000
  let value = 100000
  for (let i = 0; i < 100; i++) {
    const change = (Math.random() - 0.5) * 300
    value += change
    if (value > peak) peak = value
    const drawdown = ((value - peak) / peak) * 100
    data.push({ time: Date.now() - (100 - i) * 86400000, value: drawdown })
  }
  return data
}

import { cn } from '@utils'