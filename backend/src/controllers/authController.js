const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('../config');
const { getAdapter } = require('../db/adapters');

async function register(req, res) {
  try {
    const { email, password, name, role = 'student' } = req.body;
    if (!email || !password || !name) {
      return res.status(400).json({ error: 'Email, password and name required' });
    }
    const adapter = getAdapter('users');
    if (!adapter) return res.status(503).json({ error: 'Storage not available' });
    const existing = adapter.findOne((u) => u.email?.toLowerCase() === email.toLowerCase());
    if (existing) return res.status(400).json({ error: 'Email already registered' });
    const hashed = await bcrypt.hash(password, 10);
    const user = adapter.insert({
      email: email.toLowerCase(),
      password: hashed,
      name,
      role: ['student', 'admin', 'mentor', 'recruiter'].includes(role) ? role : 'student',
    });
    const token = jwt.sign(
      { userId: user._id, role: user.role, email: user.email },
      config.jwtSecret,
      { expiresIn: '7d' }
    );
    const { password: _, ...safe } = user;
    res.status(201).json({ user: safe, token });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Registration failed' });
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' });
    const adapter = getAdapter('users');
    if (!adapter) return res.status(503).json({ error: 'Storage not available' });
    const user = adapter.findOne((u) => u.email?.toLowerCase() === email.toLowerCase());
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ error: 'Invalid credentials' });
    const token = jwt.sign(
      { userId: user._id, role: user.role, email: user.email },
      config.jwtSecret,
      { expiresIn: '7d' }
    );
    const { password: _, ...safe } = user;
    res.json({ user: safe, token });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Login failed' });
  }
}

async function me(req, res) {
  const adapter = getAdapter('users');
  const user = adapter ? adapter.findOne((u) => u._id === req.userId) : null;
  if (!user) return res.status(404).json({ error: 'User not found' });
  const { password: _, ...safe } = user;
  res.json(safe);
}

module.exports = { register, login, me };
