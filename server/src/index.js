require('dotenv').config()
const app = require('./app')
const mongoose = require('mongoose')

const PORT = process.env.PORT || 5000
const MONGO_URI = process.env.MONGO_URI

async function start() {
  await mongoose.connect(MONGO_URI)
  const { User } = require('./models/User')
  await User.syncIndexes()
  app.listen(PORT, () => {})
}

start().catch((err) => {
  console.error(err && err.message ? err.message : err)
  process.exit(1)
})
