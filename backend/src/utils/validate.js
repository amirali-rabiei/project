const { HttpError } = require('./http')

function text(value, name, { min = 1, max = 200 } = {}) {
  const v = typeof value === 'string' ? value.trim() : ''
  if (v.length < min || v.length > max) {
    throw new HttpError(400, `${name} باید بین ${min} تا ${max} حرف باشد`)
  }
  return v
}

function integer(value, name, { min = 1, max = 2_000_000_000 } = {}) {
  const v = Number(value)
  if (!Number.isInteger(v) || v < min || v > max) {
    throw new HttpError(400, `${name} نامعتبر است`)
  }
  return v
}

module.exports = { text, integer }
