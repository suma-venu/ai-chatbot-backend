const User = require('../models/User');
const Conversation = require('../models/Conversation');
const isAdminEmail = (email) => (process.env.ADMIN_EMAILS || '').split(',').map(x => x.trim().toLowerCase()).filter(Boolean).includes(String(email || '').toLowerCase());
const getAnalytics = async (req, res) => {
  if (!isAdminEmail(req.userEmail)) return res.status(403).json({ message: 'Admin access required' });
  try {
    const [users, conversations, messageAgg, feedbackAgg, recentUsers] = await Promise.all([
      User.countDocuments(), Conversation.countDocuments(),
      Conversation.aggregate([{ $project: { count: { $size: '$messages' } } }, { $group: { _id: null, total: { $sum: '$count' } } }]),
      Conversation.aggregate([{ $unwind: '$messages' }, { $match: { 'messages.feedback': { $in: ['positive', 'negative'] } } }, { $group: { _id: '$messages.feedback', count: { $sum: 1 } } }]),
      User.find().select('name email createdAt').sort({ createdAt: -1 }).limit(10),
    ]);
    res.json({ users, conversations, messages: messageAgg[0]?.total || 0, feedback: feedbackAgg, recentUsers });
  } catch (error) { res.status(500).json({ message: 'Could not load analytics' }); }
};
module.exports = { getAnalytics, isAdminEmail };
