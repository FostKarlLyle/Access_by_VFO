import { Router } from 'express'
import { z } from 'zod'
import { models } from '../database/connection'
import { authenticate, AuthRequest, authorize } from '../middleware/auth'
import { validateQuery, asyncHandler, AppError } from '../middleware/errorHandler'

const router = Router()

const getSummarySchema = z.object({
  query: z.object({
    from: z.string().datetime().optional(),
    to: z.string().datetime().optional(),
  }),
  params: z.object({
    accountId: z.string().uuid(),
  }),
})

const getPerformanceSchema = z.object({
  query: z.object({
    from: z.string().datetime().optional(),
    to: z.string().datetime().optional(),
  }),
  params: z.object({
    accountId: z.string().uuid(),
  }),
})

router.use(authenticate)

// GET /portfolio/:accountId/summary
router.get('/:accountId/summary', validateQuery(getSummarySchema), asyncHandler(async (req: AuthRequest, res) => {
  const account = await models.TradingAccount.findOne({
    where: { id: req.params.accountId, userId: req.user!.id },
  })
  if (!account) {
    throw new AppError('Account not found', 'ACCOUNT_NOT_FOUND', 404)
  }
  
  const positions = await models.Position.findAll({ where: { accountId: account.id } })
  const trades = await models.TradeHistory.findAll({ where: { accountId: account.id } })
  
  const floatingPL = positions.reduce((sum, p) => sum + Number(p.unrealizedPL), 0)
  const realizedPL = trades.reduce((sum, t) => sum + Number(t.profit), 0)
  const totalCommission = trades.reduce((sum, t) => sum + Number(t.commission), 0)
  const totalSwap = trades.reduce((sum, t) => sum + Number(t.swap), 0)
  
  const wins = trades.filter(t => t.profit > 0)
  const losses = trades.filter(t => t.profit < 0)
  const winRate = trades.length > 0 ? (wins.length / trades.length) * 100 : 0
  const grossProfit = wins.reduce((sum, t) => sum + Number(t.profit), 0)
  const grossLoss = Math.abs(losses.reduce((sum, t) => sum + Number(t.profit), 0))
  const profitFactor = grossLoss > 0 ? grossProfit / grossLoss : 0
  
  const avgWin = wins.length > 0 ? grossProfit / wins.length : 0
  const avgLoss = losses.length > 0 ? grossLoss / losses.length : 0
  const expectancy = (winRate / 100) * avgWin - (1 - winRate / 100) * avgLoss
  
  res.json({
    success: true,
    data: {
      accountId: account.id,
      balance: account.balance,
      equity: account.equity,
      margin: account.margin,
      freeMargin: account.freeMargin,
      marginLevel: account.marginLevel,
      floatingPL,
      realizedPL,
      totalPL: floatingPL + realizedPL,
      totalCommission,
      totalSwap,
      openPositions: positions.length,
      closedTrades: trades.length,
      winRate,
      profitFactor,
      expectancy,
      grossProfit,
      grossLoss,
      avgWin,
      avgLoss,
    },
  })
}))

// GET /portfolio/:accountId/performance
router.get('/:accountId/performance', validateQuery(getPerformanceSchema), asyncHandler(async (req: AuthRequest, res) => {
  const account = await models.TradingAccount.findOne({
    where: { id: req.params.accountId, userId: req.user!.id },
  })
  if (!account) {
    throw new AppError('Account not found', 'ACCOUNT_NOT_FOUND', 404)
  }
  
  const { from, to } = req.query as any
  const where: any = { accountId: account.id }
  if (from) where.closeTime = { ...where.closeTime, [models.Sequelize.Op.gte]: new Date(from) }
  if (to) where.closeTime = { ...where.closeTime, [models.Sequelize.Op.lte]: new Date(to) }
  
  const trades = await models.TradeHistory.findAll({ where, order: [['closeTime', 'ASC']] })
  
  // Calculate equity curve
  let equity = Number(account.balance)
  const equityCurve = trades.map(t => {
    equity += Number(t.profit)
    return { time: t.closeTime, equity }
  })
  
  // Monthly performance
  const monthlyData = new Map<string, { profit: number; trades: number; wins: number }>()
  trades.forEach(t => {
    const month = t.closeTime.toISOString().slice(0, 7)
    if (!monthlyData.has(month)) monthlyData.set(month, { profit: 0, trades: 0, wins: 0 })
    const m = monthlyData.get(month)!
    m.profit += Number(t.profit)
    m.trades++
    if (t.profit > 0) m.wins++
  })
  
  const monthly = Array.from(monthlyData.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([month, data]) => ({
      month,
      profit: data.profit,
      trades: data.trades,
      wins: data.wins,
      winRate: data.trades > 0 ? (data.wins / data.trades) * 100 : 0,
    }))
  
  // By pair
  const pairData = new Map<string, { profit: number; trades: number; wins: number }>()
  trades.forEach(t => {
    if (!pairData.has(t.symbol)) pairData.set(t.symbol, { profit: 0, trades: 0, wins: 0 })
    const p = pairData.get(t.symbol)!
    p.profit += Number(t.profit)
    p.trades++
    if (t.profit > 0) p.wins++
  })
  
  const byPair = Array.from(pairData.entries()).map(([symbol, data]) => ({
    symbol,
    profit: data.profit,
    trades: data.trades,
    wins: data.wins,
    winRate: data.trades > 0 ? (data.wins / data.trades) * 100 : 0,
  }))
  
  res.json({
    success: true,
    data: {
      equityCurve,
      monthly,
      byPair,
    },
  })
}))

// GET /portfolio/:accountId/by-pair
router.get('/:accountId/by-pair', asyncHandler(async (req: AuthRequest, res) => {
  const account = await models.TradingAccount.findOne({
    where: { id: req.params.accountId, userId: req.user!.id },
  })
  if (!account) {
    throw new AppError('Account not found', 'ACCOUNT_NOT_FOUND', 404)
  }
  
  const trades = await models.TradeHistory.findAll({ where: { accountId: account.id } })
  
  const pairData = new Map<string, { profit: number; trades: number; wins: number; volume: number }>()
  trades.forEach(t => {
    if (!pairData.has(t.symbol)) pairData.set(t.symbol, { profit: 0, trades: 0, wins: 0, volume: 0 })
    const p = pairData.get(t.symbol)!
    p.profit += Number(t.profit)
    p.trades++
    p.volume += Number(t.volume)
    if (t.profit > 0) p.wins++
  })
  
  const byPair = Array.from(pairData.entries()).map(([symbol, data]) => ({
    symbol,
    profit: data.profit,
    trades: data.trades,
    volume: data.volume,
    wins: data.wins,
    winRate: data.trades > 0 ? (data.wins / data.trades) * 100 : 0,
    avgProfit: data.trades > 0 ? data.profit / data.trades : 0,
  }))
  
  res.json({ success: true, data: byPair })
}))

// GET /portfolio/:accountId/by-strategy
router.get('/:accountId/by-strategy', asyncHandler(async (req: AuthRequest, res) => {
  const account = await models.TradingAccount.findOne({
    where: { id: req.params.accountId, userId: req.user!.id },
  })
  if (!account) {
    throw new AppError('Account not found', 'ACCOUNT_NOT_FOUND', 404)
  }
  
  const trades = await models.TradeHistory.findAll({ where: { accountId: account.id } })
  
  const strategyData = new Map<string, { profit: number; trades: number; wins: number }>()
  trades.forEach(t => {
    const key = t.strategyId || 'unknown'
    if (!strategyData.has(key)) strategyData.set(key, { profit: 0, trades: 0, wins: 0 })
    const s = strategyData.get(key)!
    s.profit += Number(t.profit)
    s.trades++
    if (t.profit > 0) s.wins++
  })
  
  const byStrategy = Array.from(strategyData.entries()).map(([strategyId, data]) => ({
    strategyId,
    profit: data.profit,
    trades: data.trades,
    wins: data.wins,
    winRate: data.trades > 0 ? (data.wins / data.trades) * 100 : 0,
  }))
  
  res.json({ success: true, data: byStrategy })
}))

// GET /portfolio/:accountId/export
router.get('/:accountId/export', asyncHandler(async (req: AuthRequest, res) => {
  const account = await models.TradingAccount.findOne({
    where: { id: req.params.accountId, userId: req.user!.id },
  })
  if (!account) {
    throw new AppError('Account not found', 'ACCOUNT_NOT_FOUND', 404)
  }
  
  const { format = 'csv' } = req.query
  const trades = await models.TradeHistory.findAll({ 
    where: { accountId: account.id },
    order: [['closeTime', 'DESC']],
  })
  
  if (format === 'csv') {
    const headers = ['Date', 'Symbol', 'Side', 'Volume', 'Entry', 'Exit', 'P/L', 'Commission', 'Swap', 'Strategy', 'Tags']
    const rows = trades.map(t => [
      t.closeTime.toISOString().split('T')[0],
      t.symbol,
      t.side,
      t.volume,
      t.openPrice,
      t.closePrice,
      t.profit,
      t.commission,
      t.swap,
      t.strategyId || '',
      t.tags.join(';'),
    ])
    
    const csv = [headers, ...rows].map(r => r.map(v => `"${v}"`).join(',')).join('\n')
    
    res.setHeader('Content-Type', 'text/csv')
    res.setHeader('Content-Disposition', `attachment; filename="trade_history_${account.id}.csv"`)
    return res.send(csv)
  }
  
  if (format === 'json') {
    return res.json({ success: true, data: trades })
  }
  
  throw new AppError('Unsupported format', 'UNSUPPORTED_FORMAT', 400)
}))

export default router