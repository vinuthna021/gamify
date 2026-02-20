const jwt = require('jsonwebtoken');
const config = require('../config');
const { getAdapter } = require('../db/adapters');

function auth(req, res, next) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  try {
    const decoded = jwt.verify(token, config.jwtSecret);
    req.userId = decoded.userId;
    req.userRole = decoded.role;
    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.userRole || !roles.includes(req.userRole)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }
    next();
  };
}

async function attachUser(req, res, next) {
  if (!req.userId) return next();
  const adapter = getAdapter('users');
  if (adapter) {
    const user = adapter.findOne((u) => u._id === req.userId);
    if (user) req.userDoc = user;
  }
  next();
}

module.exports = { auth, requireRole, attachUser };
