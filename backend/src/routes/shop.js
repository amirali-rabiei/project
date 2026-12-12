
const router = require('express').Router()
const prisma = require('../db')
const { getRates, priceInToman } = require('../services/pricing')
const { HttpError, handle } = require('../utils/http')

const include = {
  category: true,
  variants: { where: { active: true }, orderBy: { usdCents: 'asc' } },
}

const withPrices = (product, rates) => ({
  ...product,
  variants: product.variants.map((v) => ({ ...v, price: priceInToman(v.usdCents, rates) })),
})

router.get('/rates', handle(async (req, res) => res.json(await getRates())))

router.get('/categories', handle(async (req, res) => {
  res.json(await prisma.category.findMany({ orderBy: { id: 'asc' } }))
}))

router.get('/products', handle(async (req, res) => {
  const where = { active: true }
  if (req.query.category) where.category = { slug: String(req.query.category) }

  const [products, rates] = await Promise.all([
    prisma.product.findMany({ where, include, orderBy: { id: 'asc' } }),
    getRates(),
  ])
  res.json(products.map((p) => withPrices(p, rates)))
}))

router.get('/products/:slug', handle(async (req, res) => {
  const product = await prisma.product.findFirst({
    where: { slug: req.params.slug, active: true },
    include,
  })
  if (!product) throw new HttpError(404, 'محصول پیدا نشد')
  res.json(withPrices(product, await getRates()))
}))

module.exports = router
