import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import { createServer } from 'http'
import { Server as SocketIOServer } from 'socket.io'
import { config } from './config'
import { sequelize } from './database/connection'
import routes from './routes'
import { errorHandler, notFoundHandler, morganStream } from './middleware/errorHandler'
import { logger } from './utils/logger'

const app = express()
const httpServer = createServer(app)
const io = new SocketIOServer(httpServer, {
  cors: {
    origin: config.cors.origin,
    credentials: config.cors.credentials,
  },
})

// Middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}))
app.use(cors(config.cors))
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true }))
app.use(morgan('combined', { stream: morganStream }))

// Request logging
app.use((req, res, next) => {
  logger.debug(`${req.method} ${req.path}`, { ip: req.ip })
  next()
})

// API Routes
app.use('/api', routes)

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    name: 'VFO Backend API',
    version: '1.0.0',
    status: 'running',
    documentation: '/api/docs',
  })
})

// Error handling
app.use(notFoundHandler)
app.use(errorHandler)

// Socket.IO connection handling
io.on('connection', (socket) => {
  logger.info('Client connected', { socketId: socket.id })
  
  socket.on('authenticate', (token: string) => {
    // In a real implementation, verify JWT and associate socket with user
    socket.data.userId = 'demo-user'
    socket.emit('authenticated', { success: true })
  })
  
  socket.on('subscribe', (channels: string[]) => {
    channels.forEach(channel => socket.join(channel))
    logger.debug('Client subscribed to channels', { socketId: socket.id, channels })
  })
  
  socket.on('unsubscribe', (channels: string[]) => {
    channels.forEach(channel => socket.leave(channel))
  })
  
  socket.on('disconnect', () => {
    logger.info('Client disconnected', { socketId: socket.id })
  })
})

// Broadcast functions for real-time updates
export const broadcast = {
  priceUpdate: (data: any) => io.emit('price:update', data),
  positionUpdate: (data: any) => io.emit('position:update', data),
  orderUpdate: (data: any) => io.emit('order:update', data),
  riskAlert: (data: any) => io.emit('risk:alert', data),
  employeeStatus: (data: any) => io.emit('employee:status', data),
  taskUpdate: (data: any) => io.emit('task:update', data),
  message: (data: any) => io.emit('message:new', data),
  meetingUpdate: (data: any) => io.emit('meeting:update', data),
}

// Start server
async function start() {
  try {
    // Connect to database
    await sequelize.authenticate()
    logger.info('Database connection established')
    
    // Sync models in development
    if (config.nodeEnv === 'development') {
      await sequelize.sync({ alter: true })
      logger.info('Database synchronized')
    }
    
    httpServer.listen(config.port, () => {
      logger.info(`Server running on port ${config.port}`, {
        environment: config.nodeEnv,
        pid: process.pid,
      })
    })
  } catch (error) {
    logger.error('Failed to start server:', error)
    process.exit(1)
  }
}

// Graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('SIGTERM received, shutting down gracefully')
  await httpServer.close()
  await sequelize.close()
  process.exit(0)
})

process.on('SIGINT', async () => {
  logger.info('SIGINT received, shutting down gracefully')
  await httpServer.close()
  await sequelize.close()
  process.exit(0)
})

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  logger.error('Uncaught exception:', error)
  process.exit(1)
})

process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled rejection:', reason)
  process.exit(1)
})

start()

export { app, io }