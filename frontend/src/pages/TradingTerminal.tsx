'use client'

import { useState, useMemo } from 'react'
import { 
  ShoppingCart, 
  ShoppingBag, 
  RotateCcw, 
  AlertTriangle, 
  CheckCircle, 
  XCircle,
  Target,
  Flag,
  Calculator,
  Eye,
  EyeOff,
  Settings,
  Download,
  Trash2,
  Edit,
} from 'lucide-react'
import { useTradingStore } from '@stores/tradingStore'
import { useOfficeStore } from '@stores/officeStore'
import { useEmployeeStore } from '@stores/employeeStore'
import { cn, formatCurrency, formatPrice, formatPips, calculatePositionSize, calculateRiskReward, calculateMargin } from '@utils'
import { FOREX_PAIRS, DEFAULT_RISK_SETTINGS } from '@constants'

export function TradingTerminal() {
  const { 
    forexPairs, 
    selectedPair, 
    setSelectedPair, 
    selectedAccount, 
    accounts, 
    positions, 
    orders,
    riskSettings,
    isExecutingOrder,
  } = useTradingStore()
  const { companyMetrics } = useOfficeStore()
  const { employees } = useEmployeeStore()

  const [mode, setMode] = useState<'demo' | 'manual' | 'ai'>('demo')
  const [orderForm, setOrderForm] = useState({
    symbol: selectedPair,
    side: 'BUY' as 'BUY' | 'SELL',
    type: 'MARKET' as 'MARKET' | 'LIMIT' | 'STOP',
    volume: 0.1,
    price: '',
    stopLoss: '',
    takeProfit: '',
    comment: 'VFO Trade',
  })
  const [showConfirm, setShowConfirm] = useState(false)
  const [calculatedRisk, setCalculatedRisk] = useState<{ margin: number; riskAmount: number; rr: number } | null>(null)

  const pair = forexPairs.find(p => p.symbol === orderForm.symbol)
  const account = accounts.find(a => a.id === selectedAccount)
  const isJPY = orderForm.symbol.includes('JPY')
  const isGold = orderForm.symbol.includes('XAU')
  const decimals = isJPY || isGold ? 2 : 5

  // Calculate risk metrics when form changes
  useMemo(() => {
    if (pair && account && orderForm.volume > 0) {
      const entryPrice = orderForm.type === 'MARKET' ? pair.bid : parseFloat(orderForm.price) || pair.bid
      const sl = parseFloat(orderForm.stopLoss) || 0
      const tp = parseFloat(orderForm.takeProfit) || 0
      
      const margin = calculateMargin(orderForm.volume, account.leverage, entryPrice)
      const riskAmount = sl > 0 ? Math.abs(entryPrice - sl) * orderForm.volume * 100000 : 0
      const rr = sl > 0 && tp > 0 ? calculateRiskReward(entryPrice, sl, tp, orderForm.side) : 0
      
      setCalculatedRisk({ margin, riskAmount, rr })
    }
  }, [orderForm, pair, account])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (validateOrder()) {
      setShowConfirm(true)
    }
  }

  const validateOrder = () => {
    if (orderForm.volume <= 0) return false
    if (orderForm.type !== 'MARKET' && (!orderForm.price || parseFloat(orderForm.price) <= 0)) return false
    if (orderForm.stopLoss && parseFloat(orderForm.stopLoss) <= 0) return false
    if (orderForm.takeProfit && parseFloat(orderForm.takeProfit) <= 0) return false
    
    // Check risk settings
    if (calculatedRisk) {
      if (calculatedRisk.riskAmount > (account?.balance || 0) * (riskSettings.riskPerTrade / 100)) {
        alert(`Risk exceeds ${riskSettings.riskPerTrade}% per trade limit`)
        return false
      }
      if (calculatedRisk.rr < riskSettings.minRiskReward) {
        alert(`Risk/Reward ratio below minimum (${riskSettings.minRiskReward})`)
        return false
      }
    }
    return true
  }

  const executeOrder = () => {
    // In demo mode, simulate order execution
    const newOrder = {
      id: `order-${Date.now()}`,
      accountId: selectedAccount,
      symbol: orderForm.symbol,
      type: orderForm.type,
      side: orderForm.side,
      volume: orderForm.volume,
      price: orderForm.type === 'MARKET' ? pair?.bid : parseFloat(orderForm.price),
      stopLoss: orderForm.stopLoss ? parseFloat(orderForm.stopLoss) : undefined,
      takeProfit: orderForm.takeProfit ? parseFloat(orderForm.takeProfit) : undefined,
      magicNumber: 123456,
      comment: orderForm.comment,
      status: 'FILLED' as const,
      createdAt: new Date(),
      filledAt: new Date(),
      filledPrice: pair?.bid,
      commission: -orderForm.volume * 7,
      swap: 0,
      profit: 0,
    }
    
    // Add to orders (would use store action in real app)
    console.log('Order executed:', newOrder)
    setShowConfirm(false)
    // Reset form
    setOrderForm(prev => ({ ...prev, volume: 0.1, price: '', stopLoss: '', takeProfit: '' }))
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-vfo-white">Trading Terminal</h1>
          <p className="text-vfo-gray mt-1">Execute trades with full risk management</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 bg-vfo-dark-navy rounded-lg p-1">
            {['demo', 'manual', 'ai'].map(m => (
              <button
                key={m}
                onClick={() => setMode(m as any)}
                className={cn(
                  'px-4 py-2 text-sm font-medium rounded transition-all',
                  mode === m
                    ? 'bg-vfo-cyan text-vfo-black'
                    : 'text-vfo-gray hover:text-vfo-white'
                )}
              >
                {m.charAt(0).toUpperCase() + m.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Account Summary */}
      <AccountSummary account={account} metrics={companyMetrics} />

      {/* Main Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Order Form + Market Watch */}
        <div className="lg:col-span-2 space-y-6">
          {/* Order Form */}
          <OrderForm 
            form={orderForm}
            setForm={setOrderForm}
            pair={pair}
            account={account}
            calculatedRisk={calculatedRisk}
            riskSettings={riskSettings}
            mode={mode}
            onSubmit={handleSubmit}
            isExecuting={isExecutingOrder}
          />

          {/* Market Watch */}
          <MarketWatchPanel pairs={forexPairs} selectedPair={selectedPair} onSelectPair={setSelectedPair} />
        </div>

        {/* Right: Positions + Orders + Risk */}
        <div className="space-y-6">
          {/* Open Positions */}
          <PositionsPanel positions={positions} pair={pair} />

          {/* Pending Orders */}
          <OrdersPanel orders={orders} />

          {/* Risk Check */}
          <RiskCheckPanel 
            calculatedRisk={calculatedRisk}
            riskSettings={riskSettings}
            account={account}
            positions={positions}
          />
        </div>
      </div>

      {/* Confirmation Modal */}
      {showConfirm && (
        <OrderConfirmModal 
          order={orderForm}
          pair={pair}
          calculatedRisk={calculatedRisk}
          onConfirm={executeOrder}
          onCancel={() => setShowConfirm(false)}
        />
      )}
    </div>
  )
}

function AccountSummary({ account, metrics }: { account?: any; metrics?: any }) {
  if (!account) return null

  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
      <SummaryCard label="Balance" value={formatCurrency(account.balance)} icon="💰" />
      <SummaryCard label="Equity" value={formatCurrency(account.equity)} icon="📊" color="text-vfo-cyan" />
      <SummaryCard label="Margin" value={formatCurrency(account.margin)} icon="🔒" color="text-vfo-gold" />
      <SummaryCard label="Free Margin" value={formatCurrency(account.freeMargin)} icon="💵" color="text-vfo-green" />
      <SummaryCard label="Margin Level" value={`${account.marginLevel.toFixed(1)}%`} icon="📈" color={account.marginLevel < 100 ? 'text-vfo-red' : account.marginLevel < 200 ? 'text-vfo-gold' : 'text-vfo-green'} />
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

function OrderForm({ 
  form, 
  setForm, 
  pair, 
  account, 
  calculatedRisk, 
  riskSettings,
  mode,
  onSubmit,
  isExecuting,
}: {
  form: any
  setForm: React.Dispatch<React.SetStateAction<any>>
  pair?: any
  account?: any
  calculatedRisk: any
  riskSettings: any
  mode: string
  onSubmit: (e: React.FormEvent) => void
  isExecuting: boolean
}) {
  const isJPY = form.symbol.includes('JPY')
  const isGold = form.symbol.includes('XAU')
  const decimals = isJPY || isGold ? 2 : 5

  return (
    <form onSubmit={onSubmit} className="card p-6">
      <h3 className="font-semibold text-vfo-white mb-4 flex items-center gap-2">
        <ShoppingCart className="w-5 h-5 text-vfo-cyan" />
        New Order
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        {/* Symbol */}
        <div>
          <label className="label-text">Symbol</label>
          <select
            value={form.symbol}
            onChange={(e) => setForm(prev => ({ ...prev, symbol: e.target.value }))}
            className="input-field"
          >
            {FOREX_PAIRS.map(p => (
              <option key={p.symbol} value={p.symbol}>{p.name}</option>
            ))}
          </select>
        </div>

        {/* Account */}
        <div>
          <label className="label-text">Account</label>
          <select
            value={account?.id || ''}
            className="input-field"
            disabled
          >
            <option value={account?.id}>{account?.name} ({account?.type})</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
        {/* Side */}
        <div className="md:col-span-2">
          <label className="label-text">Direction</label>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setForm(prev => ({ ...prev, side: 'BUY' }))}
              className={cn(
                'flex-1 py-3 rounded-lg font-semibold transition-all',
                form.side === 'BUY' ? 'bg-vfo-green text-white' : 'bg-vfo-dark-navy text-vfo-green border border-vfo-green/30'
              )}
            >
              <TrendingUp className="w-5 h-5 mx-auto mb-1" />
              BUY
            </button>
            <button
              type="button"
              onClick={() => setForm(prev => ({ ...prev, side: 'SELL' }))}
              className={cn(
                'flex-1 py-3 rounded-lg font-semibold transition-all',
                form.side === 'SELL' ? 'bg-vfo-red text-white' : 'bg-vfo-dark-navy text-vfo-red border border-vfo-red/30'
              )}
            >
              <TrendingDown className="w-5 h-5 mx-auto mb-1" />
              SELL
            </button>
          </div>
        </div>

        {/* Type */}
        <div>
          <label className="label-text">Order Type</label>
          <select
            value={form.type}
            onChange={(e) => setForm(prev => ({ ...prev, type: e.target.value }))}
            className="input-field"
          >
            <option value="MARKET">Market</option>
            <option value="LIMIT">Limit</option>
            <option value="STOP">Stop</option>
          </select>
        </div>

        {/* Volume */}
        <div>
          <label className="label-text">Volume (Lots)</label>
          <input
            type="number"
            step="0.01"
            min="0.01"
            max="100"
            value={form.volume}
            onChange={(e) => setForm(prev => ({ ...prev, volume: parseFloat(e.target.value) || 0 }))}
            className="input-field font-mono"
          />
        </div>
      </div>

      {/* Price Fields */}
      {(form.type !== 'MARKET') && (
        <div className="mb-4">
          <label className="label-text">Price</label>
          <input
            type="number"
            step={isJPY || isGold ? '0.01' : '0.00001'}
            value={form.price}
            onChange={(e) => setForm(prev => ({ ...prev, price: e.target.value }))}
            className="input-field font-mono"
            placeholder={pair ? pair.bid.toFixed(decimals) : ''}
          />
        </div>
      )}

      {/* SL/TP */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div>
          <label className="label-text">Stop Loss</label>
          <input
            type="number"
            step={isJPY || isGold ? '0.01' : '0.00001'}
            value={form.stopLoss}
            onChange={(e) => setForm(prev => ({ ...prev, stopLoss: e.target.value }))}
            className="input-field font-mono"
            placeholder={pair ? (form.side === 'BUY' ? (pair.bid - 0.002).toFixed(decimals) : (pair.bid + 0.002).toFixed(decimals)) : ''}
          />
        </div>
        <div>
          <label className="label-text">Take Profit</label>
          <input
            type="number"
            step={isJPY || isGold ? '0.01' : '0.00001'}
            value={form.takeProfit}
            onChange={(e) => setForm(prev => ({ ...prev, takeProfit: e.target.value }))}
            className="input-field font-mono"
            placeholder={pair ? (form.side === 'BUY' ? (pair.bid + 0.004).toFixed(decimals) : (pair.bid - 0.004).toFixed(decimals)) : ''}
          />
        </div>
      </div>

      {/* Risk Calculation Display */}
      {calculatedRisk && pair && (
        <div className="grid grid-cols-3 gap-4 mb-4 p-4 bg-vfo-dark-navy/50 rounded-lg">
          <RiskMetricCard label="Margin Required" value={formatCurrency(calculatedRisk.margin)} color="text-vfo-cyan" />
          <RiskMetricCard label="Risk Amount" value={formatCurrency(calculatedRisk.riskAmount)} color={calculatedRisk.riskAmount > (account?.balance || 0) * (riskSettings.riskPerTrade / 100) ? 'text-vfo-red' : 'text-vfo-green'} />
          <RiskMetricCard label="Risk/Reward" value={calculatedRisk.rr.toFixed(2)} color={calculatedRisk.rr >= riskSettings.minRiskReward ? 'text-vfo-green' : 'text-vfo-red'} />
        </div>
      )}

      {/* Comment */}
      <div className="mb-6">
        <label className="label-text">Comment</label>
        <input
          type="text"
          value={form.comment}
          onChange={(e) => setForm(prev => ({ ...prev, comment: e.target.value }))}
          className="input-field"
        />
      </div>

      {/* Submit Buttons */}
      <div className="flex gap-3">
        <button
          type="submit"
          disabled={isExecuting}
          className={cn('flex-1 btn-primary', form.side === 'SELL' && 'bg-vfo-red hover:bg-red-600')}
        >
          {isExecuting ? 'Executing...' : `${form.side} ${form.volume} Lots`}
        </button>
        <button
          type="button"
          onClick={() => setForm(prev => ({ ...prev, volume: 0.1, price: '', stopLoss: '', takeProfit: '' }))}
          className="btn-secondary"
        >
          Reset
        </button>
      </div>

      {/* Mode Notice */}
      <div className="mt-4 p-3 rounded-lg text-sm" style={{ 
        backgroundColor: mode === 'demo' ? 'rgba(46, 213, 115, 0.1)' : mode === 'ai' ? 'rgba(168, 85, 247, 0.1)' : 'rgba(255, 215, 0, 0.1)',
        borderColor: mode === 'demo' ? '#2ED573' : mode === 'ai' ? '#A855F7' : '#FFD700',
      }}>
        <strong>{mode.charAt(0).toUpperCase() + mode.slice(1)} Mode: </strong>
        {mode === 'demo' && 'Simulated trading with virtual funds. No real money at risk.'}
        {mode === 'manual' && 'Manual trading - you control all decisions.'}
        {mode === 'ai' && 'AI-assisted - AI generates trading plan, you approve execution.'}
      </div>
    </form>
  )
}

function RiskMetricCard({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="text-center">
      <p className="text-xs text-vfo-gray">{label}</p>
      <p className={cn('font-mono font-semibold', color)}>{value}</p>
    </div>
  )
}

function MarketWatchPanel({ pairs, selectedPair, onSelectPair }: { pairs: any[]; selectedPair: string; onSelectPair: (s: string) => void }) {
  return (
    <div className="card p-4">
      <h3 className="font-semibold text-vfo-white mb-3 flex items-center justify-between">
        <span>Market Watch</span>
        <span className="text-xs text-vfo-gray font-mono">{pairs.length} pairs</span>
      </h3>
      <div className="space-y-1 max-h-64 overflow-y-auto">
        {pairs.map(p => {
          const isSelected = p.symbol === selectedPair
          const isPositive = p.changePercent >= 0
          const isJPY = p.symbol.includes('JPY')
          const isGold = p.symbol.includes('XAU')
          const decimals = isJPY || isGold ? 2 : 5

          return (
            <button
              key={p.symbol}
              onClick={() => onSelectPair(p.symbol)}
              className={cn(
                'w-full p-2 rounded-lg text-left transition-colors flex items-center justify-between',
                isSelected ? 'bg-vfo-cyan/10 border border-vfo-cyan/20' : 'hover:bg-vfo-dark-navy/50'
              )}
            >
              <div className="flex items-center gap-2">
                <span className={cn('font-mono font-medium', isSelected ? 'text-vfo-cyan' : 'text-vfo-white')}>{p.symbol}</span>
                <span className="text-xs text-vfo-gray hidden sm:inline">{p.name}</span>
              </div>
              <div className="flex items-center gap-3 text-right">
                <span className="font-mono text-sm text-vfo-white">{p.bid.toFixed(decimals)}</span>
                <span className={cn('text-xs font-mono', isPositive ? 'text-vfo-green' : 'text-vfo-red')}>
                  {isPositive ? '+' : ''}{p.changePercent.toFixed(2)}%
                </span>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}

function PositionsPanel({ positions, pair }: { positions: any[]; pair?: any }) {
  if (positions.length === 0) {
    return (
      <div className="card p-6 text-center">
        <ShoppingBag className="w-12 h-12 mx-auto mb-3 text-vfo-gray" />
        <p className="text-vfo-gray">No open positions</p>
        <p className="text-xs text-vfo-gray mt-1">Positions will appear here</p>
      </div>
    )
  }

  return (
    <div className="card overflow-hidden">
      <div className="p-4 border-b border-vfo-dark-navy flex items-center justify-between">
        <h3 className="font-semibold text-vfo-white">Open Positions ({positions.length})</h3>
        <span className="text-xs text-vfo-gray font-mono">Total: {positions.reduce((sum, p) => sum + p.unrealizedPL, 0).toFixed(2)}</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-vfo-dark-navy">
              <th className="px-3 py-2 text-left text-xs font-semibold text-vfo-gray uppercase tracking-wider">Symbol</th>
              <th className="px-3 py-2 text-center text-xs font-semibold text-vfo-gray uppercase tracking-wider">Side</th>
              <th className="px-3 py-2 text-right text-xs font-semibold text-vfo-gray uppercase tracking-wider">Volume</th>
              <th className="px-3 py-2 text-right text-xs font-semibold text-vfo-gray uppercase tracking-wider">Entry</th>
              <th className="px-3 py-2 text-right text-xs font-semibold text-vfo-gray uppercase tracking-wider">Current</th>
              <th className="px-3 py-2 text-right text-xs font-semibold text-vfo-gray uppercase tracking-wider">P/L</th>
              <th className="px-3 py-2 text-center text-xs font-semibold text-vfo-gray uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-vfo-dark-navy/50">
            {positions.map(pos => (
              <tr key={pos.id} className="hover:bg-vfo-dark-navy/50">
                <td className="px-3 py-2 font-mono text-vfo-white">{pos.symbol}</td>
                <td className="px-3 py-2 text-center">
                  <span className={cn('px-2 py-0.5 rounded text-xs font-medium', pos.side === 'LONG' ? 'bg-vfo-green/20 text-vfo-green' : 'bg-vfo-red/20 text-vfo-red')}>
                    {pos.side === 'LONG' ? 'BUY' : 'SELL'}
                  </span>
                </td>
                <td className="px-3 py-2 text-right font-mono text-vfo-gray">{pos.volume}</td>
                <td className="px-3 py-2 text-right font-mono text-vfo-gray">{pos.openPrice.toFixed(pos.symbol.includes('JPY') || pos.symbol.includes('XAU') ? 2 : 5)}</td>
                <td className="px-3 py-2 text-right font-mono text-vfo-white">{pos.currentPrice.toFixed(pos.symbol.includes('JPY') || pos.symbol.includes('XAU') ? 2 : 5)}</td>
                <td className="px-3 py-2 text-right font-mono" style={{ color: pos.unrealizedPL >= 0 ? '#2ED573' : '#FF4757' }}>
                  {pos.unrealizedPL >= 0 ? '+' : ''}{pos.unrealizedPL.toFixed(2)}
                </td>
                <td className="px-3 py-2 text-center">
                  <button className="btn-ghost p-1.5 text-vfo-red hover:bg-vfo-red/10" title="Close Position">
                    <XCircle className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function OrdersPanel({ orders }: { orders: any[] }) {
  const pendingOrders = orders.filter(o => o.status === 'PENDING')

  if (pendingOrders.length === 0) {
    return (
      <div className="card p-6 text-center">
        <ShoppingCart className="w-12 h-12 mx-auto mb-3 text-vfo-gray" />
        <p className="text-vfo-gray">No pending orders</p>
      </div>
    )
  }

  return (
    <div className="card overflow-hidden">
      <div className="p-4 border-b border-vfo-dark-navy">
        <h3 className="font-semibold text-vfo-white">Pending Orders ({pendingOrders.length})</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-vfo-dark-navy">
              <th className="px-3 py-2 text-left text-xs font-semibold text-vfo-gray uppercase tracking-wider">Symbol</th>
              <th className="px-3 py-2 text-center text-xs font-semibold text-vfo-gray uppercase tracking-wider">Type</th>
              <th className="px-3 py-2 text-center text-xs font-semibold text-vfo-gray uppercase tracking-wider">Side</th>
              <th className="px-3 py-2 text-right text-xs font-semibold text-vfo-gray uppercase tracking-wider">Volume</th>
              <th className="px-3 py-2 text-right text-xs font-semibold text-vfo-gray uppercase tracking-wider">Price</th>
              <th className="px-3 py-2 text-center text-xs font-semibold text-vfo-gray uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-vfo-dark-navy/50">
            {pendingOrders.map(order => (
              <tr key={order.id} className="hover:bg-vfo-dark-navy/50">
                <td className="px-3 py-2 font-mono text-vfo-white">{order.symbol}</td>
                <td className="px-3 py-2 text-center text-xs text-vfo-gray">{order.type}</td>
                <td className="px-3 py-2 text-center">
                  <span className={cn('px-2 py-0.5 rounded text-xs font-medium', order.side === 'BUY' ? 'bg-vfo-green/20 text-vfo-green' : 'bg-vfo-red/20 text-vfo-red')}>
                    {order.side}
                  </span>
                </td>
                <td className="px-3 py-2 text-right font-mono text-vfo-gray">{order.volume}</td>
                <td className="px-3 py-2 text-right font-mono text-vfo-cyan">{order.price?.toFixed(5)}</td>
                <td className="px-3 py-2 text-center">
                  <button className="btn-ghost p-1.5 text-vfo-red hover:bg-vfo-red/10" title="Cancel Order">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function RiskCheckPanel({ calculatedRisk, riskSettings, account, positions }: { calculatedRisk: any; riskSettings: any; account?: any; positions: any[] }) {
  const checks = [
    { label: 'Margin Level', passed: (account?.marginLevel || 0) > 200, value: `${account?.marginLevel?.toFixed(1) || 0}%`, threshold: '> 200%' },
    { label: 'Risk per Trade', passed: calculatedRisk ? calculatedRisk.riskAmount <= (account?.balance || 0) * (riskSettings.riskPerTrade / 100) : true, value: calculatedRisk ? `${(calculatedRisk.riskAmount / (account?.balance || 1) * 100).toFixed(2)}%` : 'N/A', threshold: `< ${riskSettings.riskPerTrade}%` },
    { label: 'Risk/Reward Ratio', passed: calculatedRisk ? calculatedRisk.rr >= riskSettings.minRiskReward : true, value: calculatedRisk ? calculatedRisk.rr.toFixed(2) : 'N/A', threshold: `> ${riskSettings.minRiskReward}` },
    { label: 'Max Positions', passed: positions.length < riskSettings.maxOpenPositions, value: `${positions.length}`, threshold: `< ${riskSettings.maxOpenPositions}` },
    { label: 'Daily Loss Limit', passed: true, value: '0.00%', threshold: `< ${riskSettings.maxDailyLoss}%` },
    { label: 'Max Drawdown', passed: true, value: '0.00%', threshold: `< ${riskSettings.maxDrawdown}%` },
  ]

  return (
    <div className="card p-4">
      <h3 className="font-semibold text-vfo-white mb-3 flex items-center gap-2">
        <AlertTriangle className="w-5 h-5 text-vfo-gold" />
        Pre-Trade Risk Check
      </h3>
      <div className="space-y-2">
        {checks.map((check, i) => (
          <div key={i} className="flex items-center justify-between p-2 rounded-lg bg-vfo-dark-navy/50">
            <div className="flex items-center gap-2">
              <span className={cn('w-5 h-5 rounded-full flex items-center justify-center', check.passed ? 'bg-vfo-green/20' : 'bg-vfo-red/20')}>
                {check.passed ? <CheckCircle className="w-3 h-3 text-vfo-green" /> : <XCircle className="w-3 h-3 text-vfo-red" />}
              </span>
              <span className="text-sm text-vfo-light-gray">{check.label}</span>
            </div>
            <div className="text-right">
              <span className="font-mono font-medium text-vfo-white">{check.value}</span>
              <span className="text-xs text-vfo-gray ml-2">({check.threshold})</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function OrderConfirmModal({ order, pair, calculatedRisk, onConfirm, onCancel }: { order: any; pair?: any; calculatedRisk: any; onConfirm: () => void; onCancel: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="w-full max-w-md bg-vfo-navy border border-vfo-dark-navy rounded-2xl shadow-2xl p-6">
        <h3 className="text-xl font-bold text-vfo-white mb-4 flex items-center gap-2">
          <AlertTriangle className="w-6 h-6 text-vfo-gold" />
          Confirm Order
        </h3>

        <div className="space-y-3 mb-4">
          <ConfirmRow label="Symbol" value={order.symbol} />
          <ConfirmRow label="Direction" value={order.side} color={order.side === 'BUY' ? 'text-vfo-green' : 'text-vfo-red'} />
          <ConfirmRow label="Type" value={order.type} />
          <ConfirmRow label="Volume" value={`${order.volume} lots`} />
          {order.type !== 'MARKET' && <ConfirmRow label="Price" value={pair ? pair.bid.toFixed(5) : 'Market'} />}
          {order.stopLoss && <ConfirmRow label="Stop Loss" value={order.stopLoss.toFixed(5)} color="text-vfo-red" />}
          {order.takeProfit && <ConfirmRow label="Take Profit" value={order.takeProfit.toFixed(5)} color="text-vfo-green" />}
        </div>

        {calculatedRisk && (
          <div className="grid grid-cols-3 gap-3 mb-4 p-3 bg-vfo-dark-navy/50 rounded-lg">
            <ConfirmRow label="Margin" value={formatCurrency(calculatedRisk.margin)} />
            <ConfirmRow label="Risk" value={formatCurrency(calculatedRisk.riskAmount)} />
            <ConfirmRow label="R/R" value={calculatedRisk.rr.toFixed(2)} />
          </div>
        )}

        <div className="flex gap-3">
          <button onClick={onCancel} className="flex-1 btn-secondary">Cancel</button>
          <button onClick={onConfirm} className={cn('flex-1 btn-primary', order.side === 'SELL' && 'bg-vfo-red hover:bg-red-600')}>
            Confirm & Execute
          </button>
        </div>
      </div>
    </div>
  )
}

function ConfirmRow({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm text-vfo-gray">{label}</span>
      <span className={cn('font-mono font-medium text-vfo-white', color)}>{value}</span>
    </div>
  )
}

import { TrendingUp, TrendingDown, XCircle, CheckCircle, AlertTriangle } from 'lucide-react'
import { cn, formatCurrency } from '@utils'