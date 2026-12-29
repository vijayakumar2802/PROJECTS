const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const { pool } = require('../config/db');
const { signToken } = require('../middleware/auth');
const { createNotification } = require('../utils/notificationService');
const { logActivity } = require('../utils/activityLogger');

// POST /api/auth/register (User Portal ONLY - always enforces USER role)
async function registerUser(req, res, next) {
  try {
    const fullName = String(req.body.full_name || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const phone = String(req.body.phone || '').trim();
    const password = String(req.body.password || '');
    const city = String(req.body.city || '').trim() || null;

    const [existing] = await pool.execute('SELECT id FROM users WHERE email = ? LIMIT 1', [email]);
    if (existing.length) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email address already exists.',
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    // Strictly hardcode role='USER' and status='ACTIVE'; never trust client role input
    const [result] = await pool.execute(
      `INSERT INTO users (full_name, email, phone, password_hash, role, status, city)
       VALUES (?, ?, ?, ?, 'USER', 'ACTIVE', ?)`,
      [fullName, email, phone, passwordHash, city]
    );
    const userId = result.insertId;

    // Notify User & Admin immediately
    await createNotification({
      recipientType: 'USER',
      recipientId: userId,
      type: 'REGISTRATION_SUCCESS',
      title: 'Welcome to RouteVibe!',
      message: `Hi ${fullName}, your account is ready. Explore all 28 Indian States and 8 Union Territories.`,
      link: '/user/dashboard',
    });

    await createNotification({
      recipientType: 'ADMIN',
      recipientId: null,
      type: 'NEW_USER',
      title: 'New User Registered',
      message: `${fullName} (${email} | ${phone}) registered a new RouteVibe account.`,
      link: '/admin/users',
    });

    await logActivity({
      actorType: 'USER',
      actorId: userId,
      actorName: fullName,
      action: 'USER_REGISTERED',
      entityType: 'USER',
      entityId: userId,
      details: `Registered with email ${email}`,
      ipAddress: req.ip,
    });

    const user = {
      id: userId,
      full_name: fullName,
      email,
      phone,
      city,
      role: 'USER',
      status: 'ACTIVE',
    };

    const token = signToken({ id: userId, email, role: 'USER', portal: 'USER' });

    return res.status(201).json({
      success: true,
      message: 'Registration successful! Welcome to RouteVibe.',
      token,
      user,
    });
  } catch (err) {
    return next(err);
  }
}

// POST /api/auth/login (User Portal)
async function loginUser(req, res, next) {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    const [rows] = await pool.execute(
      `SELECT id, full_name, email, phone, city, bio, avatar_url, password_hash, role, status, created_at
       FROM users WHERE email = ? LIMIT 1`,
      [email]
    );

    if (!rows.length) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const userRow = rows[0];
    const match = await bcrypt.compare(password, userRow.password_hash);
    if (!match) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    if (userRow.status !== 'ACTIVE') {
      return res.status(403).json({
        success: false,
        message: 'Your account is currently blocked by an administrator. Please contact support.',
      });
    }

    await pool.execute('UPDATE users SET last_login = NOW() WHERE id = ?', [userRow.id]);

    const user = {
      id: userRow.id,
      full_name: userRow.full_name,
      email: userRow.email,
      phone: userRow.phone,
      city: userRow.city,
      bio: userRow.bio,
      avatar_url: userRow.avatar_url,
      role: 'USER',
      status: userRow.status,
      created_at: userRow.created_at,
    };

    const token = signToken({ id: user.id, email: user.email, role: 'USER', portal: 'USER' });

    return res.json({
      success: true,
      message: `Welcome back, ${user.full_name}!`,
      token,
      user,
    });
  } catch (err) {
    return next(err);
  }
}

// POST /api/auth/admin/login (Separate Admin Portal Login)
async function loginAdmin(req, res, next) {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    const [rows] = await pool.execute(
      `SELECT id, full_name, email, phone, password_hash, role, status
       FROM admins WHERE email = ? LIMIT 1`,
      [email]
    );

    if (!rows.length) {
      return res.status(401).json({ success: false, message: 'Invalid admin credentials.' });
    }

    const adminRow = rows[0];
    const match = await bcrypt.compare(password, adminRow.password_hash);
    if (!match) {
      return res.status(401).json({ success: false, message: 'Invalid admin credentials.' });
    }

    if (adminRow.status !== 'ACTIVE') {
      return res.status(403).json({
        success: false,
        message: 'This admin account is inactive. Contact a Super Admin.',
      });
    }

    await pool.execute('UPDATE admins SET last_login = NOW() WHERE id = ?', [adminRow.id]);

    await logActivity({
      actorType: 'ADMIN',
      actorId: adminRow.id,
      actorName: adminRow.full_name,
      action: 'ADMIN_LOGIN',
      entityType: 'ADMIN',
      entityId: adminRow.id,
      details: 'Signed into Admin Portal',
      ipAddress: req.ip,
    });

    const admin = {
      id: adminRow.id,
      full_name: adminRow.full_name,
      email: adminRow.email,
      phone: adminRow.phone,
      role: adminRow.role,
      status: adminRow.status,
    };

    const token = signToken({ id: admin.id, email: admin.email, role: admin.role, portal: 'ADMIN' });

    return res.json({
      success: true,
      message: 'Admin login successful.',
      token,
      admin,
    });
  } catch (err) {
    return next(err);
  }
}

// POST /api/auth/forgot-password
async function forgotPassword(req, res, next) {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const [rows] = await pool.execute('SELECT id, full_name FROM users WHERE email = ? LIMIT 1', [email]);

    if (rows.length) {
      const rawToken = crypto.randomBytes(24).toString('hex');
      const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
      await pool.execute(
        `INSERT INTO password_resets (user_id, token_hash, expires_at)
         VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 30 MINUTE))`,
        [rows[0].id, tokenHash]
      );
      // In production, email rawToken via SMTP. In local dev/demo, return clear preview token.
      return res.json({
        success: true,
        message: 'Password reset token generated (valid for 30 minutes). Configure SMTP to send emails in production.',
        reset_token_preview: process.env.NODE_ENV === 'production' ? undefined : rawToken,
      });
    }

    return res.json({
      success: true,
      message: 'If an account matches that email, a password reset link has been generated.',
    });
  } catch (err) {
    return next(err);
  }
}

// POST /api/auth/reset-password
async function resetPassword(req, res, next) {
  try {
    const rawToken = String(req.body.token || '').trim();
    const newPassword = String(req.body.password || '');
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');

    const [rows] = await pool.execute(
      `SELECT id, user_id FROM password_resets
       WHERE token_hash = ? AND used_at IS NULL AND expires_at > NOW()
       ORDER BY id DESC LIMIT 1`,
      [tokenHash]
    );
    if (!rows.length) {
      return res.status(400).json({ success: false, message: 'Invalid or expired reset token.' });
    }

    const hash = await bcrypt.hash(newPassword, 10);
    await pool.execute('UPDATE users SET password_hash = ? WHERE id = ?', [hash, rows[0].user_id]);
    await pool.execute('UPDATE password_resets SET used_at = NOW() WHERE id = ?', [rows[0].id]);

    return res.json({
      success: true,
      message: 'Your password has been updated. You can now sign in with your new password.',
    });
  } catch (err) {
    return next(err);
  }
}

// GET /api/auth/me
async function getMe(req, res, next) {
  try {
    if (req.auth.portal === 'ADMIN') {
      const [rows] = await pool.execute(
        'SELECT id, full_name, email, phone, role, status, last_login, created_at FROM admins WHERE id = ? LIMIT 1',
        [req.auth.id]
      );
      if (!rows.length || rows[0].status !== 'ACTIVE') {
        return res.status(401).json({ success: false, message: 'Admin session invalid.' });
      }
      return res.json({ success: true, portal: 'ADMIN', admin: rows[0] });
    }

    const [rows] = await pool.execute(
      'SELECT id, full_name, email, phone, city, bio, avatar_url, role, status, last_login, created_at FROM users WHERE id = ? LIMIT 1',
      [req.auth.id]
    );
    if (!rows.length || rows[0].status !== 'ACTIVE') {
      return res.status(401).json({ success: false, message: 'User session invalid or account blocked.' });
    }
    return res.json({ success: true, portal: 'USER', user: rows[0] });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  registerUser,
  loginUser,
  loginAdmin,
  forgotPassword,
  resetPassword,
  getMe,
};
