const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
const cookieParser = require('cookie-parser')
const rateLimit = require('express-rate-limit')

const app = express()

app.disable('x-powered-by')
app.use(helmet())
app.use(express.json())
app.use(cookieParser())

const origins = (process.env.CLIENT_URL || 'http://localhost:5173').split(',')
app.use(
  cors({
    origin: function (o, cb) {
      if (!o) return cb(null, true)
      if (origins.includes(o)) return cb(null, true)
      cb(null, false)
    },
    credentials: true,
  })
)

const authLimiter = rateLimit({ windowMs: 60 * 1000, limit: 30 })

const authRoutes = require('./routes/auth.routes')
app.use('/auth', authLimiter, authRoutes)

app.get('/health', (req, res) => {
  res.json({ ok: true })
})

module.exports = app
