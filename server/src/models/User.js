const mongoose = require('mongoose')

const UserSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, index: true },
    name: { type: String },
    firstName: { type: String },
    lastName: { type: String },
    role: { type: String, enum: ['user', 'admin', 'professional'], default: 'user' },
    passwordHash: { type: String, required: true },
    emailVerified: { type: Boolean, default: false },
    tokenVersion: { type: Number, default: 0 },
  },
  { timestamps: true }
)

const User = mongoose.model('User', UserSchema)

module.exports = { User }
