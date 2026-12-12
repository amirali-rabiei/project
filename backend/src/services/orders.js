const { HttpError } = require('../utils/http')


async function fulfillOrder(tx, orderId) {
  const updated = await tx.order.updateMany({
    where: { id: orderId, status: 'PENDING' },
    data: { status: 'PAID' },
  })
  if (updated.count !== 1) throw new HttpError(409, 'این سفارش قابل پرداخت نیست')

  const order = await tx.order.findUnique({ where: { id: orderId } })
  const code = await tx.giftCode.findFirst({
    where: { variantId: order.variantId, orderId: null },
    orderBy: { id: 'asc' },
  })
  if (!code) return order

  await tx.giftCode.update({ where: { id: code.id }, data: { orderId } })
  return tx.order.update({
    where: { id: orderId },
    data: { status: 'DELIVERED', delivery: code.code },
  })
}

module.exports = { fulfillOrder }
