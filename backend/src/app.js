const express = require('express')
const cors = require('cors')
const errorHandler = require('./middleware/error')

const app = express()

app.use(cors({ origin: [process.env.CLIENT_URL,'http://localhost:3000', 'http://localhost:3001', 'https://irancardfront.vercel.app'] }))
app.use(express.json({ limit: '100kb' }))

app.use('/api/auth', require('./routes/auth'))
app.use('/api/shop', require('./routes/shop'))
app.use('/api/orders', require('./routes/orders'))
app.use('/api/wallet', require('./routes/wallet'))
app.use('/api/payments', require('./routes/payments'))
app.use('/api/tickets', require('./routes/tickets'))
app.use('/api/admin', require('./routes/admin'))

app.use((req, res) => res.status(404).json({ message: 'مسیر پیدا نشد' }))
app.use(errorHandler)

module.exports = app
