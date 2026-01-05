const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  googleId: { type: String, required: true, unique: true },
  createdAt: { type: Date, default: Date.now },
  password: { type: String, required: false, select: false }
});

module.exports = mongoose.model('User', UserSchema); 