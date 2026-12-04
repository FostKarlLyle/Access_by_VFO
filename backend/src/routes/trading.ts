import { Router } from 'express'
import { z } from 'zod'
import { models } from '../database/connection'
import { authenticate, AuthRequest, authorize } from '../middleware/auth'
import { validateBody, validateQuery, asyncHandler, AppError } from '../middleware/errorHandler'

const router = Router()

const createOrderSchema = z.object({
  body: z.object({
    symbol: z.string(),
    type: z.enum(['MARKET', 'LIMIT', 'STOP', 'STOP_LIMIT']),
    side: z.enum(['BUY', 'SELL']),
    volume: z.number().positive(),
    price: z.number().optional(),
    stopLoss: z.number().optional(),
    takeProfit: z.number().optional(),
    comment: z.string().max(255).optional(),
  }),
  params: z.object({
    accountId: z.string().uuid(),
  }),
})

const modifyOrderSchema = z.object({
  body: z.object({
    price: z.number().optional(),
    stopLoss: z.number().optional(),
    takeProfit: z.number().optional(),
  }),
  params: z.object({
    accountId: z.string().uuid(),
    orderId: z.string().uuid(),
  }),
})

const closePositionSchema = z.object({
  body: z.object({
    volume: z.number().positive().optional(),
  }),
  params: z.object({
    accountId: z.string().uuid(),
    positionId: z.string().uuid(),
  }),
})

const listOrdersSchema = z.object({
  query: z.object({
    page: z.coerce.number().positive().default(1),
    limit: z.coerce.number().positive().max(100).default(50),
    status: z.string().optional(),
    symbol: z.string().optional(),
  }),
  params: z.object({
    accountId: z.string().uuid(),
  }),
})

const listPositionsSchema = z.object({
  query: z.object({
    symbol: z.string().optional(),
  }),
  params: z.object({
    accountId: z.string().uuid(),
  }),
})

const listHistorySchema = z.object({
  query: z.object({
    page: z.coerce.number().positive().default(1),
    limit: z.coerce.number().positive().max(500).default(100),
    symbol: z.string().optional(),
    from: z.string().datetime().optional(),
    to: z.string().datetime().optional(),
  }),
  params: z.object({
    accountId: z.string().uuid(),
  }),
})

router.use(authenticate)

// GET /trading/accounts
router.get('/accounts', asyncHandler(async (req: AuthRequest, res) => {
  const accounts = await models.TradingAccount.findAll({
    where: { userId: req.user!.id, isActive: true },
  })
  res.json({ success: true, data: accounts })
}))

// GET /trading/accounts/:id
router.get('/accounts/:id', asyncHandler(async (req: AuthRequest, res) => {
  const account = await models.TradingAccount.findOne({
    where: { id: req.params.id, userId: req.user!.id },
  })
  if (!account) {
    throw new AppError('Account not found', 'ACCOUNT_NOT_FOUND', 404)
  }
  res.json({ success: true, data: account })
}))

// GET /trading/accounts/:accountId/positions
router.get('/accounts/:accountId/positions', validateQuery(listPositionsSchema), asyncHandler(async (req: AuthRequest, res) => {
  const account = await models.TradingAccount.findOne({
    where: { id: req.params.accountId, userId: req.user!.id },
  })
  if (!account) {
    throw new AppError('Account not found', 'ACCOUNT_NOT_FOUND', 404)
  }
  
  const { symbol } = req.query as any
  const where: any = { accountId: account.id }
  if (symbol) where.symbol = symbol
  
  const positions = await models.Position.findAll({ where })
  res.json({ success: true, data: positions })
}))

// GET /trading/accounts/:accountId/orders
router.get('/accounts/:accountId/orders', validateQuery(listOrdersSchema), asyncHandler(async (req: AuthRequest, res) => {
  const account = await models.TradingAccount.findOne({
    where: { id: req.params.accountId, userId: req.user!.id },
  })
  if (!account) {
    throw new AppError('Account not found', 'ACCOUNT_NOT_FOUND', 404)
  }
  
  const { page, limit, status, symbol } = req.query as any
  const offset = (page - 1) * limit
  const where: any = { accountId: account.id }
  if (status) where.status = status
  if (symbol) where.symbol = symbol
  
  const { count, rows } = await models.Order.findAndCountAll({
    where,
    limit,
    offset,
    order: [['createdAt', 'DESC']],
  })
  
  res.json({
    success: true,
    data: rows,
    meta: { page, limit, total: count, totalPages: Math.ceil(count / limit) },
  })
}))

// POST /trading/accounts/:accountId/orders
router.post('/accounts/:accountId/orders', validateBody(createOrderSchema), asyncHandler(async (req: AuthRequest, res) => {
  const account = await models.TradingAccount.findOne({
    where: { id: req.params.accountId, userId: req.user!.id },
  })
  if (!account) {
    throw new AppError('Account not found', 'ACCOUNT_NOT_FOUND', 404)
  }
  
  const { symbol, type, side, volume, price, stopLoss, takeProfit, comment } = req.body
  
  // Validate order (simplified)
  if (type !== 'MARKET' && !price) {
    throw new AppError('Price required for non-market orders', 'PRICE_REQUIRED', 400)
  }
  
  // Simulate order execution
  const order = await models.Order.create({
    accountId: account.id,
    symbol,
    type,
    side,
    volume,
    price: type === 'MARKET' ? null : price,
    stopLoss,
    takeProfit,
    magicNumber: 123456,
    comment: comment || 'VFO Trade',
    status: 'FILLED',
    filledAt: new Date(),
    filledPrice: type === 'MARKET' ? (side === 'BUY' ? 1.0851 : 1.0850) : price,
    commission: -volume * 7,
    swap: 0,
    profit: 0,
  })
  
  // Create position for market orders
  if (type === 'MARKET') {
    await models.Position.create({
      accountId: account.id,
      symbol,
      side: side === 'BUY' ? 'LONG' : 'SHORT',
      volume,
      openPrice: side === 'BUY' ? 1.0851 : 1.0850,
      currentPrice: side === 'BUY' ? 1.0851 : 1.0850,
      stopLoss,
      takeProfit,
      unrealizedPL: 0,
      realizedPL: 0,
      commission: -volume * 7,
      swap: 0,
      margin: volume * 100000 * (side === 'BUY' ? 1.0851 : 1.0850) / account.leverage,
    })
  }
  
  res.status(201).json({ success: true, data: order })
}))

// PATCH /trading/accounts/:accountId/orders/:orderId
router.patch('/accounts/:accountId/orders/:orderId', validateBody(modifyOrderSchema), asyncHandler(async (req: AuthRequest, res) => {
  const order = await models.Order.findOne({
    where: { id: req.params.orderId, accountId: req.params.accountId },
  })
  if (!order) {
    throw new AppError('Order not found', 'ORDER_NOT_FOUND', 404)
  }
  
  if (order.status !== 'PENDING') {
    throw new AppError('Can only modify pending orders', 'INVALID_ORDER_STATUS', 400)
  }
  
  Object.assign(order, req.body)
  await order.save()
  
  res.json({ success: true, data: order })
}))

// DELETE /trading/accounts/:accountId/orders/:orderId
router.delete('/accounts/:accountId/orders/:orderId', asyncHandler(async (req: AuthRequest, res) => {
  const order = await models.Order.findOne({
    where: { id: req.params.orderId, accountId: req.params.accountId },
  })
  if (!order) {
    throw new AppError('Order not found', 'ORDER_NOT_FOUND', 404)
  }
  
  if (order.status !== 'PENDING') {
    throw new AppError('Can only cancel pending orders', 'INVALID_ORDER_STATUS', 400)
  }
  
  order.status = 'CANCELLED'
  await order.save()
  
  res.json({ success: true, message: 'Order cancelled' })
}))

// POST /trading/accounts/:accountId/positions/:positionId/close
router.post('/accounts/:accountId/positions/:positionId/close', validateBody(closePositionSchema), asyncHandler(async (req: AuthRequest, res) => {
  const position = await models.Position.findOne({
    where: { id: req.params.positionId, accountId: req.params.accountId },
  })
  if (!position) {
    throw new AppError('Position not found', 'POSITION_NOT_FOUND', 404)
  }
  
  const closeVolume = req.body.volume || position.volume
  if (closeVolume > position.volume) {
    throw new AppError('Close volume exceeds position volume', 'INVALID_VOLUME', 400)
  }
  
  // Calculate profit
  const pipDiff = position.side === 'LONG' 
    ? position.currentPrice - position.openPrice
    : position.openPrice - position.currentPrice
  const profit = pipDiff * closeVolume * 100000
  
  // Create trade history
  await models.TradeHistory.create({
    accountId: account.id,
    symbol: position.symbol,
    side: position.side,
    volume: closeVolume,
    openPrice: position.openPrice,
    closePrice: position.currentPrice,
    openTime: position.openedAt,
    closeTime: new Date(),
    profit,
    commission: position.commission * (closeVolume / position.volume),
    swap: position.swap * (closeVolume / position.volume),
  })
  
  // Update position
  if (closeVolume >= position.volume) {
    await position.destroy()
  } else {
    position.volume -= closeVolume
    position.realizedPL += profit
    await position.save()
  }
  
  res.json({ success: true, message: 'Position closed', data: { profit } })
}))

// GET /trading/accounts/:accountId/history
router.get('/accounts/:accountId/history', validateQuery(listHistorySchema), asyncHandler(async (req: AuthRequest, res) => {
  const account = await models.TradingAccount.findOne({
    where: { id: req.params.accountId, userId: req.user!.id },
  })
  if (!account) {
    throw new AppError('Account not found', 'ACCOUNT_NOT_FOUND', 404)
  }
  
  const { page, limit, symbol, from, to } = req.query as any
  const offset = (page - 1) * limit
  const where: any = { accountId: account.id }
  if (symbol) where.symbol = symbol
  if (from) where.closeTime = { ...where.closeTime, [models.Sequelize.Op.gte]: new Date(from) }
  if (to) where.closeTime = { ...where.closeTime, [models.Sequelize.Op.lte]: new Date(to) }
  
  const { count, rows } = await models.TradeHistory.findAndCountAll({
    where,
    limit,
    offset,
    order: [['closeTime', 'DESC']],
  })
  
  res.json({
    success: true,
    data: rows,
    meta: { page, limit, total: count, totalPages: Math.ceil(count / limit) },
  })
}))

export default router