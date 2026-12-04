import { Router } from 'express'
import { sequelize } from '../database/connection'
import { config } from '../config'

const router = Router()

// GET /health
router.get('/', async (req, res) => {
  try {
    // Check database connection
    await sequelize.authenticate()
    
    res.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      version: '1.0.0',
      environment: config.nodeEnv,
      database: 'connected',
      memory: process.memoryUsage(),
    })
  } catch (error) {
    res.status(503).json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      version: '1.0.0',
      environment: config.nodeEnv,
      database: 'disconnected',
      error: error instanceof Error ? error.message : 'Unknown error',
    })
  }
})

// GET /health/ready
router.get('/ready', async (req, res) => {
  try {
    await sequelize.authenticate()
    res.json({ ready: true })
  } catch {
    res.status(503).json({ ready: false })
  }
})

// GET /health/live
router.get('/live', (req, res) => {
  res.json({ alive: true })
})

export default router