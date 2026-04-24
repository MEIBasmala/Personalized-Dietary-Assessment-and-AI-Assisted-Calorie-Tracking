const express = require('express');
const router = express.Router();
const messagesController = require('./messages.controller');
const { validateSendMessage } = require('./messages.validation');
const { protect, authorize } = require('../../middleware/auth');

router.get('/my',         protect, authorize('PATIENT'), messagesController.getMyMessages);
router.post('/',          protect, authorize('PATIENT'), validateSendMessage, messagesController.sendMessage);
router.put('/:id/read',   protect, authorize('PATIENT'), messagesController.markAsRead);

module.exports = router;