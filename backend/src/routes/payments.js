
const router = require('express').Router()
const prisma = require('../db')
const { requireAuth } = require('../middleware/auth')
const { fulfillOrder } = require('../services/orders')
const { changeBalance } = require('../services/wallet')
const { HttpError, handle } = require('../utils/http')

router.use(requireAuth)

async function findPayment(req) {
  const payment = await prisma.payment.findFirst({
    where: { token: req.params.token, userId: req.user.id },
  })
  if (!payment) throw new HttpError(404, 'پرداخت پیدا نشد')
  return payment
}

router.get('/:token', handle(async (req, res) => res.json(await findPayment(req))))

router.post('/:token', handle(async (req, res) => {
  const payment = await findPayment(req)
  const success = req.body.success === true

  await prisma.$transaction(async (tx) => {
 
    const updated = await tx.payment.updateMany({
      where: { id: payment.id, status: 'PENDING' },
      data: { status: success ? 'SUCCESS' : 'FAILED' },
    })
    if (updated.count !== 1) throw new HttpError(409, 'این پرداخت قبلا پردازش شده است')

    if (!success) {
      if (payment.orderId) {
        await tx.order.updateMany({
          where: { id: payment.orderId, status: 'PENDING' },
          data: { status: 'CANCELED' },
        })
      }
      return
    }

    if (payment.orderId) await fulfillOrder(tx, payment.orderId)
    else await changeBalance(tx, req.user.id, payment.amount, 'شارژ کیف پول')
  })

  res.json({ success, orderId: payment.orderId })
}))

module.exports = router
