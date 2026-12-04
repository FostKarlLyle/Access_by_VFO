import { Router } from 'express'
import { z } from 'zod'
import { models } from '../database/connection'
import { authenticate, AuthRequest, authorize } from '../middleware/auth'
import { validateQuery, asyncHandler, AppError } from '../middleware/errorHandler'

const router = Router()

const getPairsSchema = z.object({
  query: z.object({
    symbols: z.string().optional(),
  }),
})

const getCandlesSchema = z.object({
  query: z.object({
    timeframe: z.enum(['M1', 'M5', 'M15', 'M30', 'H1', 'H4', 'D1', 'W1']).default('H1'),
    count: z.coerce.number().positive().max(5000).default(500),
    from: z.string().datetime().optional(),
    to: z.string().datetime().optional(),
  }),
  params: z.object({
    symbol: z.string(),
  }),
})

// All routes require authentication
router.use(authenticate)

// GET /market/pairs
router.get('/pairs', validateQuery(getPairsSchema), asyncHandler(async (req: AuthRequest, res) => {
  // In a real implementation, this would fetch from market data provider
  // For now, return demo data
  const pairs = [
    { symbol: 'EURUSD', name: 'EUR/USD', bid: 1.0850, ask: 1.0851, spread: 0.0001, change: 0.0012, changePercent: 0.11, high24h: 1.0875, low24h: 1.0820, session: 'LONDON', status: 'OPEN' },
    { symbol: 'GBPUSD', name: 'GBP/USD', bid: 1.2650, ask: 1.2652, spread: 0.0002, change: -0.0023, changePercent: -0.18, high24h: 1.2685, low24h: 1.2620, session: 'LONDON', status: 'OPEN' },
    { symbol: 'USDJPY', name: 'USD/JPY', bid: 149.50, ask: 149.52, spread: 0.02, change: 0.45, changePercent: 0.30, high24h: 149.80, low24h: 149.10, session: 'TOKYO', status: 'OPEN' },
    { symbol: 'AUDUSD', name: 'AUD/USD', bid: 0.6550, ask: 0.6551, spread: 0.0001, change: -0.0015, changePercent: -0.23, high24h: 0.6575, low24h: 0.6530, session: 'SYDNEY', status: 'OPEN' },
    { symbol: 'USDCAD', name: 'USD/CAD', bid: 1.3650, ask: 1.3652, spread: 0.0002, change: 0.0032, changePercent: 0.23, high24h: 1.3680, low24h: 1.3620, session: 'NEW_YORK', status: 'OPEN' },
    { symbol: 'USDCHF', name: 'USD/CHF', bid: 0.8950, ask: 0.8952, spread: 0.0002, change: -0.0012, changePercent: -0.13, high24h: 0.8975, low24h: 0.8925, session: 'LONDON', status: 'OPEN' },
    { symbol: 'NZDUSD', name: 'NZD/USD', bid: 0.6050, ask: 0.6051, spread: 0.0001, change: -0.0008, changePercent: -0.13, high24h: 0.6070, low24h: 0.6030, session: 'SYDNEY', status: 'OPEN' },
    { symbol: 'XAUUSD', name: 'XAU/USD', bid: 2045.00, ask: 2045.30, spread: 0.30, change: 12.50, changePercent: 0.61, high24h: 2050.00, low24h: 2030.00, session: 'NEW_YORK', status: 'OPEN' },
  ]
  
  const { symbols } = req.query as any
  let filtered = pairs
  if (symbols) {
    const symList = symbols.split(',').map((s: string) => s.toUpperCase())
    filtered = pairs.filter(p => symList.includes(p.symbol))
  }
  
  res.json({ success: true, data: filtered })
}))

// GET /market/pairs/:symbol
router.get('/pairs/:symbol', asyncHandler(async (req: AuthRequest, res) => {
  const symbol = req.params.symbol.toUpperCase()
  
  // Demo data
  const pairData: Record<string, any> = {
    'EURUSD': { symbol: 'EURUSD', name: 'EUR/USD', bid: 1.0850, ask: 1.0851, spread: 0.0001, change: 0.0012, changePercent: 0.11, high24h: 1.0875, low24h: 1.0820, session: 'LONDON', status: 'OPEN' },
    'GBPUSD': { symbol: 'GBPUSD', name: 'GBP/USD', bid: 1.2650, ask: 1.2652, spread: 0.0002, change: -0.0023, changePercent: -0.18, high24h: 1.2685, low24h: 1.2620, session: 'LONDON', status: 'OPEN' },
    'USDJPY': { symbol: 'USDJPY', name: 'USD/JPY', bid: 149.50, ask: 149.52, spread: 0.02, change: 0.45, changePercent: 0.30, high24h: 149.80, low24h: 149.10, session: 'TOKYO', status: 'OPEN' },
    'AUDUSD': { symbol: 'AUDUSD', name: 'AUD/USD', bid: 0.6550, ask: 0.6551, spread: 0.0001, change: -0.0015, changePercent: -0.23, high24h: 0.6575, low24h: 0.6530, session: 'SYDNEY', status: 'OPEN' },
    'USDCAD': { symbol: 'USDCAD', name: 'USD/CAD', bid: 1.3650, ask: 1.3652, spread: 0.0002, change: 0.0032, changePercent: 0.23, high24h: 1.3680, low24h: 1.3620, session: 'NEW_YORK', status: 'OPEN' },
    'USDCHF': { symbol: 'USDCHF', name: 'USD/CHF', bid: 0.8950, ask: 0.8952, spread: 0.0002, change: -0.0012, changePercent: -0.13, high24h: 0.8975, low24h: 0.8925, session: 'LONDON', status: 'OPEN' },
    'NZDUSD': { symbol: 'NZDUSD', name: 'NZD/USD', bid: 0.6050, ask: 0.6051, spread: 0.0001, change: -0.0008, changePercent: -0.13, high24h: 0.6070, low24h: 0.6030, session: 'SYDNEY', status: 'OPEN' },
    'XAUUSD': { symbol: 'XAUUSD', name: 'XAU/USD', bid: 2045.00, ask: 2045.30, spread: 0.30, change: 12.50, changePercent: 0.61, high24h: 2050.00, low24h: 2030.00, session: 'NEW_YORK', status: 'OPEN' },
  }
  
  const data = pairData[symbol]
  if (!data) {
    throw new AppError('Pair not found', 'PAIR_NOT_FOUND', 404)
  }
  
  res.json({ success: true, data })
}))

// GET /market/candles/:symbol
router.get('/candles/:symbol', validateQuery(getCandlesSchema), asyncHandler(async (req: AuthRequest, res) => {
  const { symbol } = req.params
  const { timeframe, count, from, to } = req.query as any
  
  // Generate demo candle data
  const candles = []
  const basePrice = 1.0850
  let currentPrice = basePrice
  const now = Date.now()
  const tfMinutes = { M1: 1, M5: 5, M15: 15, M30: 30, H1: 60, H4: 240, D1: 1440, W1: 10080 }[timeframe] || 60
  
  for (let i = count - 1; i >= 0; i--) {
    const time = new Date(now - i * tfMinutes * 60 * 1000)
    const change = (Math.random() - 0.5) * 0.0010
    currentPrice += change
    const open = currentPrice
    const high = currentPrice + Math.random() * 0.0005
    const low = currentPrice - Math.random() * 0.0005
    const close = currentPrice + (Math.random() - 0.5) * 0.0005
    
    candles.push({
      time: time.getTime(),
      open: parseFloat(open.toFixed(5)),
      high: parseFloat(high.toFixed(5)),
      low: parseFloat(low.toFixed(5)),
      close: parseFloat(close.toFixed(5)),
      volume: Math.floor(Math.random() * 1000) + 100,
    })
  }
  
  res.json({ success: true, data: candles })
}))

// GET /market/tick/:symbol
router.get('/tick/:symbol', asyncHandler(async (req: AuthRequest, res) => {
  const symbol = req.params.symbol.toUpperCase()
  
  // Demo tick data
  const basePrices: Record<string, number> = {
    'EURUSD': 1.0850, 'GBPUSD': 1.2650, 'USDJPY': 149.50,
    'AUDUSD': 0.6550, 'USDCAD': 1.3650, 'USDCHF': 0.8950,
    'NZDUSD': 0.6050, 'XAUUSD': 2045.00,
  }
  
  const base = basePrices[symbol] || 1.0
  const change = (Math.random() - 0.5) * 0.0002 * base
  const price = base + change
  const isJPY = symbol.includes('JPY')
  const isGold = symbol.includes('XAU')
  const decimals = isJPY || isGold ? 2 : 5
  const spread = isGold ? 0.30 : (isJPY ? 0.02 : 0.0001)
  
  res.json({
    success: true,
    data: {
      symbol,
      bid: parseFloat(price.toFixed(decimals)),
      ask: parseFloat((price + spread).toFixed(decimals)),
      spread,
      timestamp: new Date().toISOString(),
    }
  })
}))

export default router