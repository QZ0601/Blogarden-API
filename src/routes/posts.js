const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/post');
const commentRoutes = require('./comments');
const authenticate = require('../middleware/auth');
const { body, query, validationResult } = require('express-validator');

function handleValidationErrors(req, res, next) {
    const errs = validationResult(req);
    if (!errs.isEmpty()) {
      return res.status(400).json({ errors: errs.array() });
    }
    next();
}

router.get(
  '/',
  // validate that ?page and ?limit, if present, are positive integers
  query('page')
    .optional()
    .isInt({ min: 1 })
    .toInt()
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1 })
    .toInt()
    .withMessage('Limit must be a positive integer'),
  query('search')
    .optional()
    .isString().withMessage('Search must be text'),
  handleValidationErrors,
  ctrl.getAllPosts
);

router.get(   '/:id',   ctrl.getPostById);


router.post(
    '/',
  authenticate,
  body('title').notEmpty().withMessage('Title is required'),
  body('body').notEmpty().withMessage('Body is required'),
  handleValidationErrors,
  ctrl.createPost
);

router.put(
  '/:id',
  authenticate,
  body('title').optional().notEmpty().withMessage('Title cannot be empty'),
  body('body').optional().notEmpty().withMessage('Body cannot be empty'),
  handleValidationErrors,
  ctrl.updatePost
);

router.delete('/:id',   authenticate, ctrl.deletePost);

router.use('/:postId/comments', commentRoutes);

module.exports = router;
