const express = require('express');
const router  = express.Router();
const { body, validationResult } = require('express-validator');
const { register, login } = require('../controllers/auth');

//middleware to return 400 on validation errors
function handleValidationErrors(req, res, next) {
  const errs = validationResult(req);
  if (!errs.isEmpty()) {
    return res.status(400).json({ errors: errs.array() });
  }
  next();
}

router.post(
  '/register',
  // 1) validations
  body('username').notEmpty().withMessage('Username is required'),
  body('email').isEmail().withMessage('Must be a valid email'),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters'),
  // 2) error handler
  handleValidationErrors,
  // 3) actual controller
  register
);


router.post(
  '/login',
  // allow login by either username or email, but password is required
  body('password').notEmpty().withMessage('Password is required'),
  handleValidationErrors,
  login
);

module.exports = router;