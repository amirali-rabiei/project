const router = require('express').Router()
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const rateLimit = require('express-rate-limit')
const prisma = require('../db')
const { requireAuth } = require('../middleware/auth')
const { HttpError, handle } = require('../utils/http')
const { text } = require('../utils/validate')

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  message: { message: 'تعداد تلاش زیاد است، کمی بعد امتحان کنید' },
})

const publicUser = ({ id, name, email, role, balance }) => ({ id, name, email, role, balance })

const session = (user) => ({
  token: jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' }),
  user: publicUser(user),
})

router.post('/register', limiter, handle(async (req, res) => {
  const name = text(req.body.name, 'نام', { min: 2, max: 50 })
  const email = text(req.body.email, 'ایمیل', { min: 5, max: 100 }).toLowerCase()
  const password = text(req.body.password, 'رمز عبور', { min: 8, max: 72 })
  if (!/^\S+@\S+\.\S+$/.test(email)) throw new HttpError(400, 'ایمیل نامعتبر است')

  const user = await prisma.user.create({
    data: { name, email, passwordHash: await bcrypt.hash(password, 10) },
  })
  res.status(201).json(session(user))
}))

router.post('/login', limiter, handle(async (req, res) => {
  const email = text(req.body.email, 'ایمیل').toLowerCase()
  const password = text(req.body.password, 'رمز عبور', { max: 72 })

  const user = await prisma.user.findUnique({ where: { email } })
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new HttpError(401, 'ایمیل یا رمز عبور اشتباه است')
  }
  res.json(session(user))
}))

router.get('/me', requireAuth, (req, res) => res.json(publicUser(req.user)))

module.exports = router
