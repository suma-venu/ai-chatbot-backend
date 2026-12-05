const mongoose = require('mongoose');
const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
  password: { type: String, required: true },
  settings: {
    chatbotName: { type: String, default: 'AI Assistant', maxlength: 40 },
    theme: { type: String, enum: ['dark', 'light'], default: 'dark' },
  },
}, { timestamps: true });
module.exports = mongoose.model('User', userSchema);
