
const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  role: {
    type: String,
    enum: ['user', 'assistant'],
    required: true,
  },
  content: {
    type: String,
    required: true,
    maxlength: 12000,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  feedback: {
    type: String,
    enum: ['positive', 'negative', null],
    default: null,
  },
  feedbackComment: {
    type: String,
    default: '',
    maxlength: 500,
  },
});

const conversationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  title: {
    type: String,
    default: 'New Chat',
    maxlength: 80,
  },
  category: {
    type: String,
    enum: [
      'diet',
      'education',
      'fitness',
      'travel',
      'general',
      'professional',
      'creative',
      'technical',
    ],
    default: 'diet',
    index: true,
  },
  messages: [messageSchema],
}, { timestamps: true });

conversationSchema.index({ user: 1, updatedAt: -1 });

module.exports = mongoose.model('Conversation', conversationSchema);
