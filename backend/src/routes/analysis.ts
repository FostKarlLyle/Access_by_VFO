import { Router } from 'express'
import { z } from 'zod'
import { models } from '../database/connection'
import { authenticate, AuthRequest, authorize } from '../middleware/auth'
import { validateBody, validateQuery, asyncHandler, AppError } from '../middleware/errorHandler'

const router = Router()

const createReportSchema = z.object({
  body: z.object({
    pair: z.string(),
    timeframe: z.enum(['M1', 'M5', 'M15', 'M30', 'H1', 'H4', 'D1', 'W1']),
    currentPrice: z.number(),
    trend: z.enum(['BULLISH', 'BEARISH', 'NEUTRAL', 'RANGING']),
    marketStructure: z.enum(['TRENDING_UP', 'TRENDING_DOWN', 'RANGING', 'BREAKOUT', 'REVERSAL', 'CONSOLIDATION']),
    entryZoneMin: z.number(),
    entryZoneMax: z.number(),
    entryZoneOptimal: z.number(),
    stopLoss: z.number(),
    takeProfit: z.number(),
    riskRewardRatio: z.number(),
    explanation: z.string(),
    confidenceScore: z.number().min(0).max(100),
    invalidatingConditions: z.array(z.string()).default([]),
    type: z.enum(['TECHNICAL', 'FUNDAMENTAL', 'COMBINED', 'AI_GENERATED']),
  }),
})

const listReportsSchema = z.object({
  query: z.object({
    page: z.coerce.number().positive().default(1),
    limit: z.coerce.number().positive().max(100).default(20),
    pair: z.string().optional(),
    timeframe: z.string().optional(),
    type: z.string().optional(),
    createdBy: z.string().uuid().optional(),
  }),
})

const getCalendarSchema = z.object({
  query: z.object({
    from: z.string().datetime().optional(),
    to: z.string().datetime().optional(),
    impact: z.enum(['LOW', 'MEDIUM', 'HIGH']).optional(),
    currency: z.string().optional(),
  }),
})

const getNewsSchema = z.object({
  query: z.object({
    page: z.coerce.number().positive().default(1),
    limit: z.coerce.number().positive().max(100).default(50),
    currencies: z.string().optional(),
    impact: z.enum(['LOW', 'MEDIUM', 'HIGH']).optional(),
  }),
})

router.use(authenticate)

// GET /analysis/reports
router.get('/reports', validateQuery(listReportsSchema), asyncHandler(async (req: AuthRequest, res) => {
  const { page, limit, pair, timeframe, type, createdBy } = req.query as any
  const offset = (page - 1) * limit
  
  const where: any = {}
  if (pair) where.pair = pair
  if (timeframe) where.timeframe = timeframe
  if (type) where.type = type
  if (createdBy) where.createdBy = createdBy
  
  const { count, rows } = await models.AnalysisReport.findAndCountAll({
    where,
    limit,
    offset,
    order: [['createdAt', 'DESC']],
    include: [
      { model: models.Employee, as: 'author', attributes: ['id', 'name', 'role'] },
    ],
  })
  
  res.json({
    success: true,
    data: rows,
    meta: { page, limit, total: count, totalPages: Math.ceil(count / limit) },
  })
}))

// POST /analysis/reports
router.post('/reports', validateBody(createReportSchema), asyncHandler(async (req: AuthRequest, res) => {
  const employee = await models.Employee.findOne({ where: { userId: req.user!.id } })
  if (!employee) {
    throw new AppError('Employee profile not found', 'EMPLOYEE_NOT_FOUND', 404)
  }
  
  const report = await models.AnalysisReport.create({
    ...req.body,
    createdBy: employee.id,
  })
  
  res.status(201).json({ success: true, data: report })
}))

// GET /analysis/reports/:id
router.get('/reports/:id', asyncHandler(async (req: AuthRequest, res) => {
  const report = await models.AnalysisReport.findByPk(req.params.id, {
    include: [
      { model: models.Employee, as: 'author', attributes: ['id', 'name', 'role'] },
    ],
  })
  
  if (!report) {
    throw new AppError('Report not found', 'REPORT_NOT_FOUND', 404)
  }
  
  res.json({ success: true, data: report })
}))

// GET /analysis/technical
router.get('/technical', asyncHandler(async (req: AuthRequest, res) => {
  // In a real implementation, this would calculate technical indicators
  // For now, return mock data
  const { symbol, timeframe, indicators } = req.query
  
  res.json({
    success: true,
    data: {
      symbol,
      timeframe,
      indicators: {
        ma: { period: 20, values: [] },
        ema: { period: 20, values: [] },
        rsi: { period: 14, values: [] },
        macd: { fastPeriod: 12, slowPeriod: 26, signalPeriod: 9, macd: [], signal: [], histogram: [] },
        bollinger: { period: 20, stdDev: 2, upper: [], middle: [], lower: [] },
      },
    },
  })
}))

// GET /analysis/fundamental/:currency
router.get('/fundamental/:currency', asyncHandler(async (req: AuthRequest, res) => {
  const { currency } = req.params
  
  res.json({
    success: true,
    data: {
      currency: currency.toUpperCase(),
      interestRate: 5.50,
      inflation: 3.2,
      gdp: 2.1,
      unemployment: 3.8,
      centralBank: 'Federal Reserve',
      lastUpdate: new Date().toISOString(),
    },
  })
}))

// GET /analysis/calendar
router.get('/calendar', validateQuery(getCalendarSchema), asyncHandler(async (req: AuthRequest, res) => {
  const { from, to, impact, currency } = req.query as any
  
  // Demo economic calendar data
  const events = [
    { id: '1', time: '00:30', currency: 'AUD', event: 'Retail Sales MoM', impact: 'HIGH', actual: '0.5%', forecast: '0.3%', previous: '0.2%' },
    { id: '2', time: '01:45', currency: 'CNY', event: 'Caixin Manufacturing PMI', impact: 'HIGH', actual: '51.2', forecast: '50.8', previous: '50.5' },
    { id: '3', time: '07:00', currency: 'EUR', event: 'German Retail Sales', impact: 'MEDIUM', actual: '-1.2%', forecast: '0.1%', previous: '0.4%' },
    { id: '4', time: '08:00', currency: 'EUR', event: 'ECB Interest Rate Decision', impact: 'HIGH', actual: '4.00%', forecast: '4.00%', previous: '4.00%' },
    { id: '5', time: '08:30', currency: 'GBP', event: 'Manufacturing PMI', impact: 'HIGH', actual: '48.5', forecast: '49.0', previous: '49.2' },
    { id: '6', time: '09:00', currency: 'EUR', event: 'CPI Flash Estimate YoY', impact: 'HIGH', actual: '2.8%', forecast: '2.7%', previous: '2.6%' },
    { id: '7', time: '12:30', currency: 'USD', event: 'Non-Farm Payrolls', impact: 'HIGH', actual: '187K', forecast: '170K', previous: '187K' },
    { id: '8', time: '12:30', currency: 'USD', event: 'Unemployment Rate', impact: 'HIGH', actual: '3.8%', forecast: '3.8%', previous: '3.7%' },
    { id: '9', time: '14:00', currency: 'USD', event: 'ISM Services PMI', impact: 'HIGH', actual: '52.5', forecast: '51.8', previous: '51.2' },
  ]
  
  let filtered = events
  if (impact) filtered = filtered.filter(e => e.impact === impact)
  if (currency) filtered = filtered.filter(e => e.currency === currency.toUpperCase())
  
  res.json({ success: true, data: filtered })
}))

// GET /analysis/news
router.get('/news', validateQuery(getNewsSchema), asyncHandler(async (req: AuthRequest, res) => {
  const { page, limit, currencies, impact } = req.query as any
  const offset = (page - 1) * limit
  
  // Demo news data
  const news = [
    { id: '1', title: "Fed's Powell: Inflation Progress Continues But Policy Restrictive", source: 'Reuters', url: '#', publishedAt: new Date(Date.now() - 2 * 3600000), currencies: ['USD'], impact: 'HIGH', sentiment: 'NEUTRAL', summary: 'Federal Reserve Chair Jerome Powell stated that inflation progress continues but monetary policy remains restrictive.' },
    { id: '2', title: "ECB's Lagarde: Rate Cuts Dependent on Data, Not Calendar", source: 'Bloomberg', url: '#', publishedAt: new Date(Date.now() - 3 * 3600000), currencies: ['EUR'], impact: 'HIGH', sentiment: 'NEGATIVE', summary: 'ECB President Christine Lagarde emphasized that rate cuts will be data-dependent rather than following a preset calendar.' },
    { id: '3', title: "BOJ's Ueda: Wage Growth Key to Sustained Inflation", source: 'Nikkei', url: '#', publishedAt: new Date(Date.now() - 4 * 3600000), currencies: ['JPY'], impact: 'MEDIUM', sentiment: 'POSITIVE', summary: 'Bank of Japan Governor Kazuo Ueda highlighted wage growth as crucial for sustained inflation.' },
    { id: '4', title: 'UK Economy Shows Signs of Stagnation as PMI Contracts', source: 'Financial Times', url: '#', publishedAt: new Date(Date.now() - 5 * 3600000), currencies: ['GBP'], impact: 'MEDIUM', sentiment: 'NEGATIVE', summary: 'UK manufacturing PMI fell below 50, indicating economic contraction.' },
    { id: '5', title: 'China Caixin PMI Beats Estimates, Signaling Recovery', source: 'Caixin', url: '#', publishedAt: new Date(Date.now() - 6 * 3600000), currencies: ['AUD', 'NZD'], impact: 'MEDIUM', sentiment: 'POSITIVE', summary: 'China\'s Caixin manufacturing PMI came in above expectations, signaling economic recovery.' },
  ]
  
  let filtered = news
  if (currencies) {
    const currList = currencies.split(',').map((c: string) => c.toUpperCase())
    filtered = filtered.filter(n => n.currencies.some(c => currList.includes(c)))
  }
  if (impact) filtered = filtered.filter(n => n.impact === impact)
  
  const paginated = filtered.slice(offset, offset + limit)
  
  res.json({
    success: true,
    data: paginated,
    meta: { page, limit, total: filtered.length, totalPages: Math.ceil(filtered.length / limit) },
  })
}))

export default router