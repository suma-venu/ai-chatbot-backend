
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  sendMessage,
  getConversations,
  getConversation,
  deleteConversation,
  submitFeedback,
} = require("../controllers/chatController");

router.post("/send", protect, sendMessage);
router.get("/history", protect, getConversations);
router.get("/:id", protect, getConversation);
router.delete("/:id", protect, deleteConversation);
router.post("/:id/feedback", protect, submitFeedback);

module.exports = router;
