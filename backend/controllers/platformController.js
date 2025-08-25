const Platform = require('../models/Platform');

const getAllPlatforms = async (req, res) => {
  try {
    const platforms = await Platform.getAll();
    res.json(platforms);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching platforms' });
  }
};

const getPlatformById = async (req, res) => {
  try {
    const platform = await Platform.findById(req.params.id);
    if (!platform) {
      return res.status(404).json({ message: 'Platform not found' });
    }
    res.json(platform);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching platform' });
  }
};

const updatePlatform = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const platform = await Platform.update(req.params.id, req.body);
    if (!platform) {
      return res.status(404).json({ message: 'Platform not found' });
    }
    res.json(platform);
  } catch (error) {
    res.status(500).json({ message: 'Error updating platform' });
  }
};

module.exports = {
  getAllPlatforms,
  getPlatformById,
  updatePlatform
};