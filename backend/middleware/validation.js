const { body, validationResult } = require('express-validator');

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

const phoneValidationRules = () => {
  return [
    body('model').notEmpty().withMessage('Model is required'),
    body('brand').notEmpty().withMessage('Brand is required'),
    body('condition').isIn(['New', 'Good', 'Usable', 'Scrap']).withMessage('Invalid condition'),
    body('stock').isInt({ min: 0 }).withMessage('Stock must be a non-negative integer'),
    body('basePrice').isFloat({ min: 0 }).withMessage('Base price must be a positive number')
  ];
};

const platformValidationRules = () => {
  return [
    body('name').notEmpty().withMessage('Platform name is required'),
    body('feeStructure.type').isIn(['percentage', 'fixed', 'mixed']).withMessage('Invalid fee structure type'),
    body('feeStructure.percentage').optional().isFloat({ min: 0, max: 100 }).withMessage('Percentage must be between 0 and 100'),
    body('feeStructure.fixed').optional().isFloat({ min: 0 }).withMessage('Fixed fee must be a positive number')
  ];
};

module.exports = {
  handleValidationErrors,
  phoneValidationRules,
  platformValidationRules
};