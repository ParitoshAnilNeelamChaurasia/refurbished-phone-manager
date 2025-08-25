const express = require('express');
const {
  getAllPlatforms,
  getPlatformById,
  updatePlatform
} = require('../controllers/platformController');
const { authenticate, isAdmin } = require('../middleware/auth');
const { platformValidationRules, handleValidationErrors } = require('../middleware/validation');

const router = express.Router();

// Apply authentication to all routes
router.use(authenticate);

// GET /api/platforms - Get all platforms
router.get('/', getAllPlatforms);

// GET /api/platforms/:id - Get platform by ID
router.get('/:id', getPlatformById);

// PUT /api/platforms/:id - Update platform
router.put('/:id', isAdmin, platformValidationRules(), handleValidationErrors, updatePlatform);

module.exports = router;