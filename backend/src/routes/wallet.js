const router = require('express').Router()
const crypto = require('crypto')
const prisma = require('../db')
const { requireAuth } = require('../middleware/auth')
const { handle } = require('../utils/http')
const { integer } = require('../utils/validate')

router.use(requireAuth)

router.get('/', handle(async (req, res) => {
  const transactions = await prisma.transaction.findMany({
    where: { userId: req.user.id },
    orderBy: { id: 'desc' },
  })
  res.json({ balance: req.user.balance, transactions })
}))

router.post('/charge', handle(async (req, res) => {
  const amount = integer(req.body.amount, 'مبلغ', { min: 10_000, max: 100_000_000 })
  const token = crypto.randomBytes(24).toString('hex')
  await prisma.payment.create({ data: { token, amount, userId: req.user.id } })
  res.status(201).json({ paymentToken: token })
}))

module.exports = router
