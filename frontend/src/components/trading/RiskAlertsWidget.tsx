'use client'

import { 
  AlertTriangle, 
  Shield, 
  TrendingUp, 
  TrendingDown, 
  Target, 
  AlertCircle,
  CheckCircle,
  XCircle,
} from 'lucide-react'
import { cn } from '@utils'
import { formatCurrency, formatPercent } from '@utils'

interface RiskAlertsWidgetProps {
  positions: Array<{
    id: string
    symbol: string
    side: string
    volume: number
    unrealizedPL: number
    margin: number
    stopLoss?: number
    takeProfit?: number
  }>
  riskSettings: {
    maxDailyLoss: number
    maxDrawdown: number
    maxOpenPositions: number
    riskPerTrade: number
    minRiskReward: number
  }
  marginLevel: number
}

export function RiskAlertsWidget({ positions, riskSettings, marginLevel }: RiskAlertsWidgetProps) {
  const alerts = generateAlerts(positions, riskSettings, marginLevel)
  const criticalAlerts = alerts.filter(a => a.severity === 'critical')
  const warningAlerts = alerts.filter(a => a.severity === 'warning')
  const infoAlerts = alerts.filter(a => a.severity === 'info')

  const totalRisk = positions.reduce((sum, p) => sum + Math.abs(p.unrealizedPL), 0)
  const totalMargin = positions.reduce((sum, p) => sum + p.margin, 0)
  const positionsWithSL = positions.filter(p => p.stopLoss).length
  const positionsWithTP = positions.filter(p => p.takeProfit).length

  return (
    <div className="card p-4">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-vfo-red" />
          <h3 className="font-semibold text-vfo-white">Risk Monitor</h3>
        </div>
        <MarginLevelIndicator level={marginLevel} />
      </div>

      {/* Risk Metrics */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <RiskMetric 
          label="Total Risk" 
          value={formatCurrency(totalRisk)} 
          limit={formatCurrency(riskSettings.maxDailyLoss * 1000)} 
          icon={Target} 
          color="text-vfo-red"
        />
        <RiskMetric 
          label="Margin Used" 
          value={formatCurrency(totalMargin)} 
          limit={`${marginLevel.toFixed(0)}%`} 
          icon={TrendingUp} 
          color={marginLevel < 100 ? 'text-vfo-red' : marginLevel < 200 ? 'text-vfo-gold' : 'text-vfo-green'}
        />
        <RiskMetric 
          label="Open Positions" 
          value={positions.length} 
          limit={riskSettings.maxOpenPositions} 
          icon={AlertCircle} 
          color={positions.length >= riskSettings.maxOpenPositions ? 'text-vfo-red' : 'text-vfo-cyan'}
        />
        <RiskMetric 
          label="SL Coverage" 
          value={`${positionsWithSL}/${positions.length}`} 
          limit={`${positionsWithTP}/${positions.length} TP`} 
          icon={CheckCircle} 
          color={positionsWithSL === positions.length ? 'text-vfo-green' : 'text-vfo-gold'}
        />
      </div>

      {/* Alerts */}
      <div className="space-y-2">
        {criticalAlerts.length > 0 && (
          <AlertSection title="Critical" icon={AlertTriangle} color="text-vfo-red" bgColor="bg-vfo-red/10" borderColor="border-vfo-red/20">
            {criticalAlerts.map(alert => <AlertItem key={alert.id} alert={alert} />)}
          </AlertSection>
        )}

        {warningAlerts.length > 0 && (
          <AlertSection title="Warnings" icon={AlertCircle} color="text-vfo-gold" bgColor="bg-vfo-gold/10" borderColor="border-vfo-gold/20">
            {warningAlerts.map(alert => <AlertItem key={alert.id} alert={alert} />)}
          </AlertSection>
        )}

        {infoAlerts.length > 0 && (
          <AlertSection title="Info" icon={Shield} color="text-vfo-cyan" bgColor="bg-vfo-cyan/10" borderColor="border-vfo-cyan/20">
            {infoAlerts.map(alert => <AlertItem key={alert.id} alert={alert} />)}
          </AlertSection>
        )}

        {alerts.length === 0 && (
          <div className="text-center py-6 text-vfo-gray">
            <CheckCircle className="w-12 h-12 mx-auto mb-3 text-vfo-green" />
            <p className="font-medium">No risk alerts</p>
            <p className="text-sm mt-1">All positions within risk parameters</p>
          </div>
        )}
      </div>
    </div>
  )
}

function generateAlerts(positions: any[], riskSettings: any, marginLevel: number) {
  const alerts: Array<{ id: string; severity: 'critical' | 'warning' | 'info'; message: string; action?: string }> = []
  let id = 0

  // Margin level alerts
  if (marginLevel < 50) {
    alerts.push({ id: `margin-${id++}`, severity: 'critical', message: `Margin level critically low: ${marginLevel.toFixed(0)}%`, action: 'Reduce positions immediately' })
  } else if (marginLevel < 100) {
    alerts.push({ id: `margin-${id++}`, severity: 'warning', message: `Margin level below 100%: ${marginLevel.toFixed(0)}%`, action: 'Monitor closely' })
  } else if (marginLevel < 200) {
    alerts.push({ id: `margin-${id++}`, severity: 'info', message: `Margin level moderate: ${marginLevel.toFixed(0)}%`, action: 'Within normal range' })
  }

  // Position count
  if (positions.length >= riskSettings.maxOpenPositions) {
    alerts.push({ id: `pos-${id++}`, severity: 'critical', message: `Maximum open positions reached (${riskSettings.maxOpenPositions})`, action: 'Close positions before opening new ones' })
  } else if (positions.length >= riskSettings.maxOpenPositions * 0.8) {
    alerts.push({ id: `pos-${id++}`, severity: 'warning', message: `Approaching max positions (${positions.length}/${riskSettings.maxOpenPositions})`, action: 'Consider closing some positions' })
  }

  // Stop loss coverage
  const positionsWithoutSL = positions.filter(p => !p.stopLoss).length
  if (positionsWithoutSL > 0) {
    alerts.push({ id: `sl-${id++}`, severity: 'warning', message: `${positionsWithoutSL} position(s) without Stop Loss`, action: 'Add Stop Loss to all positions' })
  }

  // Take profit coverage
  const positionsWithoutTP = positions.filter(p => !p.takeProfit).length
  if (positionsWithoutTP > 0) {
    alerts.push({ id: `tp-${id++}`, severity: 'info', message: `${positionsWithoutTP} position(s) without Take Profit`, action: 'Consider adding Take Profit targets' })
  }

  // Risk per position
  positions.forEach(pos => {
    const riskAmount = pos.stopLoss ? Math.abs(pos.unrealizedPL) : 0
    if (riskAmount > 1000) { // Arbitrary threshold
      alerts.push({ id: `risk-${id++}`, severity: 'info', message: `${pos.symbol} has ${formatCurrency(riskAmount)} at risk`, action: 'Review position size' })
    }
  })

  // Drawdown check
  const totalUnrealized = positions.reduce((sum, p) => sum + p.unrealizedPL, 0)
  if (totalUnrealized < -riskSettings.maxDailyLoss * 100) {
    alerts.push({ id: `dd-${id++}`, severity: 'critical', message: `Daily loss limit approaching: ${formatCurrency(totalUnrealized)}`, action: 'Stop trading for today' })
  }

  return alerts
}

function MarginLevelIndicator({ level }: { level: number }) {
  const getColor = (level: number) => {
    if (level < 50) return 'text-vfo-red'
    if (level < 100) return 'text-vfo-gold'
    if (level < 200) return 'text-vfo-cyan'
    return 'text-vfo-green'
  }

  const getLabel = (level: number) => {
    if (level < 50) return 'CRITICAL'
    if (level < 100) return 'MARGIN CALL'
    if (level < 200) return 'LOW'
    if (level < 500) return 'HEALTHY'
    return 'SAFE'
  }

  const color = getColor(level)
  const label = getLabel(level)

  return (
    <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg" style={{ backgroundColor: color + '20', borderColor: color + '40' }}>
      <span className="text-xs font-mono font-bold" style={{ color }}>{level.toFixed(0)}%</span>
      <span className="text-xs font-medium" style={{ color }}>{label}</span>
    </div>
  )
}

function RiskMetric({ label, value, limit, icon: Icon, color }: { label: string; value: string | number; limit: string | number; icon: React.ComponentType<{ className?: string }>; color: string }) {
  return (
    <div className="p-3 bg-vfo-dark-navy/50 rounded-lg">
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs text-vfo-gray">{label}</span>
        <Icon className={cn('w-4 h-4', color)} />
      </div>
      <div className="flex items-baseline justify-between">
        <span className="text-lg font-bold font-mono text-vfo-white">{value}</span>
        <span className="text-xs text-vfo-gray">/ {limit}</span>
      </div>
    </div>
  )
}

function AlertSection({ title, icon: Icon, color, bgColor, borderColor, children }: { title: string; icon: React.ComponentType<{ className?: string }>; color: string; bgColor: string; borderColor: string; children: React.ReactNode }) {
  return (
    <div className={cn('rounded-lg p-3', bgColor, borderColor)}>
      <div className="flex items-center gap-2 mb-2">
        <Icon className={cn('w-4 h-4', color)} />
        <span className="text-xs font-semibold uppercase tracking-wider" style={{ color }}>{title}</span>
      </div>
      {children}
    </div>
  )
}

function AlertItem({ alert }: { alert: { id: string; severity: string; message: string; action?: string } }) {
  return (
    <div className="flex items-start gap-2 p-2 bg-vfo-black/30 rounded">
      <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0 text-vfo-gray" />
      <div className="flex-1">
        <p className="text-sm text-vfo-white">{alert.message}</p>
        {alert.action && (
          <p className="text-xs text-vfo-cyan mt-1">→ {alert.action}</p>
        )}
      </div>
    </div>
  )
}

import { cn } from '@utils'
import { formatCurrency } from '@utils'