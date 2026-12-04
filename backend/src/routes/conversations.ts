import { Router } from 'express'
import { z } from 'zod'
import { models } from '../database/connection'
import { authenticate, AuthRequest, authorize } from '../middleware/auth'
import { validateBody, validateQuery, asyncHandler, AppError } from '../middleware/errorHandler'

const router = Router()

const createConversationSchema = z.object({
  body: z.object({
    type: z.enum(['DIRECT', 'GROUP', 'MEETING', 'TASK_DISCUSSION']),
    title: z.string().max(255).optional(),
    participantIds: z.array(z.string().uuid()).min(1),
  }),
})

const sendMessageSchema = z.object({
  body: z.object({
    content: z.string().min(1),
    type: z.enum(['TEXT', 'TASK_ASSIGNMENT', 'TASK_RESULT', 'REPORT', 'ALERT', 'SYSTEM']).default('TEXT'),
    metadata: z.record(z.any()).optional(),
  }),
  params: z.object({
    id: z.string().uuid(),
  }),
})

const listMessagesSchema = z.object({
  query: z.object({
    page: z.coerce.number().positive().default(1),
    limit: z.coerce.number().positive().max(100).default(50),
  }),
  params: z.object({
    id: z.string().uuid(),
  }),
})

router.use(authenticate)

// GET /conversations
router.get('/', asyncHandler(async (req: AuthRequest, res) => {
  const conversations = await models.Conversation.findAll({
    include: [
      { 
        model: models.Employee, 
        as: 'participants', 
        attributes: ['id', 'name', 'role', 'avatar'],
        through: { attributes: [] }
      },
      { 
        model: models.Message, 
        as: 'messages', 
        limit: 1, 
        order: [['createdAt', 'DESC']],
        include: [
          { model: models.Employee, as: 'sender', attributes: ['id', 'name', 'role'] }
        ]
      }
    ],
    order: [['updatedAt', 'DESC']],
  })
  
  res.json({ success: true, data: conversations })
}))

// POST /conversations
router.post('/', validateBody(createConversationSchema), asyncHandler(async (req: AuthRequest, res) => {
  const { type, title, participantIds } = req.body
  
  const conversation = await models.Conversation.create({ type, title })
  
  // Add participants
  const participants = await models.Employee.findAll({
    where: { id: participantIds }
  })
  await conversation.addParticipants(participants)
  
  // Add current user as participant if not already
  const currentUserEmployee = await models.Employee.findOne({ where: { userId: req.user!.id } })
  if (currentUserEmployee && !participantIds.includes(currentUserEmployee.id)) {
    await conversation.addParticipant(currentUserEmployee)
  }
  
  res.status(201).json({ success: true, data: conversation })
}))

// GET /conversations/:id
router.get('/:id', asyncHandler(async (req: AuthRequest, res) => {
  const conversation = await models.Conversation.findByPk(req.params.id, {
    include: [
      { 
        model: models.Employee, 
        as: 'participants', 
        attributes: ['id', 'name', 'role', 'avatar'],
        through: { attributes: [] }
      }
    ],
  })
  
  if (!conversation) {
    throw new AppError('Conversation not found', 'CONVERSATION_NOT_FOUND', 404)
  }
  
  res.json({ success: true, data: conversation })
}))

// GET /conversations/:id/messages
router.get('/:id/messages', validateQuery(listMessagesSchema), asyncHandler(async (req: AuthRequest, res) => {
  const { page, limit } = req.query as any
  const offset = (page - 1) * limit
  
  const { count, rows } = await models.Message.findAndCountAll({
    where: { conversationId: req.params.id },
    limit,
    offset,
    order: [['createdAt', 'DESC']],
    include: [
      { model: models.Employee, as: 'sender', attributes: ['id', 'name', 'role'] }
    ],
  })
  
  res.json({
    success: true,
    data: rows.reverse(),
    meta: { page, limit, total: count, totalPages: Math.ceil(count / limit) },
  })
}))

// POST /conversations/:id/messages
router.post('/:id/messages', validateBody(sendMessageSchema), asyncHandler(async (req: AuthRequest, res) => {
  const conversation = await models.Conversation.findByPk(req.params.id)
  if (!conversation) {
    throw new AppError('Conversation not found', 'CONVERSATION_NOT_FOUND', 404)
  }
  
  // Check if user is participant
  const participants = await conversation.getParticipants()
  const currentUserEmployee = await models.Employee.findOne({ where: { userId: req.user!.id } })
  
  if (!participants.some(p => p.id === currentUserEmployee?.id)) {
    throw new AppError('Not a participant in this conversation', 'NOT_PARTICIPANT', 403)
  }
  
  const employee = await models.Employee.findOne({ where: { userId: req.user!.id } })
  if (!employee) {
    throw new AppError('Employee profile not found', 'EMPLOYEE_NOT_FOUND', 404)
  }
  
  const message = await models.Message.create({
    conversationId: conversation.id,
    senderId: employee.id,
    senderName: employee.name,
    senderRole: employee.role,
    content: req.body.content,
    type: req.body.type,
    metadata: req.body.metadata,
    readBy: [employee.id],
  })
  
  // Update conversation timestamp
  conversation.updatedAt = new Date()
  await conversation.save()
  
  res.status(201).json({ success: true, data: message })
}))

// PATCH /conversations/:id/read
router.patch('/:id/read', asyncHandler(async (req: AuthRequest, res) => {
  const conversation = await models.Conversation.findByPk(req.params.id)
  if (!conversation) {
    throw new AppError('Conversation not found', 'CONVERSATION_NOT_FOUND', 404)
  }
  
  const employee = await models.Employee.findOne({ where: { userId: req.user!.id } })
  if (!employee) return res.json({ success: true })
  
  // Mark messages as read
  await models.Message.update(
    { readBy: models.Sequelize.fn('array_append', models.Sequelize.col('readBy'), employee.id) },
    { 
      where: { 
        conversationId: conversation.id,
        readBy: { [models.Sequelize.Op.not]: { [models.Sequelize.Op.contains]: [employee.id] } }
      }
    }
  )
  
  res.json({ success: true })
}))

export default router