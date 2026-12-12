module.exports = (err, req, res, next) => {

  if (err.code === 'P2002') return res.status(409).json({ message: 'این مورد قبلا ثبت شده است' })
  if (err.code === 'P2025' || err.code === 'P2003') {
    return res.status(404).json({ message: 'مورد موردنظر پیدا نشد' })
  }

  const status = err.status || 500
  if (status >= 500) console.error(err)
  res.status(status).json({ message: status >= 500 ? 'خطای سرور' : err.message })
}
