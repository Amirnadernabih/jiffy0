const bcrypt = require('bcrypt')
const { User } = require('../models/User')
const { signAccessToken, signRefreshToken, verifyRefreshToken, setRefreshCookie, clearRefreshCookie } = require('../utils/tokens')

async function signup(req, res) {
  const { email, password, name, firstName, lastName } = req.body
  if (!email || !password) return res.status(400).json({ code: 'INVALID_PAYLOAD', message: 'Please provide both email and password.' })
  const existing = await User.findOne({ email })
  if (existing) return res.status(409).json({ code: 'EMAIL_EXISTS', message: 'An account with this email already exists.' })
  const hash = await bcrypt.hash(password, 10)
  const fullName = name || [firstName, lastName].filter(Boolean).join(' ').trim()
  const user = await User.create({ email, name: fullName, firstName, lastName, passwordHash: hash, role: 'user' })
  const accessToken = signAccessToken(user)
  const refreshToken = signRefreshToken(user)
  setRefreshCookie(res, refreshToken)
  res.json({ accessToken, user: { id: user._id.toString(), email: user.email, name: user.name, firstName: user.firstName, lastName: user.lastName, role: user.role } })
}

async function login(req, res) {
  const { email, password } = req.body
  if (!email || !password) return res.status(400).json({ code: 'INVALID_PAYLOAD', message: 'Please provide both email and password.' })
  const user = await User.findOne({ email })
  if (!user) return res.status(401).json({ code: 'INVALID_CREDENTIALS', message: 'The email or password you entered is incorrect.' })
  const ok = await bcrypt.compare(password, user.passwordHash)
  if (!ok) return res.status(401).json({ code: 'INVALID_CREDENTIALS', message: 'The email or password you entered is incorrect.' })
  const accessToken = signAccessToken(user)
  const refreshToken = signRefreshToken(user)
  setRefreshCookie(res, refreshToken)
  res.json({ accessToken, user: { id: user._id.toString(), email: user.email, name: user.name, firstName: user.firstName, lastName: user.lastName, role: user.role } })
}

async function refresh(req, res) {
  const token = req.cookies.refresh
  if (!token) return res.status(401).json({ code: 'SESSION_EXPIRED', message: 'Your session has expired. Please sign in again.' })
  try {
    const payload = verifyRefreshToken(token)
    const user = await User.findById(payload.sub)
    if (!user) return res.status(401).json({ code: 'SESSION_EXPIRED', message: 'Your session has expired. Please sign in again.' })
    if (user.tokenVersion !== payload.v) return res.status(401).json({ code: 'SESSION_EXPIRED', message: 'Your session has expired. Please sign in again.' })
    const accessToken = signAccessToken(user)
    const newRefresh = signRefreshToken(user)
    setRefreshCookie(res, newRefresh)
    res.json({ accessToken })
  } catch (e) {
    res.status(401).json({ code: 'SESSION_EXPIRED', message: 'Your session has expired. Please sign in again.' })
  }
}

async function logout(req, res) {
  const token = req.cookies.refresh
  if (token) {
    try {
      const payload = verifyRefreshToken(token)
      await User.findByIdAndUpdate(payload.sub, { $inc: { tokenVersion: 1 } })
    } catch (e) {}
  }
  clearRefreshCookie(res)
  res.json({ ok: true })
}

async function me(req, res) {
  const user = await User.findById(req.userId)
  if (!user) return res.status(404).json({ error: 'not_found' })
  res.json({ id: user._id.toString(), email: user.email, name: user.name, firstName: user.firstName, lastName: user.lastName, role: user.role })
}

module.exports = { signup, login, refresh, logout, me }
