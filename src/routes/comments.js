const express = require('express');
const router     = express.Router({ mergeParams: true });
const { body, validationResult } = require('express-validator');
const authenticate              = require('../middleware/auth');
const ctrl                      = require('../controllers/comment');


function handleValidationErrors(req, res, next) {
    const errs = validationResult(req);
    if (!errs.isEmpty()) {
      return res.status(400).json({ errors: errs.array() });
    }
    next();
}
  

router.get(   '/',      ctrl.getAllComments);
router.get(   '/:id',   ctrl.getCommentById);

router.post(
  '/',    
  authenticate,
  body('text').notEmpty().withMessage('Text is required'),
  handleValidationErrors,
  ctrl.createComment
)

router.put(  
    '/:id',
    authenticate,
    body('text').notEmpty().withMessage('Text is required'),
    handleValidationErrors,
    ctrl.updateComment
);

router.delete('/:id',   authenticate, ctrl.deleteComment);

module.exports = router;
