import { Router } from 'express'
import { z } from 'zod'
import { models } from '../database/connection'
import { authenticate, AuthRequest, authorize } from '../middleware/auth'
import { validateBody, validateQuery, asyncHandler, AppError } from '../middleware/errorHandler'

const router = Router()

const updateUserSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(100).optional(),
    role: z.enum(['OWNER', 'ADMIN', 'MANAGER', 'VIEWER']).optional(),
    avatar: z.string().optional(),
    preferences: z.record(z.any()).optional(),
    isActive: z.boolean().optional(),
  }),
  params: z.object({
    id: z.string().uuid(),
  }),
})

const listUsersSchema = z.object({
  query: z.object({
    page: z.coerce.number().positive().default(1),
    limit: z.coerce.number().positive().max(100).default(20),
    role: z.enum(['OWNER', 'ADMIN', 'MANAGER', 'VIEWER']).optional(),
    isActive: z.coerce.boolean().optional(),
    search: z.string().optional(),
  }),
})

// All routes require authentication
router.use(authenticate)

// GET /users
router.get('/', authorize('OWNER', 'ADMIN'), validateQuery(listUsersSchema), asyncHandler(async (req: AuthRequest, res) => {
  const { page, limit, role, isActive, search } = req.query as any
  const offset = (page - 1) * limit
  
  const where: any = {}
  if (role) where.role = role
  if (isActive !== undefined) where.isActive = isActive
  if (search) {
    where[models.Sequelize.Op.or] = [
      { name: { [models.Sequelize.Op.iLike]: `%${search}%` } },
      { email: { [models.Sequelize.Op.iLike]: `%${search}%` } },
    ]
  }
  
  const { count, rows } = await models.User.findAndCountAll({
    where,
    limit,
    offset,
    order: [['createdAt', 'DESC']],
    attributes: { exclude: ['passwordHash'] },
  })
  
  res.json({
    success: true,
    data: rows,
    meta: {
      page,
      limit,
      total: count,
      totalPages: Math.ceil(count / limit),
    },
  })
}))

// GET /users/:id
router.get('/:id', asyncHandler(async (req: AuthRequest, res) => {
  const user = await models.User.findByPk(req.params.id, {
    attributes: { exclude: ['passwordHash'] },
  })
  
  if (!user) {
    throw new AppError('User not found', 'USER_NOT_FOUND', 404)
  }
  
  // Users can only view their own profile unless admin/owner
  if (req.user!.role !== 'OWNER' && req.user!.role !== 'ADMIN' && req.user!.id !== req.params.id) {
    throw new AppError('Forbidden', 'FORBIDDEN', 403)
  }
  
  res.json({ success: true, data: user })
}))

// PATCH /users/:id
router.patch('/:id', authorize('OWNER', 'ADMIN'), validateBody(updateUserSchema), asyncHandler(async (req: AuthRequest, res) => {
  const user = await models.User.findByPk(req.params.id)
  if (!user) {
    throw new AppError('User not found', 'USER_NOT_FOUND', 404)
  }
  
  const { name, role, avatar, preferences, isActive } = req.body
  if (name) user.name = name
  if (role) user.role = role
  if (avatar) user.avatar = avatar
  if (preferences) user.preferences = { ...user.preferences, ...preferences }
  if (isActive !== undefined) user.isActive = isActive
  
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
      isActive: user.isActive,
    },
  })
}))

// DELETE /users/:id
router.delete('/:id', authorize('OWNER'), asyncHandler(async (req: AuthRequest, res) => {
  const user = await models.User.findByPk(req.params.id)
  if (!user) {
    throw new AppError('User not found', 'USER_NOT_FOUND', 404)
  }
  
  if (user.id === req.user!.id) {
    throw new AppError('Cannot delete yourself', 'SELF_DELETE', 400)
  }
  
  await user.destroy()
  res.json({ success: true, message: 'User deleted' })
}))

export default router