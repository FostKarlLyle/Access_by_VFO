import { Router } from 'express'
import { z } from 'zod'
import { models } from '../database/connection'
import { authenticate, AuthRequest, authorize } from '../middleware/auth'
import { validateBody, validateQuery, asyncHandler, AppError } from '../middleware/errorHandler'

const router = Router()

const updateTaskSchema = z.object({
  body: z.object({
    title: z.string().min(1).max(255).optional(),
    description: z.string().optional(),
    status: z.enum(['PENDING', 'IN_PROGRESS', 'REVIEW', 'COMPLETED', 'FAILED', 'CANCELLED']).optional(),
    priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']).optional(),
    result: z.record(z.any()).optional(),
    dependencies: z.array(z.string().uuid()).optional(),
  }),
  params: z.object({
    id: z.string().uuid(),
  }),
})

const listTasksSchema = z.object({
  query: z.object({
    page: z.coerce.number().positive().default(1),
    limit: z.coerce.number().positive().max(100).default(20),
    assignedTo: z.string().uuid().optional(),
    assignedBy: z.string().uuid().optional(),
    departmentId: z.string().uuid().optional(),
    status: z.string().optional(),
    priority: z.string().optional(),
  }),
})

router.use(authenticate)

// GET /tasks
router.get('/', validateQuery(listTasksSchema), asyncHandler(async (req: AuthRequest, res) => {
  const { page, limit, assignedTo, assignedBy, departmentId, status, priority } = req.query as any
  const offset = (page - 1) * limit
  
  const where: any = {}
  if (assignedTo) where.assignedTo = assignedTo
  if (assignedBy) where.assignedBy = assignedBy
  if (departmentId) where.departmentId = departmentId
  if (status) where.status = status
  if (priority) where.priority = priority
  
  const { count, rows } = await models.Task.findAndCountAll({
    where,
    limit,
    offset,
    order: [['createdAt', 'DESC']],
    include: [
      { model: models.Employee, as: 'assignee', attributes: ['id', 'name', 'role'] },
      { model: models.Employee, as: 'creator', attributes: ['id', 'name', 'role'] },
      { model: models.Department, as: 'department', attributes: ['id', 'name', 'code'] },
    ],
  })
  
  res.json({
    success: true,
    data: rows,
    meta: { page, limit, total: count, totalPages: Math.ceil(count / limit) },
  })
}))

// GET /tasks/:id
router.get('/:id', asyncHandler(async (req: AuthRequest, res) => {
  const task = await models.Task.findByPk(req.params.id, {
    include: [
      { model: models.Employee, as: 'assignee', attributes: ['id', 'name', 'role'] },
      { model: models.Employee, as: 'creator', attributes: ['id', 'name', 'role'] },
      { model: models.Department, as: 'department', attributes: ['id', 'name', 'code'] },
    ],
  })
  
  if (!task) {
    throw new AppError('Task not found', 'TASK_NOT_FOUND', 404)
  }
  
  res.json({ success: true, data: task })
}))

// PATCH /tasks/:id
router.patch('/:id', validateBody(updateTaskSchema), asyncHandler(async (req: AuthRequest, res) => {
  const task = await models.Task.findByPk(req.params.id)
  if (!task) {
    throw new AppError('Task not found', 'TASK_NOT_FOUND', 404)
  }
  
  // Check permissions
  if (req.user!.role !== 'OWNER' && req.user!.role !== 'ADMIN' && 
      task.assignedTo !== req.user!.id && task.assignedBy !== req.user!.id) {
    throw new AppError('Forbidden', 'FORBIDDEN', 403)
  }
  
  const updates = req.body
  Object.assign(task, updates)
  
  // Handle status transitions
  if (updates.status === 'IN_PROGRESS' && !task.startedAt) {
    task.startedAt = new Date()
  }
  if (['COMPLETED', 'FAILED', 'CANCELLED'].includes(updates.status) && !task.completedAt) {
    task.completedAt = new Date()
  }
  
  await task.save()
  
  // Update employee status if task completed
  if (['COMPLETED', 'FAILED', 'CANCELLED'].includes(task.status)) {
    const employee = await models.Employee.findByPk(task.assignedTo)
    if (employee) {
      employee.status = 'IDLE'
      employee.currentTaskId = null
      await employee.save()
    }
  }
  
  res.json({ success: true, data: task })
}))

// DELETE /tasks/:id
router.delete('/:id', authorize('OWNER', 'ADMIN'), asyncHandler(async (req: AuthRequest, res) => {
  const task = await models.Task.findByPk(req.params.id)
  if (!task) {
    throw new AppError('Task not found', 'TASK_NOT_FOUND', 404)
  }
  
  await task.destroy()
  res.json({ success: true, message: 'Task deleted' })
}))

export default router