const prisma = require('../db')

async function getRates() {
  const rows = await prisma.setting.findMany()
  const map = Object.fromEntries(rows.map((r) => [r.key, r.value]))
  return { usdRate: Number(map.usdRate || 0), feePercent: Number(map.feePercent || 0) }
}

function priceInToman(usdCents, { usdRate, feePercent }) {
  const base = (usdCents / 100) * usdRate
  return Math.round(base * (1 + feePercent / 100))
}

module.exports = { getRates, priceInToman }
