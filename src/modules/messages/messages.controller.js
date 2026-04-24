const messagesService = require('./messages.service');

const getMyMessages = async (req, res) => {
  try {
    const messages = await messagesService.getMyMessages(req.user.id);
    res.status(200).json({ success: true, messages });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const sendMessage = async (req, res) => {
  try {
    const message = await messagesService.sendMessage(req.user.id, req.body);
    res.status(201).json({ success: true, message: 'Message sent successfully', data: message });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const markAsRead = async (req, res) => {
  try {
    const message = await messagesService.markAsRead(req.user.id, parseInt(req.params.id));
    res.status(200).json({ success: true, message: 'Message marked as read', data: message });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

module.exports = { getMyMessages, sendMessage, markAsRead };