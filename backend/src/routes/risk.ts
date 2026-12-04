import { Router } from 'express'
import { z } from 'zod'
import { models } from '../database/connection'
import { authenticate, AuthRequest, authorize } from '../middleware/auth'
import { validateBody, validateQuery, asyncHandler, AppError } from '../middleware/errorHandler'

const router = Router()

const updateRiskSettingsSchema = z.object({
  body: z.object({
    riskPerTrade: z.number().positive().max(10).optional(),
    maxDailyLoss: z.number().positive().max(50).optional(),
    maxDrawdown: z.number().positive().max(100).optional(),
    maxOpenPositions: z.number().int().positive().max(50).optional(),
    maxLeverage: z.number().int().positive().max(1000).optional(),
    defaultStopLoss: z.number().int().positive().max(1000).optional(),
    defaultTakeProfit: z.number().int().positive().max(2000).optional(),
    minRiskReward: z.number().positive().max(10).optional(),
    allowedPairs: z.array(z.string()).optional(),
    blockedPairs: z.array(z.string()).optional(),
    tradingHours: z.object({
      enabled: z.boolean(),
      start: z.string(),
      end: z.string(),
      timezone: z.string(),
      excludeWeekends: z.boolean(),
    }).optional(),
  }),
  params: z.object({
    userId: z.string().uuid().optional(),
  }),
})

const validateOrderSchema = z.object({
  body: z.object({
    symbol: z.string(),
    type: z.enum(['MARKET', 'LIMIT', 'STOP', 'STOP_LIMIT']),
    side: z.enum(['BUY', 'SELL']),
    volume: z.number().positive(),
    price: z.number().optional(),
    stopLoss: z.number().optional(),
    takeProfit: z.number().optional(),
  }),
})

const positionSizeSchema = z.object({
  query: z.object({
    accountId: z.string().uuid(),
    symbol: z.string(),
    riskPercent: z.number().positive().max(100),
    stopLoss: z.number(),
  }),
})

router.use(authenticate)

// GET /risk/settings
router.get('/settings', asyncHandler(async (req: AuthRequest, res) => {
  const userId = req.user!.role === 'OWNER' || req.user!.role === 'ADMIN' ? req.query.userId as string || req.user!.id : req.user!.id
  
  let settings = await models.RiskSettings.findOne({ where: { userId } })
  if (!settings) {
    // Create default settings
    settings = await models.RiskSettings.create({ userId })
  }
  
  res.json({ success: true, data: settings })
}))

// PUT /risk/settings
router.put('/settings', validateBody(updateRiskSettingsSchema), asyncHandler(async (req: AuthRequest, res) => {
  const userId = req.user!.role === 'OWNER' || req.user!.role === 'ADMIN' ? req.query.userId as string || req.user!.id : req.user!.id
  
  let settings = await models.RiskSettings.findOne({ where: { userId } })
  if (!settings) {
    settings = await models.RiskSettings.create({ userId, ...req.body })
  } else {
    Object.assign(settings, req.body)
    await settings.save()
  }
  
  res.json({ success: true, data: settings })
}))

// POST /risk/validate
router.post('/validate', validateBody(validateOrderSchema), asyncHandler(async (req: AuthRequest, res) => {
  const userId = req.user!.id
  const settings = await models.RiskSettings.findOne({ where: { userId } })
  
  if (!settings) {
    return res.json({ success: true, data: { valid: true, warnings: [] } })
  }
  
  const { symbol, type, side, volume, price, stopLoss, takeProfit } = req.body
  const warnings: string[] = []
  let valid = true
  
  // Check if pair is allowed
  if (!settings.allowedPairs.includes(symbol) || settings.blockedPairs.includes(symbol)) {
    warnings.push(`Pair ${symbol} is not allowed`)
    valid = false
  }
  
  // Check max positions
  const account = await models.TradingAccount.findOne({ where: { userId, isActive: true } })
  if (account) {
    const positions = await models.Position.count({ where: { accountId: account.id } })
    if (positions >= settings.maxOpenPositions) {
      warnings.push(`Maximum open positions (${settings.maxOpenPositions}) reached`)
      valid = false
    }
  }
  
  // Check risk per trade
  if (stopLoss && price) {
    const entryPrice = type === 'MARKET' ? price : (price || 0)
    const riskPips = Math.abs(entryPrice - stopLoss)
    const riskAmount = riskPips * volume * 100000
    
    if (account) {
      const maxRisk = account.balance * (settings.riskPerTrade / 100)
      if (riskAmount > maxRisk) {
        warnings.push(`Risk amount ${riskAmount.toFixed(2)} exceeds ${settings.riskPerTrade}% per trade limit`)
        valid = false
      }
    }
  }
  
  // Check risk/reward
  if (stopLoss && takeProfit && price) {
    const entryPrice = type === 'MARKET' ? price : (price || 0)
    const risk = Math.abs(entryPrice - stopLoss)
    const reward = Math.abs(takeProfit - entryPrice)
    const rr = risk > 0 ? reward / risk : 0
    
    if (rr < settings.minRiskReward) {
      warnings.push(`Risk/Reward ratio ${rr.toFixed(2)} below minimum ${settings.minRiskReward}`)
      valid = false
    }
  }
  
  // Check trading hours
  if (settings.tradingHours.enabled) {
    const now = new Date()
    const tz = settings.tradingHours.timezone || 'UTC'
    const currentTime = now.toLocaleTimeString('en-US', { timeZone: tz, hour12: false })
    const [hours] = currentTime.split(':').map(Number)
    
    const startHour = parseInt(settings.tradingHours.start.split(':')[0])
    const endHour = parseInt(settings.tradingHours.end.split(':')[0])
    
    if (hours < startHour || hours >= endHour) {
      warnings.push('Outside trading hours')
      valid = false
    }
    
    if (settings.tradingHours.excludeWeekends) {
      const day = now.getDay()
      if (day === 0 || day === 6) {
        warnings.push('Weekend trading not allowed')
        valid = false
      }
    }
  }
  
  res.json({ success: true, data: { valid, warnings, settings: settings.toJSON() } })
}))

// GET /risk/position-size
router.get('/position-size', validateQuery(positionSizeSchema), asyncHandler(async (req: AuthRequest, res) => {
  const { accountId, symbol, riskPercent, stopLoss } = req.query as any
  
  const account = await models.TradingAccount.findOne({ where: { id: accountId, userId: req.user!.id } })
  if (!account) {
    throw new AppError('Account not found', 'ACCOUNT_NOT_FOUND', 404)
  }
  
  // Get current price (mock)
  const currentPrice = 1.0850
  
  const riskAmount = account.balance * (riskPercent / 100)
  const pipRisk = Math.abs(currentPrice - stopLoss)
  const pipValue = symbol.includes('JPY') || symbol.includes('XAU') ? 1000 : 10
  const volume = riskAmount / (pipRisk * pipValue)
  const roundedVolume = Math.max(0.01, Math.floor(volume * 100) / 100)
  
  res.json({
    success: true,
    data: {
      volume: roundedVolume,
      riskAmount,
      pipRisk,
      marginRequired: roundedVolume * 100000 * currentPrice / account.leverage,
    },
  })
}))

// GET /risk/metrics/:accountId
router.get('/metrics/:accountId', asyncHandler(async (req: AuthRequest, res) => {
  const account = await models.TradingAccount.findOne({
    where: { id: req.params.accountId, userId: req.user!.id },
  })
  if (!account) {
    throw new AppError('Account not found', 'ACCOUNT_NOT_FOUND', 404)
  }
  
  const positions = await models.Position.findAll({ where: { accountId: account.id } })
  const settings = await models.RiskSettings.findOne({ where: { userId: req.user!.id } })
  
  const totalRisk = positions.reduce((sum, p) => sum + Math.abs(p.unrealizedPL), 0)
  const totalMargin = positions.reduce((sum, p) => sum + Number(p.margin), 0)
  const marginLevel = totalMargin > 0 ? (account.equity / totalMargin) * 100 : 0
  const positionsWithSL = positions.filter(p => p.stopLoss).length
  
  res.json({
    success: true,
    data: {
      accountId: account.id,
      balance: account.balance,
      equity: account.equity,
      marginLevel,
      totalMargin,
      freeMargin: account.freeMargin,
      openPositions: positions.length,
      positionsWithStopLoss: positionsWithSL,
      totalUnrealizedPL: totalRisk,
      riskSettings: settings,
    },
  })
}))

export default router