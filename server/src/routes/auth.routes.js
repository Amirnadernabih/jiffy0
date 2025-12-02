const express = require('express')
const { signup, login, refresh, logout, me } = require('../controllers/auth.controller')
const authGuard = require('../middleware/authGuard')

const router = express.Router()

router.post('/signup', signup)
router.post('/login', login)
router.post('/refresh', refresh)
router.post('/logout', logout)
router.get('/me', authGuard, me)

module.exports = router
