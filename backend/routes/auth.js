const express = require('express');
const { login, register, getUsers } = require('../controllers/authController');
const { authenticate, isAdmin } = require('../middleware/auth');

const router = express.Router();

router.post('/login', login);
router.post('/register', register);
router.get('/users', authenticate, isAdmin, getUsers);

module.exports = router;