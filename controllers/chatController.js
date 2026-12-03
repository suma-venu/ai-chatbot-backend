
const { GoogleGenAI } = require("@google/genai");
const Conversation = require("../models/Conversation");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const sendMessage = async (req, res) => {
  try {
    const { message, conversationId } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({ message: "Message is required" });
    }

    let conversation;

    if (conversationId) {
      conversation = await Conversation.findOne({
        _id: conversationId,
        user: req.userId,
      });

      if (!conversation) {
        return res.status(404).json({ message: "Conversation not found" });
      }
    } else {
      conversation = await Conversation.create({
        user: req.userId,
        title: message.trim().slice(0, 50),
        messages: [],
      });
    }

    const history = conversation.messages.map((item) => ({
      role: item.role === "assistant" ? "model" : "user",
      parts: [{ text: item.content }],
    }));

    history.push({
      role: "user",
      parts: [{ text: message.trim() }],
    });

   const response = await ai.models.generateContent({
 model: "gemini-3.5-flash-lite",
  contents: history,
});

    const reply = response.text;

    if (!reply) {
      return res.status(502).json({ message: "AI returned an empty response" });
    }

    conversation.messages.push(
      { role: "user", content: message.trim() },
      { role: "assistant", content: reply }
    );

    await conversation.save();

    res.json({
      conversationId: conversation._id,
      title: conversation.title,
      reply,
      messages: conversation.messages,
    });
  } catch (error) {
    console.error("Chat error:", error);
    res.status(500).json({
      message: "Unable to generate AI response. Please try again.",
    });
  }
};

const getConversations = async (req, res) => {
  try {
    const conversations = await Conversation.find({
      user: req.userId,
    })
      .select("title createdAt updatedAt")
      .sort({ updatedAt: -1 });

    res.json(conversations);
  } catch (error) {
    res.status(500).json({ message: "Could not load conversations" });
  }
};

const getConversation = async (req, res) => {
  try {
    const conversation = await Conversation.findOne({
      _id: req.params.id,
      user: req.userId,
    });

    if (!conversation) {
      return res.status(404).json({ message: "Conversation not found" });
    }

    res.json(conversation);
  } catch (error) {
    res.status(500).json({ message: "Could not load conversation" });
  }
};

const deleteConversation = async (req, res) => {
  try {
    const deleted = await Conversation.findOneAndDelete({
      _id: req.params.id,
      user: req.userId,
    });

    if (!deleted) {
      return res.status(404).json({ message: "Conversation not found" });
    }

    res.json({ message: "Conversation deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Could not delete conversation" });
  }
};


const submitFeedback = async (req, res) => {
  try {
    const { messageId, rating, comment = "" } = req.body;

    if (!messageId || !["positive", "negative"].includes(rating)) {
      return res.status(400).json({ message: "Invalid feedback" });
    }

    if (typeof comment !== "string" || comment.length > 500) {
      return res.status(400).json({ message: "Feedback comment is too long" });
    }

    const conversation = await Conversation.findOne({
      _id: req.params.id,
      user: req.userId,
    });

    if (!conversation) {
      return res.status(404).json({ message: "Conversation not found" });
    }

    const message = conversation.messages.id(messageId);

    if (!message || message.role !== "assistant") {
      return res.status(404).json({ message: "AI message not found" });
    }

    message.feedback = rating;
    message.feedbackComment = comment.trim();

    await conversation.save();

    res.json({ message: "Feedback saved successfully" });
  } catch (error) {
    res.status(500).json({ message: "Could not save feedback" });
  }
};


module.exports = {
  sendMessage,
  getConversations,
  getConversation,
  deleteConversation,
  submitFeedback,
};