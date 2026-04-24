const express = require('express');
const router = express.Router();
const usersController = require('./users.controller');
const { validateUpdateProfile, validateChangePassword } = require('./users.validation');
const { protect } = require('../../middleware/auth');

router.get('/profile',          protect, usersController.getProfile);
router.put('/profile',          protect, validateUpdateProfile, usersController.updateProfile);
router.put('/change-password',  protect, validateChangePassword, usersController.changePassword);

module.exports = router;