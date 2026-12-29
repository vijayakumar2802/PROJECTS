const express = require('express');
const { body } = require('express-validator');
const { handleValidation } = require('../validators/validators');
const { verifyToken } = require('../middleware/auth');
const auth = require('../controllers/authController');

const router = express.Router();

router.post(
  '/register',
  [
    body('full_name').trim().isLength({ min: 2, max: 120 }).withMessage('Full name must be at least 2 characters.'),
    body('email').trim().isEmail().withMessage('Please enter a valid email address.'),
    body('phone').trim().isLength({ min: 8, max: 20 }).withMessage('Please enter a valid phone number.'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters.'),
    body('confirm_password').custom((val, { req }) => {
      if (val !== req.body.password) throw new Error('Passwords do not match.');
      return true;
    }),
  ],
  handleValidation,
  auth.registerUser
);

router.post(
  '/login',
  [
    body('email').trim().isEmail().withMessage('Valid email required.'),
    body('password').notEmpty().withMessage('Password is required.'),
  ],
  handleValidation,
  auth.loginUser
);

router.post(
  '/admin/login',
  [
    body('email').trim().isEmail().withMessage('Valid admin email required.'),
    body('password').notEmpty().withMessage('Password is required.'),
  ],
  handleValidation,
  auth.loginAdmin
);

router.post(
  '/forgot-password',
  [body('email').trim().isEmail().withMessage('Valid email required.')],
  handleValidation,
  auth.forgotPassword
);

router.post(
  '/reset-password',
  [
    body('token').trim().notEmpty().withMessage('Reset token is required.'),
    body('password').isLength({ min: 6 }).withMessage('New password must be at least 6 characters.'),
  ],
  handleValidation,
  auth.resetPassword
);

router.get('/me', verifyToken, auth.getMe);

module.exports = router;
