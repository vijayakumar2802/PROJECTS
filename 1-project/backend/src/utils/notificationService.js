const { pool } = require('../config/db');

async function createNotification({
  recipientType,
  recipientId = null,
  type,
  title,
  message,
  link = null,
}) {
  try {
    await pool.execute(
      `INSERT INTO notifications (recipient_type, recipient_id, type, title, message, link)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [recipientType, recipientId, type, title, message, link]
    );
  } catch (err) {
    console.warn('[Notification]', err.message);
  }
}

module.exports = { createNotification };
