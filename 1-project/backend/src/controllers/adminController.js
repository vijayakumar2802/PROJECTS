const bcrypt = require('bcryptjs');
const { pool } = require('../config/db');
const { slugify, parseJsonSafe } = require('../utils/routeMath');
const { logActivity } = require('../utils/activityLogger');
const { createNotification } = require('../utils/notificationService');
const { attachStops } = require('./tripController');

// ==================== DASHBOARD ====================
async function getDashboardStats(_req, res, next) {
  try {
    const [[stats]] = await pool.query(`
      SELECT
        (SELECT COUNT(*) FROM users) AS total_users,
        (SELECT COUNT(*) FROM users WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)) AS new_users,
        (SELECT COUNT(*) FROM users WHERE status = 'ACTIVE') AS active_users,
        (SELECT COUNT(*) FROM users WHERE status = 'BLOCKED') AS blocked_users,
        (SELECT COUNT(*) FROM bike_trips) AS total_bike_trips,
        (SELECT COUNT(*) FROM car_trips) AS total_car_trips,
        (SELECT COUNT(*) FROM states) AS total_states,
        (SELECT COUNT(*) FROM destinations) AS total_destinations,
        (SELECT COUNT(*) FROM hotels) AS total_hotels,
        (SELECT COUNT(*) FROM rooms) AS total_rooms,
        (SELECT COUNT(*) FROM bookings) AS total_bookings,
        (SELECT COUNT(*) FROM bookings WHERE status = 'PENDING') AS pending_bookings,
        (SELECT COUNT(*) FROM bookings WHERE status = 'CONFIRMED') AS confirmed_bookings,
        (SELECT COUNT(*) FROM bookings WHERE status = 'CANCELLED') AS cancelled_bookings,
        (SELECT COUNT(*) FROM reviews) AS total_reviews,
        (SELECT COUNT(*) FROM notifications WHERE recipient_type = 'ADMIN' AND is_read = 0) AS unread_notifications
    `);

    const [recentUsers] = await pool.query(
      `SELECT id, full_name, email, phone, city, status, created_at, last_login
       FROM users ORDER BY created_at DESC LIMIT 6`
    );
    const [recentBookings] = await pool.query(
      `SELECT b.id, b.booking_ref, b.guest_name, b.check_in, b.check_out, b.total_amount, b.status, b.created_at,
        h.name AS hotel_name, r.room_type
       FROM bookings b
       JOIN hotels h ON h.id = b.hotel_id
       JOIN rooms r ON r.id = b.room_id
       ORDER BY b.created_at DESC LIMIT 6`
    );
    const [recentActivity] = await pool.query(
      'SELECT * FROM activity_logs ORDER BY created_at DESC LIMIT 8'
    );

    return res.json({ success: true, stats, recentUsers, recentBookings, recentActivity });
  } catch (err) {
    return next(err);
  }
}

// ==================== IMAGE UPLOAD ====================
function handleImageUpload(req, res) {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No image file uploaded.' });
  }
  const url = `/uploads/${req.file.filename}`;
  return res.status(201).json({ success: true, url, filename: req.file.filename });
}

// ==================== USER MANAGEMENT ====================
async function listUsers(req, res, next) {
  try {
    const {
      search = '',
      status = '',
      sort = 'created_at',
      order = 'DESC',
      page = 1,
      limit = 15,
    } = req.query;

    const where = ['1=1'];
    const params = [];
    if (search) {
      where.push('(u.full_name LIKE ? OR u.email LIKE ? OR u.phone LIKE ?)');
      const q = `%${search}%`;
      params.push(q, q, q);
    }
    if (['ACTIVE', 'BLOCKED'].includes(status)) {
      where.push('u.status = ?');
      params.push(status);
    }

    const sortMap = {
      created_at: 'u.created_at',
      full_name: 'u.full_name',
      last_login: 'u.last_login',
      status: 'u.status',
      id: 'u.id',
    };
    const safeSort = sortMap[sort] || 'u.created_at';
    const safeOrder = String(order).toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
    const pageNum = Math.max(1, Number(page) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(limit) || 15));
    const offset = (pageNum - 1) * pageSize;

    const [[{ total }]] = await pool.execute(
      `SELECT COUNT(*) AS total FROM users u WHERE ${where.join(' AND ')}`,
      params
    );

    // NEVER select password_hash
    const [rows] = await pool.execute(
      `SELECT u.id, u.full_name, u.email, u.phone, u.city, u.bio, u.role, u.status, u.last_login, u.created_at,
        ((SELECT COUNT(*) FROM bike_trips bt WHERE bt.user_id = u.id) +
         (SELECT COUNT(*) FROM car_trips ct WHERE ct.user_id = u.id)) AS total_trips,
        (SELECT COUNT(*) FROM bike_trips bt WHERE bt.user_id = u.id) AS bike_trips,
        (SELECT COUNT(*) FROM car_trips ct WHERE ct.user_id = u.id) AS car_trips,
        (SELECT COUNT(*) FROM bookings b WHERE b.user_id = u.id) AS total_bookings
       FROM users u
       WHERE ${where.join(' AND ')}
       ORDER BY ${safeSort} ${safeOrder}
       LIMIT ${pageSize} OFFSET ${offset}`,
      params
    );

    return res.json({
      success: true,
      users: rows,
      pagination: { page: pageNum, limit: pageSize, total, pages: Math.ceil(total / pageSize) || 1 },
    });
  } catch (err) {
    return next(err);
  }
}

async function getUserDetail(req, res, next) {
  try {
    const uid = Number(req.params.id);
    const [rows] = await pool.execute(
      `SELECT id, full_name, email, phone, city, bio, role, status, last_login, created_at
       FROM users WHERE id = ? LIMIT 1`,
      [uid]
    );
    if (!rows.length) return res.status(404).json({ success: false, message: 'User not found.' });

    const [bikeTrips] = await pool.execute('SELECT * FROM bike_trips WHERE user_id = ? ORDER BY created_at DESC', [uid]);
    const [carTrips] = await pool.execute('SELECT * FROM car_trips WHERE user_id = ? ORDER BY created_at DESC', [uid]);
    const [bookings] = await pool.execute(
      `SELECT b.*, h.name AS hotel_name, r.room_type
       FROM bookings b JOIN hotels h ON h.id = b.hotel_id JOIN rooms r ON r.id = b.room_id
       WHERE b.user_id = ? ORDER BY b.created_at DESC`,
      [uid]
    );
    return res.json({ success: true, user: rows[0], bikeTrips, carTrips, bookings });
  } catch (err) {
    return next(err);
  }
}

async function updateUser(req, res, next) {
  try {
    const uid = Number(req.params.id);
    const { full_name, email, phone, city, status } = req.body;
    const safeStatus = ['ACTIVE', 'BLOCKED'].includes(status) ? status : 'ACTIVE';
    await pool.execute(
      'UPDATE users SET full_name=?, email=?, phone=?, city=?, status=? WHERE id=?',
      [String(full_name).trim(), String(email).trim().toLowerCase(), String(phone).trim(), city || null, safeStatus, uid]
    );
    await logActivity({
      actorType: 'ADMIN',
      actorId: req.admin.id,
      actorName: req.admin.full_name,
      action: 'UPDATE_USER',
      entityType: 'USER',
      entityId: uid,
      details: `Updated user details/status (${safeStatus})`,
      ipAddress: req.ip,
    });
    return res.json({ success: true, message: 'User updated successfully.' });
  } catch (err) {
    return next(err);
  }
}

async function setUserStatus(req, res, next) {
  try {
    const uid = Number(req.params.id);
    const status = req.body.status === 'BLOCKED' ? 'BLOCKED' : 'ACTIVE';
    await pool.execute('UPDATE users SET status = ? WHERE id = ?', [status, uid]);
    await logActivity({
      actorType: 'ADMIN',
      actorId: req.admin.id,
      actorName: req.admin.full_name,
      action: status === 'BLOCKED' ? 'BLOCK_USER' : 'ACTIVATE_USER',
      entityType: 'USER',
      entityId: uid,
      details: `Set user status to ${status}`,
      ipAddress: req.ip,
    });
    return res.json({ success: true, message: `User account ${status === 'BLOCKED' ? 'blocked' : 'activated'}.` });
  } catch (err) {
    return next(err);
  }
}

async function deleteUser(req, res, next) {
  try {
    const uid = Number(req.params.id);
    await pool.execute('DELETE FROM users WHERE id = ?', [uid]);
    await logActivity({
      actorType: 'ADMIN',
      actorId: req.admin.id,
      actorName: req.admin.full_name,
      action: 'DELETE_USER',
      entityType: 'USER',
      entityId: uid,
      details: 'Deleted user account',
      ipAddress: req.ip,
    });
    return res.json({ success: true, message: 'User deleted permanently.' });
  } catch (err) {
    return next(err);
  }
}

// ==================== STATES & DISTRICTS ====================
async function listAllStates(_req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT s.*,
        (SELECT COUNT(*) FROM destinations d WHERE d.state_id = s.id) AS destination_count,
        (SELECT COUNT(*) FROM districts dt WHERE dt.state_id = s.id) AS district_count,
        (SELECT COUNT(*) FROM hotels h WHERE h.state_id = s.id) AS hotel_count
       FROM states s ORDER BY s.type ASC, s.name ASC`
    );
    return res.json({ success: true, states: rows });
  } catch (err) {
    return next(err);
  }
}

async function createState(req, res, next) {
  try {
    const b = req.body;
    const [ins] = await pool.execute(
      `INSERT INTO states (name, code, type, region, capital, description, image_url, best_season, is_published)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [b.name, String(b.code).toUpperCase(), b.type || 'STATE', b.region || 'North', b.capital, b.description || null, b.image_url || null, b.best_season || null, b.is_published !== undefined ? Number(b.is_published) : 1]
    );
    await logActivity({ actorType: 'ADMIN', actorId: req.admin.id, actorName: req.admin.full_name, action: 'CREATE_STATE', entityType: 'STATE', entityId: ins.insertId, details: b.name, ipAddress: req.ip });
    return res.status(201).json({ success: true, message: 'State/UT added.', id: ins.insertId });
  } catch (err) {
    return next(err);
  }
}

async function updateState(req, res, next) {
  try {
    const id = Number(req.params.id);
    const b = req.body;
    await pool.execute(
      `UPDATE states SET name=?, code=?, type=?, region=?, capital=?, description=?, image_url=?, best_season=?, is_published=? WHERE id=?`,
      [b.name, String(b.code).toUpperCase(), b.type || 'STATE', b.region || 'North', b.capital, b.description || null, b.image_url || null, b.best_season || null, b.is_published !== undefined ? Number(b.is_published) : 1, id]
    );
    await logActivity({ actorType: 'ADMIN', actorId: req.admin.id, actorName: req.admin.full_name, action: 'UPDATE_STATE', entityType: 'STATE', entityId: id, details: b.name, ipAddress: req.ip });
    return res.json({ success: true, message: 'State/UT updated.' });
  } catch (err) {
    return next(err);
  }
}

async function deleteState(req, res, next) {
  try {
    const id = Number(req.params.id);
    await pool.execute('DELETE FROM states WHERE id = ?', [id]);
    await logActivity({ actorType: 'ADMIN', actorId: req.admin.id, actorName: req.admin.full_name, action: 'DELETE_STATE', entityType: 'STATE', entityId: id, ipAddress: req.ip });
    return res.json({ success: true, message: 'State/UT deleted.' });
  } catch (err) {
    return next(err);
  }
}

async function listDistricts(req, res, next) {
  try {
    const stateId = Number(req.params.stateId);
    const [rows] = await pool.execute('SELECT * FROM districts WHERE state_id = ? ORDER BY name ASC', [stateId]);
    return res.json({ success: true, districts: rows });
  } catch (err) {
    return next(err);
  }
}

async function createDistrict(req, res, next) {
  try {
    const stateId = Number(req.params.stateId);
    const [ins] = await pool.execute(
      'INSERT INTO districts (state_id, name, description) VALUES (?, ?, ?)',
      [stateId, req.body.name, req.body.description || null]
    );
    return res.status(201).json({ success: true, message: 'District added.', id: ins.insertId });
  } catch (err) {
    return next(err);
  }
}

async function deleteDistrict(req, res, next) {
  try {
    await pool.execute('DELETE FROM districts WHERE id = ?', [Number(req.params.id)]);
    return res.json({ success: true, message: 'District removed.' });
  } catch (err) {
    return next(err);
  }
}

// ==================== DESTINATIONS ====================
async function listAllDestinations(_req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT d.*, s.name AS state_name, dt.name AS district_name
       FROM destinations d
       JOIN states s ON s.id = d.state_id
       LEFT JOIN districts dt ON dt.id = d.district_id
       ORDER BY d.id DESC`
    );
    return res.json({ success: true, destinations: rows });
  } catch (err) {
    return next(err);
  }
}

async function createDestination(req, res, next) {
  try {
    const b = req.body;
    const slug = `${slugify(b.name)}-${Date.now().toString(36).slice(-4)}`;
    const [ins] = await pool.execute(
      `INSERT INTO destinations (state_id, district_id, name, slug, category, description, image_url, latitude, longitude, opening_hours, entry_fee, entry_fee_label, best_season, nearby_attractions, is_featured, is_published)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        Number(b.state_id), b.district_id ? Number(b.district_id) : null, b.name, slug, b.category || 'Heritage',
        b.description, b.image_url || null, Number(b.latitude) || 20.5937, Number(b.longitude) || 78.9629,
        b.opening_hours || null, Number(b.entry_fee) || 0, b.entry_fee_label || null, b.best_season || null,
        b.nearby_attractions || null, b.is_featured ? 1 : 0, b.is_published !== undefined ? Number(b.is_published) : 1,
      ]
    );
    await logActivity({ actorType: 'ADMIN', actorId: req.admin.id, actorName: req.admin.full_name, action: 'CREATE_DESTINATION', entityType: 'DESTINATION', entityId: ins.insertId, details: b.name, ipAddress: req.ip });
    return res.status(201).json({ success: true, message: 'Destination created.', id: ins.insertId });
  } catch (err) {
    return next(err);
  }
}

async function updateDestination(req, res, next) {
  try {
    const id = Number(req.params.id);
    const b = req.body;
    await pool.execute(
      `UPDATE destinations SET state_id=?, district_id=?, name=?, category=?, description=?, image_url=?, latitude=?, longitude=?, opening_hours=?, entry_fee=?, entry_fee_label=?, best_season=?, nearby_attractions=?, is_featured=?, is_published=?
       WHERE id=?`,
      [
        Number(b.state_id), b.district_id ? Number(b.district_id) : null, b.name, b.category || 'Heritage',
        b.description, b.image_url || null, Number(b.latitude) || 20.5937, Number(b.longitude) || 78.9629,
        b.opening_hours || null, Number(b.entry_fee) || 0, b.entry_fee_label || null, b.best_season || null,
        b.nearby_attractions || null, b.is_featured ? 1 : 0, b.is_published !== undefined ? Number(b.is_published) : 1, id,
      ]
    );
    await logActivity({ actorType: 'ADMIN', actorId: req.admin.id, actorName: req.admin.full_name, action: 'UPDATE_DESTINATION', entityType: 'DESTINATION', entityId: id, details: b.name, ipAddress: req.ip });
    return res.json({ success: true, message: 'Destination updated.' });
  } catch (err) {
    return next(err);
  }
}

async function deleteDestination(req, res, next) {
  try {
    const id = Number(req.params.id);
    await pool.execute('DELETE FROM destinations WHERE id = ?', [id]);
    await logActivity({ actorType: 'ADMIN', actorId: req.admin.id, actorName: req.admin.full_name, action: 'DELETE_DESTINATION', entityType: 'DESTINATION', entityId: id, ipAddress: req.ip });
    return res.json({ success: true, message: 'Destination deleted.' });
  } catch (err) {
    return next(err);
  }
}

// ==================== BIKE & CAR TRIPS ADMIN ====================
async function listAllBikeTrips(_req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT bt.*, u.full_name AS user_name, u.email AS user_email
       FROM bike_trips bt JOIN users u ON u.id = bt.user_id ORDER BY bt.created_at DESC`
    );
    const trips = await attachStops('BIKE', rows);
    return res.json({ success: true, trips });
  } catch (err) {
    return next(err);
  }
}

async function deleteAdminBikeTrip(req, res, next) {
  try {
    const id = Number(req.params.id);
    await pool.execute('DELETE FROM bike_trips WHERE id = ?', [id]);
    await pool.execute('DELETE FROM trip_stops WHERE trip_type = "BIKE" AND trip_id = ?', [id]);
    await logActivity({ actorType: 'ADMIN', actorId: req.admin.id, actorName: req.admin.full_name, action: 'DELETE_BIKE_TRIP', entityType: 'BIKE_TRIP', entityId: id, ipAddress: req.ip });
    return res.json({ success: true, message: 'Bike trip removed.' });
  } catch (err) {
    return next(err);
  }
}

async function listAllCarTrips(_req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT ct.*, u.full_name AS user_name, u.email AS user_email
       FROM car_trips ct JOIN users u ON u.id = ct.user_id ORDER BY ct.created_at DESC`
    );
    const trips = await attachStops('CAR', rows);
    return res.json({ success: true, trips });
  } catch (err) {
    return next(err);
  }
}

async function deleteAdminCarTrip(req, res, next) {
  try {
    const id = Number(req.params.id);
    await pool.execute('DELETE FROM car_trips WHERE id = ?', [id]);
    await pool.execute('DELETE FROM trip_stops WHERE trip_type = "CAR" AND trip_id = ?', [id]);
    await logActivity({ actorType: 'ADMIN', actorId: req.admin.id, actorName: req.admin.full_name, action: 'DELETE_CAR_TRIP', entityType: 'CAR_TRIP', entityId: id, ipAddress: req.ip });
    return res.json({ success: true, message: 'Car trip removed.' });
  } catch (err) {
    return next(err);
  }
}

// ==================== HOTELS & ROOMS ====================
async function listAllHotels(_req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT h.*, s.name AS state_name, (SELECT COUNT(*) FROM rooms r WHERE r.hotel_id = h.id) AS room_count
       FROM hotels h JOIN states s ON s.id = h.state_id ORDER BY h.id DESC`
    );
    return res.json({ success: true, hotels: rows.map((h) => ({ ...h, facilities: parseJsonSafe(h.facilities, []) })) });
  } catch (err) {
    return next(err);
  }
}

async function createHotel(req, res, next) {
  try {
    const b = req.body;
    const facilities = Array.isArray(b.facilities)
      ? b.facilities
      : String(b.facilities || '').split(',').map((s) => s.trim()).filter(Boolean);
    const [ins] = await pool.execute(
      `INSERT INTO hotels (state_id, destination_id, name, address, city, latitude, longitude, description, image_url, facilities, contact_phone, contact_email, rating, price_min, is_featured, is_published)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        Number(b.state_id), b.destination_id ? Number(b.destination_id) : null, b.name, b.address, b.city,
        b.latitude ? Number(b.latitude) : null, b.longitude ? Number(b.longitude) : null,
        b.description || null, b.image_url || null, JSON.stringify(facilities),
        b.contact_phone || null, b.contact_email || null, Number(b.rating) || 4.4,
        Number(b.price_min) || 2500, b.is_featured ? 1 : 0, b.is_published !== undefined ? Number(b.is_published) : 1,
      ]
    );
    await logActivity({ actorType: 'ADMIN', actorId: req.admin.id, actorName: req.admin.full_name, action: 'CREATE_HOTEL', entityType: 'HOTEL', entityId: ins.insertId, details: b.name, ipAddress: req.ip });
    return res.status(201).json({ success: true, message: 'Hotel added.', id: ins.insertId });
  } catch (err) {
    return next(err);
  }
}

async function updateHotel(req, res, next) {
  try {
    const id = Number(req.params.id);
    const b = req.body;
    const facilities = Array.isArray(b.facilities)
      ? b.facilities
      : String(b.facilities || '').split(',').map((s) => s.trim()).filter(Boolean);
    await pool.execute(
      `UPDATE hotels SET state_id=?, destination_id=?, name=?, address=?, city=?, latitude=?, longitude=?, description=?, image_url=?, facilities=?, contact_phone=?, contact_email=?, rating=?, price_min=?, is_featured=?, is_published=?
       WHERE id=?`,
      [
        Number(b.state_id), b.destination_id ? Number(b.destination_id) : null, b.name, b.address, b.city,
        b.latitude ? Number(b.latitude) : null, b.longitude ? Number(b.longitude) : null,
        b.description || null, b.image_url || null, JSON.stringify(facilities),
        b.contact_phone || null, b.contact_email || null, Number(b.rating) || 4.4,
        Number(b.price_min) || 2500, b.is_featured ? 1 : 0, b.is_published !== undefined ? Number(b.is_published) : 1, id,
      ]
    );
    await logActivity({ actorType: 'ADMIN', actorId: req.admin.id, actorName: req.admin.full_name, action: 'UPDATE_HOTEL', entityType: 'HOTEL', entityId: id, details: b.name, ipAddress: req.ip });
    return res.json({ success: true, message: 'Hotel updated.' });
  } catch (err) {
    return next(err);
  }
}

async function deleteHotel(req, res, next) {
  try {
    const id = Number(req.params.id);
    await pool.execute('DELETE FROM hotels WHERE id = ?', [id]);
    await logActivity({ actorType: 'ADMIN', actorId: req.admin.id, actorName: req.admin.full_name, action: 'DELETE_HOTEL', entityType: 'HOTEL', entityId: id, ipAddress: req.ip });
    return res.json({ success: true, message: 'Hotel deleted.' });
  } catch (err) {
    return next(err);
  }
}

async function listAllRooms(req, res, next) {
  try {
    const { hotel_id } = req.query;
    const where = hotel_id ? 'WHERE r.hotel_id = ?' : '';
    const params = hotel_id ? [Number(hotel_id)] : [];
    const [rows] = await pool.execute(
      `SELECT r.*, h.name AS hotel_name, h.city
       FROM rooms r JOIN hotels h ON h.id = r.hotel_id ${where} ORDER BY h.name ASC, r.price_per_night ASC`,
      params
    );
    return res.json({ success: true, rooms: rows.map((r) => ({ ...r, amenities: parseJsonSafe(r.amenities, []) })) });
  } catch (err) {
    return next(err);
  }
}

async function createRoom(req, res, next) {
  try {
    const b = req.body;
    const amenities = Array.isArray(b.amenities)
      ? b.amenities
      : String(b.amenities || '').split(',').map((s) => s.trim()).filter(Boolean);
    const [ins] = await pool.execute(
      `INSERT INTO rooms (hotel_id, room_type, title, description, image_url, price_per_night, capacity, total_units, amenities, is_available)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [Number(b.hotel_id), b.room_type, b.title, b.description || null, b.image_url || null, Number(b.price_per_night), Number(b.capacity) || 2, Number(b.total_units) || 3, JSON.stringify(amenities), b.is_available !== undefined ? Number(b.is_available) : 1]
    );
    return res.status(201).json({ success: true, message: 'Room added.', id: ins.insertId });
  } catch (err) {
    return next(err);
  }
}

async function updateRoom(req, res, next) {
  try {
    const id = Number(req.params.id);
    const b = req.body;
    const amenities = Array.isArray(b.amenities)
      ? b.amenities
      : String(b.amenities || '').split(',').map((s) => s.trim()).filter(Boolean);
    await pool.execute(
      `UPDATE rooms SET hotel_id=?, room_type=?, title=?, description=?, image_url=?, price_per_night=?, capacity=?, total_units=?, amenities=?, is_available=? WHERE id=?`,
      [Number(b.hotel_id), b.room_type, b.title, b.description || null, b.image_url || null, Number(b.price_per_night), Number(b.capacity) || 2, Number(b.total_units) || 3, JSON.stringify(amenities), b.is_available !== undefined ? Number(b.is_available) : 1, id]
    );
    return res.json({ success: true, message: 'Room updated.' });
  } catch (err) {
    return next(err);
  }
}

async function deleteRoom(req, res, next) {
  try {
    await pool.execute('DELETE FROM rooms WHERE id = ?', [Number(req.params.id)]);
    return res.json({ success: true, message: 'Room deleted.' });
  } catch (err) {
    return next(err);
  }
}

// ==================== BOOKINGS MANAGEMENT (with overlap prevention) ====================
async function listAllBookings(req, res, next) {
  try {
    const { status } = req.query;
    const where = status && ['PENDING', 'CONFIRMED', 'REJECTED', 'CANCELLED', 'COMPLETED'].includes(status)
      ? 'WHERE b.status = ?'
      : '';
    const params = where ? [status] : [];
    const [rows] = await pool.execute(
      `SELECT b.*, u.full_name AS user_name, u.email AS user_email,
        h.name AS hotel_name, h.city, r.room_type, r.title AS room_title
       FROM bookings b
       JOIN users u ON u.id = b.user_id
       JOIN hotels h ON h.id = b.hotel_id
       JOIN rooms r ON r.id = b.room_id
       ${where}
       ORDER BY b.created_at DESC`,
      params
    );
    return res.json({ success: true, bookings: rows });
  } catch (err) {
    return next(err);
  }
}

async function updateBookingStatus(req, res, next) {
  const conn = await pool.getConnection();
  try {
    const id = Number(req.params.id);
    const { status, admin_note } = req.body;
    if (!['PENDING', 'CONFIRMED', 'REJECTED', 'CANCELLED', 'COMPLETED'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid booking status.' });
    }

    await conn.beginTransaction();
    const [rows] = await conn.execute(
      `SELECT b.*, h.name AS hotel_name, r.total_units
       FROM bookings b JOIN hotels h ON h.id = b.hotel_id JOIN rooms r ON r.id = b.room_id
       WHERE b.id = ? FOR UPDATE`,
      [id]
    );
    if (!rows.length) {
      await conn.rollback();
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }
    const booking = rows[0];

    // Prevent overlapping CONFIRMED reservations on the same room
    if (status === 'CONFIRMED' && booking.status !== 'CONFIRMED') {
      const [[{ overlapping }]] = await conn.execute(
        `SELECT COUNT(*) AS overlapping FROM bookings
         WHERE room_id = ? AND id <> ? AND status = 'CONFIRMED'
         AND check_in < ? AND check_out > ?`,
        [booking.room_id, id, booking.check_out, booking.check_in]
      );
      if (Number(overlapping) >= booking.total_units) {
        await conn.rollback();
        return res.status(409).json({
          success: false,
          message: `Cannot confirm: all ${booking.total_units} room unit(s) are already confirmed for overlapping dates.`,
        });
      }
    }

    await conn.execute('UPDATE bookings SET status = ?, admin_note = ? WHERE id = ?', [
      status, admin_note || null, id,
    ]);
    await conn.commit();

    const notifMap = {
      CONFIRMED: ['BOOKING_CONFIRMED', 'Booking Confirmed!', `Your booking ${booking.booking_ref} at ${booking.hotel_name} is confirmed.`],
      REJECTED: ['BOOKING_REJECTED', 'Booking Request Rejected', `Your booking ${booking.booking_ref} at ${booking.hotel_name} was rejected.${admin_note ? ' Note: ' + admin_note : ''}`],
      CANCELLED: ['BOOKING_CANCELLED', 'Booking Cancelled', `Your booking ${booking.booking_ref} at ${booking.hotel_name} was cancelled by admin.`],
      COMPLETED: ['BOOKING_COMPLETED', 'Stay Completed', `Hope you enjoyed ${booking.hotel_name}! Leave a review on RouteVibe.`],
    };
    if (notifMap[status]) {
      await createNotification({
        recipientType: 'USER',
        recipientId: booking.user_id,
        type: notifMap[status][0],
        title: notifMap[status][1],
        message: notifMap[status][2],
        link: '/user/bookings',
      });
    }

    await logActivity({
      actorType: 'ADMIN', actorId: req.admin.id, actorName: req.admin.full_name,
      action: `BOOKING_${status}`, entityType: 'BOOKING', entityId: id,
      details: `${booking.booking_ref} -> ${status}`, ipAddress: req.ip,
    });

    return res.json({ success: true, message: `Booking status updated to ${status}.` });
  } catch (err) {
    await conn.rollback();
    return next(err);
  } finally {
    conn.release();
  }
}

// ==================== PACKAGES, GALLERY, REVIEWS ====================
async function listAllPackages(_req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT p.*, s.name AS state_name FROM travel_packages p LEFT JOIN states s ON s.id = p.state_id ORDER BY p.id DESC`
    );
    return res.json({ success: true, packages: rows.map((p) => ({ ...p, highlights: parseJsonSafe(p.highlights, []) })) });
  } catch (err) {
    return next(err);
  }
}

async function createPackage(req, res, next) {
  try {
    const b = req.body;
    const hl = Array.isArray(b.highlights) ? b.highlights : String(b.highlights || '').split(',').map((s) => s.trim()).filter(Boolean);
    const [ins] = await pool.execute(
      `INSERT INTO travel_packages (state_id, title, duration_days, price_per_person, category, description, image_url, highlights, itinerary, is_featured, is_published)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [b.state_id ? Number(b.state_id) : null, b.title, Number(b.duration_days) || 3, Number(b.price_per_person), b.category || 'Adventure', b.description || null, b.image_url || null, JSON.stringify(hl), b.itinerary || null, b.is_featured ? 1 : 0, b.is_published !== undefined ? Number(b.is_published) : 1]
    );
    return res.status(201).json({ success: true, message: 'Package created.', id: ins.insertId });
  } catch (err) {
    return next(err);
  }
}

async function updatePackage(req, res, next) {
  try {
    const id = Number(req.params.id);
    const b = req.body;
    const hl = Array.isArray(b.highlights) ? b.highlights : String(b.highlights || '').split(',').map((s) => s.trim()).filter(Boolean);
    await pool.execute(
      `UPDATE travel_packages SET state_id=?, title=?, duration_days=?, price_per_person=?, category=?, description=?, image_url=?, highlights=?, itinerary=?, is_featured=?, is_published=? WHERE id=?`,
      [b.state_id ? Number(b.state_id) : null, b.title, Number(b.duration_days) || 3, Number(b.price_per_person), b.category || 'Adventure', b.description || null, b.image_url || null, JSON.stringify(hl), b.itinerary || null, b.is_featured ? 1 : 0, b.is_published !== undefined ? Number(b.is_published) : 1, id]
    );
    return res.json({ success: true, message: 'Package updated.' });
  } catch (err) {
    return next(err);
  }
}

async function deletePackage(req, res, next) {
  try {
    await pool.execute('DELETE FROM travel_packages WHERE id = ?', [Number(req.params.id)]);
    return res.json({ success: true, message: 'Package deleted.' });
  } catch (err) {
    return next(err);
  }
}

async function listAllGallery(_req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT g.*, s.name AS state_name FROM gallery g LEFT JOIN states s ON s.id = g.state_id ORDER BY g.id DESC`
    );
    return res.json({ success: true, items: rows });
  } catch (err) {
    return next(err);
  }
}

async function createGalleryItem(req, res, next) {
  try {
    const b = req.body;
    const [ins] = await pool.execute(
      'INSERT INTO gallery (state_id, title, category, image_url, caption, is_published) VALUES (?, ?, ?, ?, ?, ?)',
      [b.state_id ? Number(b.state_id) : null, b.title, b.category || 'Landscapes', b.image_url, b.caption || null, b.is_published !== undefined ? Number(b.is_published) : 1]
    );
    return res.status(201).json({ success: true, message: 'Gallery photo added.', id: ins.insertId });
  } catch (err) {
    return next(err);
  }
}

async function deleteGalleryItem(req, res, next) {
  try {
    await pool.execute('DELETE FROM gallery WHERE id = ?', [Number(req.params.id)]);
    return res.json({ success: true, message: 'Gallery item removed.' });
  } catch (err) {
    return next(err);
  }
}

async function listAllReviews(_req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT r.*, u.full_name AS user_name, u.email AS user_email,
        d.name AS destination_name, h.name AS hotel_name
       FROM reviews r
       JOIN users u ON u.id = r.user_id
       LEFT JOIN destinations d ON d.id = r.destination_id
       LEFT JOIN hotels h ON h.id = r.hotel_id
       ORDER BY r.created_at DESC`
    );
    return res.json({ success: true, reviews: rows });
  } catch (err) {
    return next(err);
  }
}

async function updateReviewStatus(req, res, next) {
  try {
    const id = Number(req.params.id);
    const status = ['PUBLISHED', 'HIDDEN', 'FLAGGED'].includes(req.body.status) ? req.body.status : 'HIDDEN';
    await pool.execute('UPDATE reviews SET status = ? WHERE id = ?', [status, id]);
    return res.json({ success: true, message: `Review marked ${status}.` });
  } catch (err) {
    return next(err);
  }
}

async function deleteAdminReview(req, res, next) {
  try {
    await pool.execute('DELETE FROM reviews WHERE id = ?', [Number(req.params.id)]);
    return res.json({ success: true, message: 'Review deleted.' });
  } catch (err) {
    return next(err);
  }
}

// ==================== NOTIFICATIONS, ADMINS, SETTINGS ====================
async function listAdminNotifications(_req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT * FROM notifications WHERE recipient_type = 'ADMIN' ORDER BY created_at DESC LIMIT 100`
    );
    return res.json({ success: true, notifications: rows, unread_count: rows.filter((n) => !n.is_read).length });
  } catch (err) {
    return next(err);
  }
}

async function markAdminNotificationsRead(req, res, next) {
  try {
    const id = req.params.id;
    if (id === 'all') {
      await pool.query("UPDATE notifications SET is_read = 1 WHERE recipient_type = 'ADMIN'");
    } else {
      await pool.execute("UPDATE notifications SET is_read = 1 WHERE id = ? AND recipient_type = 'ADMIN'", [Number(id)]);
    }
    return res.json({ success: true, message: 'Notifications updated.' });
  } catch (err) {
    return next(err);
  }
}

async function broadcastNotification(req, res, next) {
  try {
    const { title, message, link } = req.body;
    const [users] = await pool.query("SELECT id FROM users WHERE status = 'ACTIVE'");
    for (const u of users) {
      await createNotification({ recipientType: 'USER', recipientId: u.id, type: 'ANNOUNCEMENT', title, message, link: link || '/destinations' });
    }
    return res.status(201).json({ success: true, message: `Broadcast sent to ${users.length} active user(s).` });
  } catch (err) {
    return next(err);
  }
}

async function listAdmins(_req, res, next) {
  try {
    const [rows] = await pool.query(
      'SELECT id, full_name, email, phone, role, status, last_login, created_at FROM admins ORDER BY id ASC'
    );
    const [logs] = await pool.query('SELECT * FROM activity_logs ORDER BY created_at DESC LIMIT 30');
    return res.json({ success: true, admins: rows, activityLogs: logs });
  } catch (err) {
    return next(err);
  }
}

async function createAdmin(req, res, next) {
  try {
    const { full_name, email, phone, password, role } = req.body;
    const safeRole = ['SUPER_ADMIN', 'ADMIN', 'MODERATOR'].includes(role) ? role : 'ADMIN';
    const hash = await bcrypt.hash(password, 10);
    const [ins] = await pool.execute(
      `INSERT INTO admins (full_name, email, phone, password_hash, role, status) VALUES (?, ?, ?, ?, ?, 'ACTIVE')`,
      [full_name, String(email).toLowerCase(), phone || null, hash, safeRole]
    );
    await logActivity({ actorType: 'ADMIN', actorId: req.admin.id, actorName: req.admin.full_name, action: 'CREATE_ADMIN', entityType: 'ADMIN', entityId: ins.insertId, details: `${email} (${safeRole})`, ipAddress: req.ip });
    return res.status(201).json({ success: true, message: 'Admin account created.', id: ins.insertId });
  } catch (err) {
    return next(err);
  }
}

async function updateAdminStatus(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (id === req.admin.id) {
      return res.status(400).json({ success: false, message: 'You cannot deactivate your own active session.' });
    }
    const status = req.body.status === 'INACTIVE' ? 'INACTIVE' : 'ACTIVE';
    await pool.execute('UPDATE admins SET status = ? WHERE id = ?', [status, id]);
    return res.json({ success: true, message: `Admin status updated to ${status}.` });
  } catch (err) {
    return next(err);
  }
}

async function getSettings(_req, res, next) {
  try {
    const [rows] = await pool.query('SELECT setting_key, setting_value FROM website_settings');
    const settings = {};
    for (const r of rows) settings[r.setting_key] = r.setting_value;
    return res.json({ success: true, settings });
  } catch (err) {
    return next(err);
  }
}

async function updateSettings(req, res, next) {
  try {
    const entries = Object.entries(req.body || {});
    for (const [key, val] of entries) {
      await pool.execute(
        `INSERT INTO website_settings (setting_key, setting_value) VALUES (?, ?)
         ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
        [String(key).slice(0, 100), String(val ?? '')]
      );
    }
    await logActivity({ actorType: 'ADMIN', actorId: req.admin.id, actorName: req.admin.full_name, action: 'UPDATE_SETTINGS', entityType: 'SETTINGS', details: `Updated ${entries.length} settings`, ipAddress: req.ip });
    return res.json({ success: true, message: 'Website settings saved.' });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getDashboardStats,
  handleImageUpload,
  listUsers, getUserDetail, updateUser, setUserStatus, deleteUser,
  listAllStates, createState, updateState, deleteState,
  listDistricts, createDistrict, deleteDistrict,
  listAllDestinations, createDestination, updateDestination, deleteDestination,
  listAllBikeTrips, deleteAdminBikeTrip,
  listAllCarTrips, deleteAdminCarTrip,
  listAllHotels, createHotel, updateHotel, deleteHotel,
  listAllRooms, createRoom, updateRoom, deleteRoom,
  listAllBookings, updateBookingStatus,
  listAllPackages, createPackage, updatePackage, deletePackage,
  listAllGallery, createGalleryItem, deleteGalleryItem,
  listAllReviews, updateReviewStatus, deleteAdminReview,
  listAdminNotifications, markAdminNotificationsRead, broadcastNotification,
  listAdmins, createAdmin, updateAdminStatus,
  getSettings, updateSettings,
};
