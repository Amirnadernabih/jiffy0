const { verifyAccessToken } = require('../utils/tokens')

function authGuard(req, res, next) {
  const header = req.headers.authorization || ''
  const parts = header.split(' ')
  if (parts.length === 2 && parts[0] === 'Bearer') {
    try {
      const payload = verifyAccessToken(parts[1])
      req.userId = payload.sub
      req.userRole = payload.role
      return next()
    } catch (e) {}
  }
  res.status(401).json({ error: 'unauthorized' })
}

module.exports = authGuard
