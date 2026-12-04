import { Router } from 'express'
import { z } from 'zod'
import { models } from '../database/connection'
import { authenticate, AuthRequest, authorize } from '../middleware/auth'
import { validateBody, validateQuery, asyncHandler, AppError } from '../middleware/errorHandler'

const router = Router()

const createMeetingSchema = z.object({
  body: z.object({
    title: z.string().min(1).max(255),
    description: z.string().optional(),
    roomId: z.string(),
    scheduledAt: z.string().datetime(),
    participantIds: z.array(z.string().uuid()).default([]),
    agenda: z.array(z.object({
      title: z.string(),
      presenterId: z.string().uuid(),
      duration: z.number().positive(),
      order: z.number().int().nonnegative(),
    })).default([]),
  }),
})

const updateMeetingSchema = z.object({
  body: z.object({
    title: z.string().min(1).max(255).optional(),
    description: z.string().optional(),
    scheduledAt: z.string().datetime().optional(),
    status: z.enum(['SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED']).optional(),
    minutes: z.string().optional(),
    recording: z.string().optional(),
  }),
  params: z.object({
    id: z.string().uuid(),
  }),
})

router.use(authenticate)

// GET /meetings
router.get('/', asyncHandler(async (req: AuthRequest, res) => {
  const meetings = await models.Meeting.findAll({
    include: [
      { model: models.Employee, as: 'organizer', attributes: ['id', 'name', 'role'] },
      { model: models.Employee, as: 'participants', attributes: ['id', 'name', 'role'], through: { attributes: [] } },
    ],
    order: [['scheduledAt', 'ASC']],
  })
  
  res.json({ success: true, data: meetings })
}))

// POST /meetings
router.post('/', validateBody(createMeetingSchema), asyncHandler(async (req: AuthRequest, res) => {
  const { title, description, roomId, scheduledAt, participantIds, agenda } = req.body
  
  const organizer = await models.Employee.findOne({ where: { userId: req.user!.id } })
  if (!organizer) {
    throw new AppError('Organizer not found', 'ORGANIZER_NOT_FOUND', 404)
  }
  
  const meeting = await models.Meeting.create({
    title,
    description,
    roomId,
    scheduledAt,
    organizerId: organizer.id,
    agenda,
  })
  
  if (participantIds.length > 0) {
    const participants = await models.Employee.findAll({ where: { id: participantIds } })
    await meeting.addParticipants(participants)
  }
  
  // Add organizer as participant
  await meeting.addParticipant(organizer)
  
  res.status(201).json({ success: true, data: meeting })
}))

// GET /meetings/:id
router.get('/:id', asyncHandler(async (req: AuthRequest, res) => {
  const meeting = await models.Meeting.findByPk(req.params.id, {
    include: [
      { model: models.Employee, as: 'organizer', attributes: ['id', 'name', 'role'] },
      { model: models.Employee, as: 'participants', attributes: ['id', 'name', 'role'], through: { attributes: [] } },
    ],
  })
  
  if (!meeting) {
    throw new AppError('Meeting not found', 'MEETING_NOT_FOUND', 404)
  }
  
  res.json({ success: true, data: meeting })
}))

// PATCH /meetings/:id
router.patch('/:id', validateBody(updateMeetingSchema), asyncHandler(async (req: AuthRequest, res) => {
  const meeting = await models.Meeting.findByPk(req.params.id)
  if (!meeting) {
    throw new AppError('Meeting not found', 'MEETING_NOT_FOUND', 404)
  }
  
  // Check permissions
  if (req.user!.role !== 'OWNER' && req.user!.role !== 'ADMIN' && meeting.organizerId !== req.user!.id) {
    throw new AppError('Forbidden', 'FORBIDDEN', 403)
  }
  
  Object.assign(meeting, req.body)
  
  if (req.body.status === 'IN_PROGRESS' && !meeting.startedAt) {
    meeting.startedAt = new Date()
  }
  if (req.body.status === 'COMPLETED' && !meeting.endedAt) {
    meeting.endedAt = new Date()
  }
  
  await meeting.save()
  res.json({ success: true, data: meeting })
}))

// POST /meetings/:id/participants
router.post('/:id/participants', asyncHandler(async (req: AuthRequest, res) => {
  const meeting = await models.Meeting.findByPk(req.params.id)
  if (!meeting) {
    throw new AppError('Meeting not found', 'MEETING_NOT_FOUND', 404)
  }
  
  const { participantIds } = req.body
  const participants = await models.Employee.findAll({ where: { id: participantIds } })
  await meeting.addParticipants(participants)
  
  res.json({ success: true, message: 'Participants added' })
}))

// DELETE /meetings/:id/participants/:participantId
router.delete('/:id/participants/:participantId', asyncHandler(async (req: AuthRequest, res) => {
  const meeting = await models.Meeting.findByPk(req.params.id)
  if (!meeting) {
    throw new AppError('Meeting not found', 'MEETING_NOT_FOUND', 404)
  }
  
  await meeting.removeParticipant(req.params.participantId)
  res.json({ success: true, message: 'Participant removed' })
}))

export default router