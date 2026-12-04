import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { z } from 'zod'
import { models } from '../database/connection'
import { config } from '../config'
import { authenticate, AuthRequest, authorize } from '../middleware/auth'
import { validateBody, asyncHandler, AppError } from '../middleware/errorHandler'
import { logger } from '../utils/logger'

const router = Router()

const loginSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(6),
  }),
})

const registerSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(6),
    name: z.string().min(2).max(100),
  }),
})

const refreshSchema = z.object({
  body: z.object({
    refreshToken: z.string(),
  }),
})

const changePasswordSchema = z.object({
  body: z.object({
    currentPassword: z.string(),
    newPassword: z.string().min(6),
  }),
})

// Generate tokens
const generateTokens = (user: { id: string; email: string; role: string }) => {
  const accessToken = jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    config.jwt.secret,
    { expiresIn: config.jwt.expiresIn }
  )
  
  const refreshToken = jwt.sign(
    { id: user.id, type: 'refresh' },
    config.jwt.secret,
    { expiresIn: config.jwt.refreshExpiresIn }
  )
  
  return { accessToken, refreshToken }
}

// POST /auth/login
router.post('/login', validateBody(loginSchema), asyncHandler(async (req: AuthRequest, res) => {
  const { email, password } = req.body
  
  const user = await models.User.findOne({ where: { email } })
  if (!user || !user.isActive) {
    throw new AppError('Invalid credentials', 'INVALID_CREDENTIALS', 401)
  }
  
  const isValid = await bcrypt.compare(password, user.passwordHash)
  if (!isValid) {
    throw new AppError('Invalid credentials', 'INVALID_CREDENTIALS', 401)
  }
  
  user.lastLogin = new Date()
  await user.save()
  
  const { accessToken, refreshToken } = generateTokens({
    id: user.id,
    email: user.email,
    role: user.role,
  })
  
  logger.info('User logged in', { userId: user.id, email })
  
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
      accessToken,
      refreshToken,
    },
  })
}))

// POST /auth/register
router.post('/register', validateBody(registerSchema), asyncHandler(async (req: AuthRequest, res) => {
  const { email, password, name } = req.body
  
  const existing = await models.User.findOne({ where: { email } })
  if (existing) {
    throw new AppError('Email already registered', 'EMAIL_EXISTS', 409)
  }
  
  const passwordHash = await bcrypt.hash(password, 12)
  
  const user = await models.User.create({
    email,
    passwordHash,
    name,
    role: 'VIEWER',
    avatar: '',
    preferences: {},
  })
  
  const { accessToken, refreshToken } = generateTokens({
    id: user.id,
    email: user.email,
    role: user.role,
  })
  
  logger.info('User registered', { userId: user.id, email })
  
  res.status(201).json({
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
      accessToken,
      refreshToken,
    },
  })
}))

// POST /auth/refresh
router.post('/refresh', validateBody(refreshSchema), asyncHandler(async (req: AuthRequest, res) => {
  const { refreshToken } = req.body
  
  try {
    const decoded = jwt.verify(refreshToken, config.jwt.secret) as { id: string; type: string }
    
    if (decoded.type !== 'refresh') {
      throw new AppError('Invalid token type', 'INVALID_TOKEN', 401)
    }
    
    const user = await models.User.findByPk(decoded.id)
    if (!user || !user.isActive) {
      throw new AppError('User not found', 'USER_NOT_FOUND', 401)
    }
    
    const { accessToken, refreshToken: newRefreshToken } = generateTokens({
      id: user.id,
      email: user.email,
      role: user.role,
    })
    
    res.json({
      success: true,
      data: { accessToken, refreshToken: newRefreshToken },
    })
  } catch (error) {
    if (error instanceof AppError) throw error
    throw new AppError('Invalid refresh token', 'INVALID_REFRESH_TOKEN', 401)
  }
}))

// POST /auth/logout
router.post('/logout', authenticate, asyncHandler(async (req: AuthRequest, res) => {
  logger.info('User logged out', { userId: req.user?.id })
  res.json({ success: true, message: 'Logged out successfully' })
}))

// GET /auth/profile
router.get('/profile', authenticate, asyncHandler(async (req: AuthRequest, res) => {
  const user = await models.User.findByPk(req.user!.id, {
    attributes: { exclude: ['passwordHash'] },
  })
  
  if (!user) {
    throw new AppError('User not found', 'USER_NOT_FOUND', 404)
  }
  
  res.json({
    success: true,
    data: user,
  })
}))

// PATCH /auth/profile
router.patch('/profile', authenticate, asyncHandler(async (req: AuthRequest, res) => {
  const { name, avatar, preferences } = req.body
  
  const user = await models.User.findByPk(req.user!.id)
  if (!user) {
    throw new AppError('User not found', 'USER_NOT_FOUND', 404)
  }
  
  if (name) user.name = name
  if (avatar) user.avatar = avatar
  if (preferences) user.preferences = { ...user.preferences, ...preferences }
  
  await user.save()
  
  res.json({
    success: true,
    data: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      avatar: user.avatar,
      preferences: user.preferences,
    },
  })
}))

// POST /auth/password
router.post('/password', authenticate, validateBody(changePasswordSchema), asyncHandler(async (req: AuthRequest, res) => {
  const { currentPassword, newPassword } = req.body
  
  const user = await models.User.findByPk(req.user!.id)
  if (!user) {
    throw new AppError('User not found', 'USER_NOT_FOUND', 404)
  }
  
  const isValid = await bcrypt.compare(currentPassword, user.passwordHash)
  if (!isValid) {
    throw new AppError('Current password is incorrect', 'INVALID_PASSWORD', 401)
  }
  
  user.passwordHash = await bcrypt.hash(newPassword, 12)
  await user.save()
  
  logger.info('Password changed', { userId: user.id })
  
  res.json({ success: true, message: 'Password updated successfully' })
}))

export default router