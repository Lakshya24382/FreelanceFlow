const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name:         { type: String, required: true },
  email:        { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  defaultRate:  { type: Number, default: 0 },
  role:         { type: String, enum: ['freelancer', 'client'], default: 'freelancer' },
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
