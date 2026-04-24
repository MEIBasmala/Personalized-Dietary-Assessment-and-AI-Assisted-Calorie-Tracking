const validateSendMessage = (req, res, next) => {
  const { receiverId, content } = req.body;

  if (!receiverId || isNaN(receiverId)) {
    return res.status(400).json({ success: false, message: 'Valid receiver ID is required' });
  }

  if (!content || content.trim() === '') {
    return res.status(400).json({ success: false, message: 'Message content is required' });
  }

  if (content.length > 1000) {
    return res.status(400).json({ success: false, message: 'Message too long (max 1000 chars)' });
  }

  next();
};

module.exports = { validateSendMessage };