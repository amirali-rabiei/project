const router = require('express').Router()
const prisma = require('../db')
const { requireAuth } = require('../middleware/auth')
const { HttpError, handle } = require('../utils/http')
const { text, integer } = require('../utils/validate')

router.use(requireAuth)

const isAdmin = (req) => req.user.role === 'ADMIN'

// کاربر فقط تیکت خودش را می‌بیند، مدیر همه را
async function findTicket(req) {
  const where = { id: integer(req.params.id, 'شناسه') }
  if (!isAdmin(req)) where.userId = req.user.id

  const ticket = await prisma.ticket.findFirst({
    where,
    include: { messages: { orderBy: { id: 'asc' } }, user: { select: { name: true } } },
  })
  if (!ticket) throw new HttpError(404, 'تیکت پیدا نشد')
  return ticket
}

router.get('/', handle(async (req, res) => {
  res.json(await prisma.ticket.findMany({
    where: { userId: req.user.id },
    orderBy: { updatedAt: 'desc' },
  }))
}))

router.post('/', handle(async (req, res) => {
  const subject = text(req.body.subject, 'موضوع', { min: 3, max: 100 })
  const body = text(req.body.body, 'متن پیام', { min: 3, max: 2000 })

  const ticket = await prisma.ticket.create({
    data: { subject, userId: req.user.id, messages: { create: { body } } },
  })
  res.status(201).json(ticket)
}))

router.get('/:id', handle(async (req, res) => res.json(await findTicket(req))))

router.post('/:id/messages', handle(async (req, res) => {
  const ticket = await findTicket(req)
  if (ticket.status === 'CLOSED') throw new HttpError(400, 'تیکت بسته شده است')

  const body = text(req.body.body, 'متن پیام', { min: 1, max: 2000 })
  const fromAdmin = isAdmin(req) && ticket.userId !== req.user.id

  await prisma.ticket.update({
    where: { id: ticket.id },
    data: {
      status: fromAdmin ? 'ANSWERED' : 'OPEN',
      messages: { create: { body, isAdmin: fromAdmin } },
    },
  })
  res.status(201).json(await findTicket(req))
}))

router.post('/:id/close', handle(async (req, res) => {
  const ticket = await findTicket(req)
  await prisma.ticket.update({ where: { id: ticket.id }, data: { status: 'CLOSED' } })
  res.json({ ok: true })
}))

module.exports = router
