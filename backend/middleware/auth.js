const jwt = require('jsonwebtoken');
const { ObjectId } = require('../database');

module.exports = function(req, res, next) {
  // Prefer Authorization header (Bearer token), fallback to cookie
  let token = null;
  const authHeader = req.header('Authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.replace('Bearer ', '');
  } else if (req.cookies?.token) {
    token = req.cookies.token;
  }
  if (!token) {
    return res.status(401).json({ error: 'No token, unauthorized' });
  }
  try {
    const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-key-change-in-production';
    const payload = jwt.verify(token, JWT_SECRET);
    req.userId = payload.id;
    next();
  } catch (e) {
    return res.status(401).json({ error: 'Token invalid' });
  }
};
