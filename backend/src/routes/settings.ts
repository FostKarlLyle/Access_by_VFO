import { Router } from 'express'
import { z } from 'zod'
import { models } from '../database/connection'
import { authenticate, AuthRequest, authorize } from '../middleware/auth'
import { validateBody, asyncHandler, AppError } from '../middleware/errorHandler'

const router = Router()

const updatePreferencesSchema = z.object({
  body: z.object({
    theme: z.enum(['dark', 'light', 'system']).optional(),
    language: z.string().optional(),
    timezone: z.string().optional(),
    notifications: z.object({
      email: z.boolean().optional(),
      push: z.boolean().optional(),
      inApp: z.boolean().optional(),
      tradeAlerts: z.boolean().optional(),
      newsAlerts: z.boolean().optional(),
      riskAlerts: z.boolean().optional(),
      meetingInvites: z.boolean().optional(),
      taskUpdates: z.boolean().optional(),
      reportReady: z.boolean().optional(),
    }).optional(),
    graphicsQuality: z.enum(['LOW', 'MEDIUM', 'HIGH']).optional(),
    autoRefresh: z.boolean().optional(),
    refreshInterval: z.number().positive().optional(),
  }),
})

router.use(authenticate)

// GET /settings
router.get('/', asyncHandler(async (req: AuthRequest, res) => {
  const user = await models.User.findByPk(req.user!.id, {
    attributes: { exclude: ['passwordHash'] },
  })
  
  if (!user) {
    throw new AppError('User not found', 'USER_NOT_FOUND', 404)
  }
  
  res.json({
    success: true,
    data: {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        avatar: user.avatar,
        preferences: user.preferences,
      },
    },
  })
}))

// PATCH /settings/preferences
router.patch('/preferences', validateBody(updatePreferencesSchema), asyncHandler(async (req: AuthRequest, res) => {
  const user = await models.User.findByPk(req.user!.id)
  if (!user) {
    throw new AppError('User not found', 'USER_NOT_FOUND', 404)
  }
  
  user.preferences = { ...user.preferences, ...req.body }
  await user.save()
  
  res.json({
    success: true,
    data: { preferences: user.preferences },
  })
}))

// GET /settings/api-keys
router.get('/api-keys', authorize('OWNER', 'ADMIN'), asyncHandler(async (req: AuthRequest, res) => {
  // In a real implementation, API keys would be stored encrypted
  // For now, return mock data
  res.json({
    success: true,
    data: [
      { id: 'market-data', name: 'Market Data Provider', key: '••••••••••••••••', createdAt: new Date() },
      { id: 'news', name: 'News Provider', key: '••••••••••••••••', createdAt: new Date() },
      { id: 'ai', name: 'AI Analysis', key: '••••••••••••••••', createdAt: new Date() },
      { id: 'broker', name: 'Broker API', key: '••••••••••••••••', createdAt: new Date() },
    ],
  })
}))

// POST /settings/api-keys
router.post('/api-keys', authorize('OWNER', 'ADMIN'), asyncHandler(async (req: AuthRequest, res) => {
  // In a real implementation, this would encrypt and store the API key
  res.status(201).json({
    success: true,
    message: 'API key saved successfully',
    data: { id: 'new-key', name: req.body.name, key: '••••••••••••••••' },
  })
}))

// DELETE /settings/api-keys/:id
router.delete('/api-keys/:id', authorize('OWNER', 'ADMIN'), asyncHandler(async (req: AuthRequest, res) => {
  // In a real implementation, this would delete the API key
  res.json({ success: true, message: 'API key deleted' })
}))

// GET /settings/system
router.get('/system', authorize('OWNER'), asyncHandler(async (req: AuthRequest, res) => {
  // System info (only for owner)
  res.json({
    success: true,
    data: {
      version: '1.0.0',
      environment: process.env.NODE_ENV || 'development',
      database: 'connected',
      uptime: process.uptime(),
      memory: process.memoryUsage(),
    },
  })
}))

// POST /settings/system/reset
router.post('/system/reset', authorize('OWNER'), asyncHandler(async (req: AuthRequest, res) => {
  const { confirm } = req.body
  if (!confirm) {
    throw new AppError('Confirmation required', 'CONFIRMATION_REQUIRED', 400)
  }
  
  // In a real implementation, this would reset the system
  res.json({ success: true, message: 'System reset initiated' })
}))

export default router