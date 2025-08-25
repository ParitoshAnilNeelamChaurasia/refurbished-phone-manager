const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// In-memory storage for users (in real app, use database)
let users = [
  {
    id: 1,
    username: 'admin',
    password: '$2a$10$ExampleHashedPassword', // "password" hashed
    role: 'admin'
  }
];

const login = async (req, res) => {
  const { username, password } = req.body;

  // Input validation
  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password are required' });
  }

  // Find user
  const user = users.find(u => u.username === username);
  if (!user) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  // In a real app, we would verify the hashed password
  // For demo purposes, we'll use a simple check
  if (password !== 'password' && user.username === 'admin') {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  // Create token
  const token = jwt.sign(
    { id: user.id, username: user.username, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );

  res.json({
    token,
    user: {
      id: user.id,
      username: user.username,
      role: user.role
    }
  });
};

const register = async (req, res) => {
  const { username, password, role = 'user' } = req.body;

  // Input validation
  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password are required' });
  }

  // Check if user already exists
  if (users.find(u => u.username === username)) {
    return res.status(400).json({ message: 'Username already exists' });
  }

  // In a real app, we would hash the password
  // For demo purposes, we'll store it plain text (not secure for production!)
  const newUser = {
    id: users.length + 1,
    username,
    password, // In real app: await bcrypt.hash(password, 10)
    role
  };

  users.push(newUser);

  // Create token
  const token = jwt.sign(
    { id: newUser.id, username: newUser.username, role: newUser.role },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );

  res.status(201).json({
    token,
    user: {
      id: newUser.id,
      username: newUser.username,
      role: newUser.role
    },
    message: 'User registered successfully'
  });
};

const getUsers = (req, res) => {
  // Return users without passwords
  const usersWithoutPasswords = users.map(({ password, ...user }) => user);
  res.json(usersWithoutPasswords);
};

module.exports = { login, register, getUsers };