const Phone = require('../models/Phone');
const Platform = require('../models/Platform');
const { validationResult } = require('express-validator');

const calculatePlatformPrice = (basePrice, feeStructure) => {
  let platformPrice = basePrice;
  
  if (feeStructure.type === 'percentage') {
    platformPrice += basePrice * (feeStructure.percentage / 100);
  } else if (feeStructure.type === 'fixed') {
    platformPrice += feeStructure.fixed;
  } else if (feeStructure.type === 'mixed') {
    platformPrice += basePrice * (feeStructure.percentage / 100) + feeStructure.fixed;
  }
  
  return Math.round(platformPrice * 100) / 100; // Round to 2 decimal places
};

const getAllPhones = async (req, res) => {
  try {
    const phones = await Phone.getAll();
    res.json(phones);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching phones' });
  }
};

const getPhoneById = async (req, res) => {
  try {
    const phone = await Phone.findById(req.params.id);
    if (!phone) {
      return res.status(404).json({ message: 'Phone not found' });
    }
    res.json(phone);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching phone' });
  }
};

const createPhone = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    console.log('Creating phone with data:', req.body);
    const phone = await Phone.create(req.body);
    console.log('Phone created successfully:', phone);
    res.status(201).json(phone);
  } catch (error) {
    console.error('Error creating phone:', error);
    res.status(500).json({ message: 'Error creating phone', error: error.message });
  }
};

const updatePhone = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const phone = await Phone.update(req.params.id, req.body);
    if (!phone) {
      return res.status(404).json({ message: 'Phone not found' });
    }
    res.json(phone);
  } catch (error) {
    res.status(500).json({ message: 'Error updating phone' });
  }
};

const deletePhone = async (req, res) => {
  try {
    const deleted = await Phone.delete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Phone not found' });
    }
    res.json({ message: 'Phone deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting phone' });
  }
};

const listOnPlatform = async (req, res) => {
  try {
    const phone = await Phone.findById(req.params.phoneId);
    if (!phone) {
      return res.status(404).json({ message: 'Phone not found' });
    }

    const platform = await Platform.findById(req.params.platformId);
    if (!platform) {
      return res.status(404).json({ message: 'Platform not found' });
    }

    // Check if phone is in stock
    if (phone.stock <= 0) {
      return res.status(400).json({ message: 'Cannot list out-of-stock phone' });
    }

    // Check if platform supports the phone's condition
    const platformCondition = platform.conditionMapping[phone.condition];
    if (!platformCondition) {
      return res.status(400).json({ 
        message: `Platform does not support phones with condition: ${phone.condition}` 
      });
    }

    // Calculate platform price
    const platformPrice = calculatePlatformPrice(phone.basePrice, platform.feeStructure);

    // Check if profitable (for platform Y with fixed fee)
    if (platform.name === 'Y' && phone.basePrice < 20) {
      return res.status(400).json({ 
        message: 'Phone not profitable on this platform due to high fees' 
      });
    }

    // Simulate listing (in a real app, this would call the platform's API)
    const listing = {
      phoneId: phone.id,
      platformId: platform.id,
      listedPrice: platformPrice,
      platformCondition,
      listedAt: new Date().toISOString(),
      status: 'listed'
    };

    res.json({ 
      message: `Phone listed successfully on platform ${platform.name}`,
      listing
    });
  } catch (error) {
    res.status(500).json({ message: 'Error listing phone on platform' });
  }
};

module.exports = {
  getAllPhones,
  getPhoneById,
  createPhone,
  updatePhone,
  deletePhone,
  listOnPlatform
};