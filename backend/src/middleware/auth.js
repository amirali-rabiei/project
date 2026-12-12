const jwt = require('jsonwebtoken')
const prisma = require('../db')
const { HttpError, handle } = require('../utils/http')

const requireAuth = handle(async (req, res, next) => {
  const token = (req.headers.authorization || '').replace('Bearer ', '')

  let payload
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET)
  } catch {
    throw new HttpError(401, 'ابتدا وارد حساب شوید')
  }

  const user = await prisma.user.findUnique({ where: { id: payload.id } })
  if (!user) throw new HttpError(401, 'حساب کاربری پیدا نشد')

  req.user = user
  next()
})

function requireAdmin(req, res, next) {
  if (req.user.role !== 'ADMIN') return next(new HttpError(403, 'دسترسی ندارید'))
  next()
}

module.exports = { requireAuth, requireAdmin }
