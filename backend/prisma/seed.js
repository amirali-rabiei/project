require('dotenv').config()
const bcrypt = require('bcryptjs')
const prisma = require('../src/db')

const catalog = [
  {
    title: 'گیفت کارت', slug: 'gift-card',
    products: [
      { title: 'گیفت کارت اپل', slug: 'apple', icon: '🍎', amounts: [10, 25, 50] },
      { title: 'گیفت کارت گوگل پلی', slug: 'google-play', icon: '▶️', amounts: [10, 25, 50] },
      { title: 'گیفت کارت استیم', slug: 'steam', icon: '🎮', amounts: [10, 20, 50] },
      { title: 'گیفت کارت پلی استیشن', slug: 'playstation', icon: '🕹️', amounts: [10, 25, 50] },
    ],
  },
  {
    title: 'کارت اعتباری', slug: 'credit-card',
    products: [
      { title: 'ویزا کارت مجازی', slug: 'visa', icon: '💳', amounts: [20, 50, 100] },
      { title: 'مسترکارت مجازی', slug: 'mastercard', icon: '💳', amounts: [20, 50, 100] },
    ],
  },
]

async function main() {
  const email = (process.env.ADMIN_EMAIL || 'admin@example.com').toLowerCase()
  const password = process.env.ADMIN_PASSWORD || 'Admin12345'

  await prisma.user.upsert({
    where: { email },
    update: {},
    create: { name: 'مدیر سایت', email, role: 'ADMIN', passwordHash: await bcrypt.hash(password, 10) },
  })


  for (const [key, value] of [['usdRate', '100000'], ['feePercent', '5']]) {
    await prisma.setting.upsert({ where: { key }, update: {}, create: { key, value } })
  }

  for (const cat of catalog) {
    const category = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: { title: cat.title, slug: cat.slug },
    })

    for (const p of cat.products) {
      const exists = await prisma.product.findUnique({ where: { slug: p.slug } })
      if (exists) continue

      await prisma.product.create({
        data: {
          title: p.title,
          slug: p.slug,
          icon: p.icon,
          description: `خرید ${p.title} با قیمت به‌روز و پرداخت تومانی.`,
          categoryId: category.id,
          variants: { create: p.amounts.map((a) => ({ title: `${a} دلاری`, usdCents: a * 100 })) },
        },
      })
    }
  }


  const variants = await prisma.variant.findMany({ include: { product: { include: { category: true } } } })
  for (const v of variants) {
    if (v.product.category.slug !== 'gift-card') continue
    for (let i = 1; i <= 3; i++) {
      const code = `DEMO-${v.id}-${i}`
      await prisma.giftCode.upsert({ where: { code }, update: {}, create: { code, variantId: v.id } })
    }
  }

  console.log(`Seed done. Admin: ${email}`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
