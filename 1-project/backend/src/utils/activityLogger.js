const { pool } = require('../config/db');

async function logActivity({
  actorType = 'ADMIN',
  actorId = null,
  actorName = null,
  action,
  entityType,
  entityId = null,
  details = null,
  ipAddress = null,
}) {
  try {
    await pool.execute(
      `INSERT INTO activity_logs (actor_type, actor_id, actor_name, action, entity_type, entity_id, details, ip_address)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [actorType, actorId, actorName, action, entityType, entityId, details, ipAddress]
    );
  } catch (err) {
    console.warn('[ActivityLog]', err.message);
  }
}

module.exports = { logActivity };
