'use client'

import { useState } from 'react'
import { 
  Shield, 
  Target, 
  Calculator, 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle,
  CheckCircle,
  XCircle,
  Settings,
  Save,
  RefreshCw,
  BarChart3,
  PieChart,
  Activity,
  DollarSign,
  Percent,
  Maximize2,
} from 'lucide-react'
import { useTradingStore } from '@stores/tradingStore'
import { useOfficeStore } from '@stores/officeStore'
import { cn, formatCurrency, formatPercent, calculatePositionSize, calculateRiskReward, calculateMargin } from '@utils'
import { DEFAULT_RISK_SETTINGS } from '@constants'

export function RiskManagement() {
  const { riskSettings, setRiskSettings, positions } = useTradingStore()
  const { companyMetrics } = useOfficeStore()
  const [editing, setEditing] = useState(false)
  const [calculator, setCalculator] = useState({
    accountBalance: companyMetrics?.accountBalance || 100000,
    riskPercent: riskSettings.riskPerTrade,
    entryPrice: 1.0850,
    stopLoss: 1.0830,
    symbol: 'EURUSD',
    leverage: 100,
  })
  const [calcResult, setCalcResult] = useState<{ volume: number; riskAmount: number; margin: number; rr: number } | null>(null)

  const handleCalculate = () => {
    const volume = calculatePositionSize(
      calculator.accountBalance,
      calculator.riskPercent,
      calculator.entryPrice,
      calculator.stopLoss,
      calculator.symbol,
      calculator.leverage
    )
    const riskAmount = Math.abs(calculator.entryPrice - calculator.stopLoss) * volume * 100000
    const margin = calculateMargin(volume, calculator.leverage, calculator.entryPrice)
    const rr = calculateRiskReward(calculator.entryPrice, calculator.stopLoss, calculator.entryPrice + Math.abs(calculator.entryPrice - calculator.stopLoss) * 2, 'BUY')
    
    setCalcResult({ volume, riskAmount, margin, rr })
  }

  const riskMetrics = [
    { label: 'Account Risk', value: '0.00%', limit: `${riskSettings.maxDailyLoss}%`, status: 'safe', icon: DollarSign },
    { label: 'Max Drawdown', value: `${companyMetrics?.maxDrawdown?.toFixed(2) || '0.00'}%`, limit: `${riskSettings.maxDrawdown}%`, status: 'safe', icon: TrendingDown },
    { label: 'Open Positions', value: positions.length.toString(), limit: riskSettings.maxOpenPositions.toString(), status: positions.length >= riskSettings.maxOpenPositions ? 'danger' : positions.length >= riskSettings.maxOpenPositions * 0.8 ? 'warning' : 'safe', icon: Activity },
    { label: 'Margin Level', value: `${companyMetrics?.marginLevel?.toFixed(1) || '0'}%`, limit: '> 200%', status: (companyMetrics?.marginLevel || 0) < 100 ? 'danger' : (companyMetrics?.marginLevel || 0) < 200 ? 'warning' : 'safe', icon: Percent },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-vfo-white">Risk Management</h1>
          <p className="text-vfo-gray mt-1">Monitor and control trading risk parameters</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="btn-secondary flex items-center gap-2" onClick={() => setEditing(!editing)}>
            <Settings className="w-4 h-4" />
            {editing ? 'Cancel' : 'Edit Settings'}
          </button>
          <button className="btn-primary flex items-center gap-2" disabled={!editing} onClick={() => { setEditing(false); /* save */ }}>
            <Save className="w-4 h-4" />
            Save Changes
          </button>
        </div>
      </div>

      {/* Risk Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {riskMetrics.map((metric, i) => (
          <RiskMetricCard key={i} {...metric} />
        ))}
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Risk Settings */}
          <div className="card p-6">
            <h3 className="font-semibold text-vfo-white mb-4 flex items-center gap-2">
              <Shield className="w-5 h-5 text-vfo-red" />
              Risk Parameters
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { key: 'riskPerTrade', label: 'Risk per Trade (%)', type: 'number', step: 0.1, min: 0.1, max: 10 },
                { key: 'maxDailyLoss', label: 'Max Daily Loss (%)', type: 'number', step: 0.1, min: 1, max: 20 },
                { key: 'maxDrawdown', label: 'Max Drawdown (%)', type: 'number', step: 0.1, min: 5, max: 50 },
                { key: 'maxOpenPositions', label: 'Max Open Positions', type: 'number', step: 1, min: 1, max: 20 },
                { key: 'maxLeverage', label: 'Max Leverage', type: 'number', step: 1, min: 10, max: 500 },
                { key: 'defaultStopLoss', label: 'Default Stop Loss (pips)', type: 'number', step: 1, min: 5, max: 200 },
                { key: 'defaultTakeProfit', label: 'Default Take Profit (pips)', type: 'number', step: 1, min: 5, max: 500 },
                { key: 'minRiskReward', label: 'Min Risk/Reward', type: 'number', step: 0.1, min: 1, max: 5 },
              ].map(field => (
                <SettingField 
                  key={field.key}
                  label={field.label}
                  value={riskSettings[field.key as keyof typeof riskSettings]}
                  onChange={(v) => setRiskSettings({ [field.key]: v })}
                  disabled={!editing}
                  type={field.type}
                  step={field.step}
                  min={field.min}
                  max={field.max}
                />
              ))}
            </div>
          </div>

          {/* Position Size Calculator */}
          <div className="card p-6">
            <h3 className="font-semibold text-vfo-white mb-4 flex items-center gap-2">
              <Calculator className="w-5 h-5 text-vfo-cyan" />
              Position Size Calculator
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <CalculatorField label="Account Balance" value={calculator.accountBalance} onChange={(v) => setCalculator(prev => ({ ...prev, accountBalance: v }))} type="number" step={100} />
              <CalculatorField label="Risk %" value={calculator.riskPercent} onChange={(v) => setCalculator(prev => ({ ...prev, riskPercent: v }))} type="number" step={0.1} min={0.1} max={10} />
              <CalculatorField label="Entry Price" value={calculator.entryPrice} onChange={(v) => setCalculator(prev => ({ ...prev, entryPrice: v }))} type="number" step={0.00001} />
              <CalculatorField label="Stop Loss" value={calculator.stopLoss} onChange={(v) => setCalculator(prev => ({ ...prev, stopLoss: v }))} type="number" step={0.00001} />
              <CalculatorField label="Symbol" value={calculator.symbol} onChange={(v) => setCalculator(prev => ({ ...prev, symbol: v }))} type="select" options={['EURUSD', 'GBPUSD', 'USDJPY', 'AUDUSD', 'USDCAD', 'USDCHF', 'NZDUSD', 'XAUUSD']} />
              <CalculatorField label="Leverage" value={calculator.leverage} onChange={(v) => setCalculator(prev => ({ ...prev, leverage: v }))} type="number" step={1} min={1} max={500} />
            </div>
            <button onClick={handleCalculate} className="btn-primary w-full md:w-auto mb-4">
              <Calculator className="w-4 h-4 mr-2" />
              Calculate Position Size
            </button>

            {calcResult && (
              <div className="grid grid-cols-4 gap-4 p-4 bg-vfo-dark-navy/50 rounded-lg">
                <CalcResultCard label="Position Size" value={`${calcResult.volume.toFixed(2)} lots`} icon="📦" />
                <CalcResultCard label="Risk Amount" value={formatCurrency(calcResult.riskAmount)} icon="💰" />
                <CalcResultCard label="Margin Required" value={formatCurrency(calcResult.margin)} icon="🔒" />
                <CalcResultCard label="Risk/Reward (1:2)" value={calcResult.rr.toFixed(2)} icon="📊" />
              </div>
            )}
          </div>

          {/* Risk/Reward Calculator */}
          <div className="card p-6">
            <h3 className="font-semibold text-vfo-white mb-4 flex items-center gap-2">
              <Target className="w-5 h-5 text-vfo-gold" />
              Risk/Reward Calculator
            </h3>
            <RiskRewardCalculator />
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Current Exposure */}
          <div className="card p-6">
            <h3 className="font-semibold text-vfo-white mb-4 flex items-center gap-2">
              <Activity className="w-5 h-5 text-vfo-cyan" />
              Current Exposure
            </h3>
            <div className="space-y-3">
              <ExposureRow label="Total Position Value" value={formatCurrency(positions.reduce((sum, p) => sum + p.volume * p.currentPrice * 100000, 0))} />
              <ExposureRow label="Total Margin Used" value={formatCurrency(positions.reduce((sum, p) => sum + p.margin, 0))} />
              <ExposureRow label="Unrealized P/L" value={formatCurrency(positions.reduce((sum, p) => sum + p.unrealizedPL, 0))} color={positions.reduce((sum, p) => sum + p.unrealizedPL, 0) >= 0 ? 'text-vfo-green' : 'text-vfo-red'} />
              <ExposureRow label="Largest Position" value={positions.length > 0 ? `${Math.max(...positions.map(p => p.volume)).toFixed(2)} lots` : '0 lots'} />
              <ExposureRow label="Correlated Exposure" value="Medium" color="text-vfo-gold" />
            </div>
          </div>

          {/* Risk Alerts */}
          <div className="card p-6">
            <h3 className="font-semibold text-vfo-white mb-4 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-vfo-red" />
              Active Alerts
            </h3>
            <div className="space-y-3">
              {generateRiskAlerts(positions, riskSettings, companyMetrics).map((alert, i) => (
                <AlertItem key={i} {...alert} />
              ))}
            </div>
          </div>

          {/* Risk Rules */}
          <div className="card p-6">
            <h3 className="font-semibold text-vfo-white mb-4 flex items-center gap-2">
              <Shield className="w-5 h-5 text-vfo-cyan" />
              Risk Rules
            </h3>
            <div className="space-y-2">
              {[
                'Maximum 2% risk per trade',
                'Maximum 5% daily loss limit',
                'Maximum 10% total drawdown',
                'Maximum 5 concurrent positions',
                'Minimum 1:1.5 risk/reward ratio',
                'Stop Loss mandatory on all trades',
                'No trading during high-impact news (30 min before/after)',
                'Maximum 1:100 leverage',
                'No weekend position holding (unless hedged)',
                'Daily review of all open positions at 00:00 WIB',
              ].map((rule, i) => (
                <RuleItem key={i} rule={rule} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function RiskMetricCard({ label, value, limit, status, icon: Icon }: { label: string; value: string; limit: string; status: 'safe' | 'warning' | 'danger'; icon: React.ComponentType<{ className?: string }> }) {
  const statusColors = {
    safe: { bg: 'bg-vfo-green/10', border: 'border-vfo-green/20', text: 'text-vfo-green', iconBg: 'bg-vfo-green/20' },
    warning: { bg: 'bg-vfo-gold/10', border: 'border-vfo-gold/20', text: 'text-vfo-gold', iconBg: 'bg-vfo-gold/20' },
    danger: { bg: 'bg-vfo-red/10', border: 'border-vfo-red/20', text: 'text-vfo-red', iconBg: 'bg-vfo-red/20' },
  }
  const colors = statusColors[status]

  return (
    <div className={cn('card p-4', colors.bg, colors.border)}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-vfo-gray">{label}</p>
          <p className={cn('text-2xl font-bold font-mono mt-1', colors.text)}>{value}</p>
          <p className="text-xs text-vfo-gray mt-1">Limit: {limit}</p>
        </div>
        <div className={cn('w-10 h-10 rounded-lg flex items-center justify-center', colors.iconBg)}>
          <Icon className={cn('w-5 h-5', colors.text)} />
        </div>
      </div>
    </div>
  )
}

function SettingField({ label, value, onChange, disabled, type, step, min, max, options }: { label: string; value: any; onChange: (v: any) => void; disabled: boolean; type: string; step?: number; min?: number; max?: number; options?: string[] }) {
  return (
    <div>
      <label className="label-text">{label}</label>
      {type === 'select' ? (
        <select value={value} onChange={(e) => onChange(e.target.value)} disabled={disabled} className="input-field">
          {options?.map(opt => <option key={opt} value={opt}>{opt}</option>)}
        </select>
      ) : (
        <input
          type={type === 'number' ? 'number' : 'text'}
          value={value}
          onChange={(e) => onChange(type === 'number' ? parseFloat(e.target.value) : e.target.value)}
          disabled={disabled}
          step={step}
          min={min}
          max={max}
          className="input-field"
        />
      )}
    </div>
  )
}

function CalculatorField({ label, value, onChange, type, step, min, max, options }: { label: string; value: any; onChange: (v: any) => void; type: string; step?: number; min?: number; max?: number; options?: string[] }) {
  return (
    <div>
      <label className="label-text">{label}</label>
      {type === 'select' ? (
        <select value={value} onChange={(e) => onChange(e.target.value)} className="input-field">
          {options?.map(opt => <option key={opt} value={opt}>{opt}</option>)}
        </select>
      ) : (
        <input
          type="number"
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          step={step}
          min={min}
          max={max}
          className="input-field font-mono"
        />
      )}
    </div>
  )
}

function CalcResultCard({ label, value, icon }: { label: string; value: string; icon: string }) {
  return (
    <div className="text-center">
      <div className="text-2xl mb-1">{icon}</div>
      <p className="text-xs text-vfo-gray">{label}</p>
      <p className="font-mono font-semibold text-vfo-cyan">{value}</p>
    </div>
  )
}

function RiskRewardCalculator() {
  const [inputs, setInputs] = useState({
    entry: 1.0850,
    sl: 1.0830,
    tp1: 1.0890,
    tp2: 1.0930,
    tp3: 1.0970,
  })

  const rr1 = calculateRiskReward(inputs.entry, inputs.sl, inputs.tp1, 'BUY')
  const rr2 = calculateRiskReward(inputs.entry, inputs.sl, inputs.tp2, 'BUY')
  const rr3 = calculateRiskReward(inputs.entry, inputs.sl, inputs.tp3, 'BUY')

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <RRCField label="Entry" value={inputs.entry} onChange={(v) => setInputs(prev => ({ ...prev, entry: v }))} />
        <RRCField label="Stop Loss" value={inputs.sl} onChange={(v) => setInputs(prev => ({ ...prev, sl: v }))} />
        <RRCField label="TP 1" value={inputs.tp1} onChange={(v) => setInputs(prev => ({ ...prev, tp1: v }))} />
        <RRCField label="TP 2" value={inputs.tp2} onChange={(v) => setInputs(prev => ({ ...prev, tp2: v }))} />
      </div>
      <div className="grid grid-cols-3 gap-4">
        <RRResultCard label="R:R 1" value={rr1.toFixed(2)} color={rr1 >= 1.5 ? 'text-vfo-green' : 'text-vfo-red'} />
        <RRResultCard label="R:R 2" value={rr2.toFixed(2)} color={rr2 >= 1.5 ? 'text-vfo-green' : 'text-vfo-red'} />
        <RRResultCard label="R:R 3" value={rr3.toFixed(2)} color={rr3 >= 1.5 ? 'text-vfo-green' : 'text-vfo-red'} />
      </div>
    </div>
  )
}

function RRCField({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <div>
      <label className="label-text">{label}</label>
      <input
        type="number"
        step="0.00001"
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="input-field font-mono"
      />
    </div>
  )
}

function RRResultCard({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="p-3 rounded-lg bg-vfo-dark-navy/50 text-center">
      <p className="text-xs text-vfo-gray">{label}</p>
      <p className={cn('font-mono font-bold text-xl', color)}>{value}</p>
    </div>
  )
}

function ExposureRow({ label, value, color = 'text-vfo-white' }: { label: string; value: string; color?: string }) {
  return (
    <div className="flex items-center justify-between p-2 bg-vfo-dark-navy/50 rounded">
      <span className="text-sm text-vfo-gray">{label}</span>
      <span className={cn('font-mono font-medium', color)}>{value}</span>
    </div>
  )
}

function generateRiskAlerts(positions: any[], riskSettings: any, metrics: any) {
  const alerts = []
  
  if (positions.length >= riskSettings.maxOpenPositions) {
    alerts.push({ severity: 'critical', message: 'Maximum open positions reached', action: 'Close positions before opening new ones' })
  } else if (positions.length >= riskSettings.maxOpenPositions * 0.8) {
    alerts.push({ severity: 'warning', message: `Approaching max positions (${positions.length}/${riskSettings.maxOpenPositions})`, action: 'Monitor position count' })
  }

  if (metrics?.marginLevel && metrics.marginLevel < 100) {
    alerts.push({ severity: 'critical', message: `Margin level critically low: ${metrics.marginLevel.toFixed(1)}%`, action: 'Reduce positions immediately' })
  } else if (metrics?.marginLevel && metrics.marginLevel < 200) {
    alerts.push({ severity: 'warning', message: `Margin level below 200%: ${metrics.marginLevel.toFixed(1)}%`, action: 'Monitor margin closely' })
  }

  const positionsWithoutSL = positions.filter(p => !p.stopLoss).length
  if (positionsWithoutSL > 0) {
    alerts.push({ severity: 'warning', message: `${positionsWithoutSL} position(s) without Stop Loss`, action: 'Add Stop Loss to all positions' })
  }

  if (alerts.length === 0) {
    alerts.push({ severity: 'info', message: 'All risk parameters within limits', action: 'No action required' })
  }

  return alerts
}

function AlertItem({ severity, message, action }: { severity: string; message: string; action: string }) {
  const colors = {
    critical: { bg: 'bg-vfo-red/10', border: 'border-vfo-red/20', icon: 'text-vfo-red', iconBg: 'bg-vfo-red/20' },
    warning: { bg: 'bg-vfo-gold/10', border: 'border-vfo-gold/20', icon: 'text-vfo-gold', iconBg: 'bg-vfo-gold/20' },
    info: { bg: 'bg-vfo-cyan/10', border: 'border-vfo-cyan/20', icon: 'text-vfo-cyan', iconBg: 'bg-vfo-cyan/20' },
  }
  const c = colors[severity as keyof typeof colors] || colors.info

  return (
    <div className={cn('p-3 rounded-lg border', c.bg, c.border)}>
      <div className="flex items-start gap-3">
        <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0', c.iconBg)}>
          {severity === 'critical' && <XCircle className={cn('w-4 h-4', c.icon)} />}
          {severity === 'warning' && <AlertTriangle className={cn('w-4 h-4', c.icon)} />}
          {severity === 'info' && <CheckCircle className={cn('w-4 h-4', c.icon)} />}
        </div>
        <div className="flex-1">
          <p className="font-medium text-vfo-white">{message}</p>
          <p className="text-sm text-vfo-cyan mt-1">→ {action}</p>
        </div>
      </div>
    </div>
  )
}

function RuleItem({ rule }: { rule: string }) {
  return (
    <div className="flex items-center gap-3 p-2 bg-vfo-dark-navy/50 rounded">
      <CheckCircle className="w-4 h-4 text-vfo-green flex-shrink-0" />
      <span className="text-sm text-vfo-light-gray">{rule}</span>
    </div>
  )
}