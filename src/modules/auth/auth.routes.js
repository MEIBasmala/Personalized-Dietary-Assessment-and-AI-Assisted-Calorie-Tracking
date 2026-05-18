const express = require('express');
const router = express.Router();
const authController = require('./auth.controller');
const passport = require('../../config/passport');
const {
  validateRegister,
  validateLogin,
  validateForgotPassword,
  validateResetPassword,
} = require('./auth.validation');
const { protect } = require('../../middleware/auth');

router.post('/register',        validateRegister,       authController.register);
router.post('/login',           validateLogin,          authController.login);
router.post('/forgot-password', validateForgotPassword, authController.forgotPassword);
router.post('/reset-password',  validateResetPassword,  authController.resetPassword);
router.get('/me',               protect,                authController.getMe);

//  Google OAuth 
router.get('/google',
  passport.authenticate('google', {
    scope: ['profile', 'email'],
    session: false
  })
);

router.get('/google/callback',
  passport.authenticate('google', {
    session: false,
    failureRedirect: `${process.env.CLIENT_URL}/login?error=google_failed`
  }),
  (req, res) => {
    const token = jwt.sign(
      { id: req.user.id, role: req.user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );

    res.redirect(
      `${process.env.CLIENT_URL}/auth/callback?token=${token}&role=${req.user.role}`
    );
  }
);

module.exports = router;