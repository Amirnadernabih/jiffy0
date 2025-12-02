const jwt = require('jsonwebtoken')

function signAccessToken(user) {
  return jwt.sign({ sub: user._id.toString(), role: user.role }, process.env.ACCESS_TOKEN_SECRET, { expiresIn: '15m' })
}

function signRefreshToken(user) {
  return jwt.sign({ sub: user._id.toString(), v: user.tokenVersion }, process.env.REFRESH_TOKEN_SECRET, { expiresIn: '7d' })
}

function verifyAccessToken(token) {
  return jwt.verify(token, process.env.ACCESS_TOKEN_SECRET)
}

function verifyRefreshToken(token) {
  return jwt.verify(token, process.env.REFRESH_TOKEN_SECRET)
}

function setRefreshCookie(res, token) {
  const isProd = process.env.NODE_ENV === 'production'
  res.cookie('refresh', token, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    path: '/auth/refresh',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  })
}

function clearRefreshCookie(res) {
  const isProd = process.env.NODE_ENV === 'production'
  res.clearCookie('refresh', {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    path: '/auth/refresh',
  })
}

module.exports = { signAccessToken, signRefreshToken, verifyAccessToken, verifyRefreshToken, setRefreshCookie, clearRefreshCookie }
