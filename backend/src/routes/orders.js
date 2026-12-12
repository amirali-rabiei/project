const router = require('express').Router()
const crypto = require('crypto')
const prisma = require('../db')
const { requireAuth } = require('../middleware/auth')
const { getRates, priceInToman } = require('../services/pricing')
const { fulfillOrder } = require('../services/orders')
const { changeBalance } = require('../services/wallet')
const { HttpError, handle } = require('../utils/http')
const { integer } = require('../utils/validate')

router.use(requireAuth)

router.get('/', handle(async (req, res) => {
  res.json(await prisma.order.findMany({
    where: { userId: req.user.id },
    include: { variant: { include: { product: true } } },
    orderBy: { id: 'desc' },
  }))
}))


router.post('/', handle(async (req, res) => {
  const variantId = integer(req.body.variantId, 'محصول')
  const method = req.body.method === 'wallet' ? 'wallet' : 'gateway'

  const variant = await prisma.variant.findFirst({
    where: { id: variantId, active: true, product: { active: true } },
    include: { product: true },
  })
  if (!variant) throw new HttpError(404, 'محصول پیدا نشد')

  const amount = priceInToman(variant.usdCents, await getRates())
  if (amount <= 0) throw new HttpError(400, 'قیمت محصول تنظیم نشده است')

  const data = { userId: req.user.id, variantId, amount }

  if (method === 'wallet') {
    const order = await prisma.$transaction(async (tx) => {
      const created = await tx.order.create({ data })
      await changeBalance(tx, req.user.id, -amount, `خرید ${variant.product.title} (سفارش ${created.id})`)
      return fulfillOrder(tx, created.id)
    })
    return res.status(201).json({ order })
  }

  const token = crypto.randomBytes(24).toString('hex')
  const order = await prisma.order.create({
    data: { ...data, payments: { create: { token, amount, userId: req.user.id } } },
  })
  res.status(201).json({ order, paymentToken: token })
}))

module.exports = router
