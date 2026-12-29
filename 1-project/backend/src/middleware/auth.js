const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');

const JWT_SECRET = process.env.JWT_SECRET || 'routevibe_dev_secret_change_me';

function signToken(payload) {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

async function verifyToken(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Authentication required. Please log in.' });
    }
    const token = authHeader.slice(7);
    const decoded = jwt.verify(token, JWT_SECRET);
    req.auth = decoded;
    return next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid or expired session. Please log in again.' });
  }
}

async function requireUser(req, res, next) {
  try {
    if (!req.auth || req.auth.portal !== 'USER' || req.auth.role !== 'USER') {
      return res.status(403).json({ success: false, message: 'User portal access required.' });
    }
    const [rows] = await pool.execute(
      'SELECT id, full_name, email, phone, role, status FROM users WHERE id = ? LIMIT 1',
      [req.auth.id]
    );
    if (!rows.length) {
      return res.status(401).json({ success: false, message: 'Account not found.' });
    }
    if (rows[0].status !== 'ACTIVE') {
      return res.status(403).json({
        success: false,
        message: 'Your account has been blocked by an administrator. Please contact support.',
      });
    }
    req.user = rows[0];
    return next();
  } catch (err) {
    return next(err);
  }
}

async function requireAdmin(req, res, next) {
  try {
    if (
      !req.auth ||
      req.auth.portal !== 'ADMIN' ||
      !['SUPER_ADMIN', 'ADMIN', 'MODERATOR'].includes(req.auth.role)
    ) {
      return res.status(403).json({ success: false, message: 'Authorized admin access required.' });
    }
    const [rows] = await pool.execute(
      'SELECT id, full_name, email, phone, role, status FROM admins WHERE id = ? LIMIT 1',
      [req.auth.id]
    );
    if (!rows.length || rows[0].status !== 'ACTIVE') {
      return res.status(403).json({ success: false, message: 'Admin account inactive or not found.' });
    }
    req.admin = rows[0];
    return next();
  } catch (err) {
    return next(err);
  }
}

function requireSuperAdmin(req, res, next) {
  if (!req.admin || req.admin.role !== 'SUPER_ADMIN') {
    return res.status(403).json({ success: false, message: 'Super Admin privileges required.' });
  }
  return next();
}

async function optionalAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) return next();
  try {
    const decoded = jwt.verify(authHeader.slice(7), JWT_SECRET);
    req.auth = decoded;
  } catch {
    req.auth = null;
  }
  return next();
}

module.exports = {
  signToken,
  verifyToken,
  requireUser,
  requireAdmin,
  requireSuperAdmin,
  optionalAuth,
};
