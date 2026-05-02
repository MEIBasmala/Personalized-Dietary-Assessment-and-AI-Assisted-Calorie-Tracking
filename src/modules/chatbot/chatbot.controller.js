const chatbotService = require('./chatbot.service');

const chat = async (req, res) => {
  try {
    const { message, history } = req.body;
    await chatbotService.chat(
      req.user.id,
      message,
      history || [],
      res          // ← نبعث res للـ service
    );
  } catch (error) {
    if (!res.headersSent) {
      res.status(400).json({ success: false, message: error.message });
    }
  }
};

module.exports = { chat };