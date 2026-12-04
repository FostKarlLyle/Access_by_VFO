import { Router } from 'express'
import authRoutes from './auth'
import userRoutes from './users'
import employeeRoutes from './employees'
import taskRoutes from './tasks'
import conversationRoutes from './conversations'
import meetingRoutes from './meetings'
import marketRoutes from './market'
import tradingRoutes from './trading'
import analysisRoutes from './analysis'
import riskRoutes from './risk'
import portfolioRoutes from './portfolio'
import settingsRoutes from './settings'
import healthRoutes from './health'

const router = Router()

router.use('/auth', authRoutes)
router.use('/users', userRoutes)
router.use('/employees', employeeRoutes)
router.use('/tasks', taskRoutes)
router.use('/conversations', conversationRoutes)
router.use('/meetings', meetingRoutes)
router.use('/market', marketRoutes)
router.use('/trading', tradingRoutes)
router.use('/analysis', analysisRoutes)
router.use('/risk', riskRoutes)
router.use('/portfolio', portfolioRoutes)
router.use('/settings', settingsRoutes)
router.use('/health', healthRoutes)

return router