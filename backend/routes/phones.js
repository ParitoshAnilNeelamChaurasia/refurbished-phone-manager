const express = require('express');
const multer = require('multer');
const csv = require('csv-parser');
const fs = require('fs');
const {
  getAllPhones,
  getPhoneById,
  createPhone,
  updatePhone,
  deletePhone,
  listOnPlatform
} = require('../controllers/phoneController');
const { authenticate, isAdmin } = require('../middleware/auth');
const { phoneValidationRules, handleValidationErrors } = require('../middleware/validation');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({ storage });

// Apply authentication to all routes
router.use(authenticate);

// GET /api/phones - Get all phones
router.get('/', getAllPhones);

// GET /api/phones/:id - Get phone by ID
router.get('/:id', getPhoneById);

// POST /api/phones - Create new phone
router.post('/', isAdmin, phoneValidationRules(), handleValidationErrors, createPhone);

// PUT /api/phones/:id - Update phone
router.put('/:id', isAdmin, phoneValidationRules(), handleValidationErrors, updatePhone);

// DELETE /api/phones/:id - Delete phone
router.delete('/:id', isAdmin, deletePhone);

// POST /api/phones/:phoneId/list/:platformId - List phone on platform
router.post('/:phoneId/list/:platformId', isAdmin, listOnPlatform);

// POST /api/phones/upload - Bulk upload phones via CSV
router.post('/upload', isAdmin, upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No file uploaded' });
  }

  const results = [];
  const errors = [];

  fs.createReadStream(req.file.path)
    .pipe(csv())
    .on('data', (data) => {
      // Validate required fields
      if (!data.model || !data.brand || !data.condition || !data.stock || !data.basePrice) {
        errors.push({ row: results.length + 1, error: 'Missing required fields' });
        return;
      }

      // Validate condition
      const validConditions = ['New', 'Good', 'Usable', 'Scrap'];
      if (!validConditions.includes(data.condition)) {
        errors.push({ 
          row: results.length + 1, 
          error: `Invalid condition: ${data.condition}. Must be one of: ${validConditions.join(', ')}` 
        });
        return;
      }

      // Validate stock
      if (isNaN(data.stock) || parseInt(data.stock) < 0) {
        errors.push({ row: results.length + 1, error: 'Stock must be a non-negative integer' });
        return;
      }

      // Validate basePrice
      if (isNaN(data.basePrice) || parseFloat(data.basePrice) <= 0) {
        errors.push({ row: results.length + 1, error: 'Base price must be a positive number' });
        return;
      }

      results.push({
        model: data.model,
        brand: data.brand,
        condition: data.condition,
        specifications: {
          storage: data.storage || '',
          color: data.color || '',
          ram: data.ram || ''
        },
        stock: parseInt(data.stock),
        basePrice: parseFloat(data.basePrice),
        tags: data.tags ? data.tags.split(',') : []
      });
    })
    .on('end', async () => {
      // Clean up uploaded file
      fs.unlinkSync(req.file.path);

      if (errors.length > 0) {
        return res.status(400).json({ 
          message: 'Some rows have errors', 
          errors,
          successfulRows: results.length
        });
      }

      // Save all phones
      try {
        const phones = await Phone.getAll();
        const newPhones = results.map(phoneData => ({
          id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
          ...phoneData,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }));

        phones.push(...newPhones);
        await Phone.saveAll(phones);

        res.json({ 
          message: `Successfully uploaded ${results.length} phones`,
          phones: newPhones
        });
      } catch (error) {
        res.status(500).json({ message: 'Error saving phones' });
      }
    });
});

module.exports = router;