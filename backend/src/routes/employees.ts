import { Router } from 'express'
import { z } from 'zod'
import { models } from '../database/connection'
import { authenticate, AuthRequest, authorize } from '../middleware/auth'
import { validateBody, validateQuery, asyncHandler, AppError } from '../middleware/errorHandler'

const router = Router()

const updateEmployeeSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(100).optional(),
    role: z.enum(['CEO', 'MARKET_ANALYST', 'TECHNICAL_ANALYST', 'FUNDAMENTAL_ANALYST', 'NEWS_RESEARCHER', 'RISK_MANAGER', 'TRADER', 'DATA_SCIENTIST']).optional(),
    departmentId: z.string().uuid().optional(),
    roomId: z.string().optional(),
    description: z.string().optional(),
    skills: z.array(z.string()).optional(),
    status: z.enum(['IDLE', 'WORKING', 'ANALYZING', 'RESEARCHING', 'REPORTING', 'IN_MEETING', 'OFFLINE']).optional(),
    position: z.array(z.number()).length(3).optional(),
    rotation: z.array(z.number()).length(3).optional(),
    animationState: z.enum(['IDLE', 'WORKING', 'TYPING', 'WALKING', 'STANDING', 'INTERACTING', 'MEETING']).optional(),
  }),
  params: z.object({
    id: z.string().uuid(),
  }),
})

const listEmployeesSchema = z.object({
  query: z.object({
    page: z.coerce.number().positive().default(1),
    limit: z.coerce.number().positive().max(100).default(20),
    departmentId: z.string().uuid().optional(),
    roomId: z.string().optional(),
    role: z.string().optional(),
    status: z.string().optional(),
  }),
})

const assignTaskSchema = z.object({
  body: z.object({
    title: z.string().min(1).max(255),
    description: z.string().optional(),
    department: z.string().optional(),
    priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']).default('MEDIUM'),
    dependencies: z.array(z.string().uuid()).default([]),
  }),
  params: z.object({
    id: z.string().uuid(),
  }),
})

router.use(authenticate)

// GET /employees
router.get('/', validateQuery(listEmployeesSchema), asyncHandler(async (req: AuthRequest, res) => {
  const { page, limit, departmentId, roomId, role, status } = req.query as any
  const offset = (page - 1) * limit
  
  const where: any = {}
  if (departmentId) where.departmentId = departmentId
  if (roomId) where.roomId = roomId
  if (role) where.role = role
  if (status) where.status = status
  
  const { count, rows } = await models.Employee.findAndCountAll({
    where,
    limit,
    offset,
    order: [['createdAt', 'DESC']],
    include: [
      { model: models.Department, as: 'department', attributes: ['id', 'name', 'code', 'color'] },
    ],
  })
  
  res.json({
    success: true,
    data: rows,
    meta: { page, limit, total: count, totalPages: Math.ceil(count / limit) },
  })
}))

// GET /employees/:id
router.get('/:id', asyncHandler(async (req: AuthRequest, res) => {
  const employee = await models.Employee.findByPk(req.params.id, {
    include: [
      { model: models.Department, as: 'department', attributes: ['id', 'name', 'code', 'color'] },
      { model: models.Task, as: 'tasks', limit: 10, order: [['createdAt', 'DESC']] },
    ],
  })
  
  if (!employee) {
    throw new AppError('Employee not found', 'EMPLOYEE_NOT_FOUND', 404)
  }
  
  res.json({ success: true, data: employee })
}))

// PATCH /employees/:id
router.patch('/:id', authorize('OWNER', 'ADMIN'), validateBody(updateEmployeeSchema), asyncHandler(async (req: AuthRequest, res) => {
  const employee = await models.Employee.findByPk(req.params.id)
  if (!employee) {
    throw new AppError('Employee not found', 'EMPLOYEE_NOT_FOUND', 404)
  }
  
  const updates = req.body
  Object.assign(employee, updates)
  await employee.save()
  
  res.json({ success: true, data: employee })
}))

// POST /employees/:id/tasks
router.post('/:id/tasks', validateBody(assignTaskSchema), asyncHandler(async (req: AuthRequest, res) => {
  const employee = await models.Employee.findByPk(req.params.id)
  if (!employee) {
    throw new AppError('Employee not found', 'EMPLOYEE_NOT_FOUND', 404)
  }
  
  const task = await models.Task.create({
    ...req.body,
    assignedTo: employee.id,
    assignedBy: req.user!.id,
    departmentId: employee.departmentId,
  })
  
  // Update employee status
  employee.status = 'WORKING'
  employee.currentTaskId = task.id
  await employee.save()
  
  res.status(201).json({ success: true, data: task })
}))

// GET /employees/:id/tasks
router.get('/:id/tasks', asyncHandler(async (req: AuthRequest, res) => {
  const tasks = await models.Task.findAll({
    where: { assignedTo: req.params.id },
    order: [['createdAt', 'DESC']],
  })
  res.json({ success: true, data: tasks })
}))

export default router