const router = require('express').Router()
const prisma = require('../db')
const { requireAuth, requireAdmin } = require('../middleware/auth')
const { changeBalance } = require('../services/wallet')
const { getRates } = require('../services/pricing')
const { HttpError, handle } = require('../utils/http')
const { text, integer } = require('../utils/validate')

router.use(requireAuth, requireAdmin)

router.get('/stats', handle(async (req, res) => {
  const [users, orders, waiting, openTickets, sales] = await Promise.all([
    prisma.user.count(),
    prisma.order.count(),
    prisma.order.count({ where: { status: 'PAID' } }),
    prisma.ticket.count({ where: { status: 'OPEN' } }),
    prisma.order.aggregate({ _sum: { amount: true }, where: { status: { in: ['PAID', 'DELIVERED'] } } }),
  ])
  res.json({ users, orders, waiting, openTickets, sales: sales._sum.amount || 0 })
}))

router.get('/users', handle(async (req, res) => {
  res.json(await prisma.user.findMany({
    select: { id: true, name: true, email: true, role: true, balance: true, createdAt: true },
    orderBy: { id: 'desc' },
  }))
}))



router.get('/products', handle(async (req, res) => {
  res.json(await prisma.product.findMany({
    include: {
      category: true,
      variants: {
        orderBy: { usdCents: 'asc' },
        include: { _count: { select: { codes: { where: { orderId: null } } } } },
      },
    },
    orderBy: { id: 'asc' },
  }))
}))

function productData(body) {
  const slug = text(body.slug, 'آدرس (slug)', { min: 2, max: 60 }).toLowerCase()
  if (!/^[a-z0-9-]+$/.test(slug)) throw new HttpError(400, 'آدرس فقط حروف انگلیسی، عدد و خط تیره باشد')

  return {
    slug,
    title: text(body.title, 'عنوان', { min: 2, max: 100 }),
    description: text(body.description, 'توضیحات', { min: 2, max: 1000 }),
    icon: text(body.icon || '🎁', 'آیکون', { max: 8 }),
    categoryId: integer(body.categoryId, 'دسته‌بندی'),
    active: body.active !== false,
  }
}

router.post('/products', handle(async (req, res) => {
  res.status(201).json(await prisma.product.create({ data: productData(req.body) }))
}))

router.put('/products/:id', handle(async (req, res) => {
  const id = integer(req.params.id, 'شناسه')
  res.json(await prisma.product.update({ where: { id }, data: productData(req.body) }))
}))

router.post('/products/:id/variants', handle(async (req, res) => {
  const data = {
    productId: integer(req.params.id, 'شناسه'),
    title: text(req.body.title, 'عنوان مبلغ', { max: 60 }),
    usdCents: integer(req.body.usdCents, 'قیمت', { max: 10_000_000 }),
  }
  res.status(201).json(await prisma.variant.create({ data }))
}))


router.patch('/variants/:id', handle(async (req, res) => {
  const id = integer(req.params.id, 'شناسه')
  res.json(await prisma.variant.update({ where: { id }, data: { active: req.body.active === true } }))
}))


router.post('/variants/:id/codes', handle(async (req, res) => {
  const variantId = integer(req.params.id, 'شناسه')
  const input = text(req.body.codes, 'کدها', { max: 20_000 })
  const codes = [...new Set(input.split('\n').map((c) => c.trim()).filter(Boolean))]

  await prisma.$transaction(codes.map((code) => prisma.giftCode.create({ data: { code, variantId } })))
  res.status(201).json({ added: codes.length })
}))



router.get('/orders', handle(async (req, res) => {
  res.json(await prisma.order.findMany({
    include: {
      user: { select: { name: true, email: true } },
      variant: { include: { product: true } },
    },
    orderBy: { id: 'desc' },
  }))
}))

router.post('/orders/:id/deliver', handle(async (req, res) => {
  const id = integer(req.params.id, 'شناسه')
  const delivery = text(req.body.delivery, 'اطلاعات تحویل', { max: 1000 })

  const result = await prisma.order.updateMany({
    where: { id, status: 'PAID' },
    data: { status: 'DELIVERED', delivery },
  })
  if (result.count !== 1) throw new HttpError(409, 'فقط سفارش پرداخت‌شده قابل تحویل است')
  res.json({ ok: true })
}))


router.post('/orders/:id/refund', handle(async (req, res) => {
  const id = integer(req.params.id, 'شناسه')

  await prisma.$transaction(async (tx) => {
    const result = await tx.order.updateMany({
      where: { id, status: 'PAID' },
      data: { status: 'CANCELED' },
    })
    if (result.count !== 1) throw new HttpError(409, 'فقط سفارش تحویل‌نشده قابل لغو است')

    const order = await tx.order.findUnique({ where: { id } })
    await changeBalance(tx, order.userId, order.amount, `برگشت وجه سفارش ${id}`)
  })
  res.json({ ok: true })
}))



router.put('/settings', handle(async (req, res) => {
  const usdRate = integer(req.body.usdRate, 'نرخ دلار', { min: 1000, max: 100_000_000 })
  const feePercent = Number(req.body.feePercent)
  if (!Number.isFinite(feePercent) || feePercent < 0 || feePercent > 100) {
    throw new HttpError(400, 'کارمزد باید بین ۰ تا ۱۰۰ باشد')
  }

  await prisma.$transaction(
    Object.entries({ usdRate, feePercent }).map(([key, v]) =>
      prisma.setting.upsert({
        where: { key },
        update: { value: String(v) },
        create: { key, value: String(v) },
      })
    )
  )
  res.json(await getRates())
}))

router.get('/tickets', handle(async (req, res) => {
  res.json(await prisma.ticket.findMany({
    include: { user: { select: { name: true } } },
    orderBy: { updatedAt: 'desc' },
  }))
}))

module.exports = router
