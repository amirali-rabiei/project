const { HttpError } = require('../utils/http')


async function changeBalance(tx, userId, amount, description) {
  const where = { id: userId }
  if (amount < 0) where.balance = { gte: -amount } 

  const result = await tx.user.updateMany({ where, data: { balance: { increment: amount } } })
  if (result.count !== 1) throw new HttpError(400, 'موجودی کیف پول کافی نیست')

  await tx.transaction.create({ data: { userId, amount, description } })
}

module.exports = { changeBalance }
