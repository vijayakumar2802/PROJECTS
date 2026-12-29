const { pool } = require('../config/db');
const { createNotification } = require('../utils/notificationService');

// GET /api/user/dashboard
async function getUserDashboard(req, res, next) {
  try {
    const uid = req.user.id;
    const [[counts]] = await pool.execute(
      `SELECT
        (SELECT COUNT(*) FROM bike_trips WHERE user_id = ?) AS bike_trips,
        (SELECT COUNT(*) FROM car_trips WHERE user_id = ?) AS car_trips,
        (SELECT COUNT(*) FROM bookings WHERE user_id = ?) AS total_bookings,
        (SELECT COUNT(*) FROM bookings WHERE user_id = ? AND status = 'CONFIRMED') AS confirmed_bookings,
        (SELECT COUNT(*) FROM bookings WHERE user_id = ? AND status = 'PENDING') AS pending_bookings,
        (SELECT COUNT(*) FROM wishlist WHERE user_id = ?) AS wishlist_count,
        (SELECT COUNT(*) FROM reviews WHERE user_id = ?) AS review_count,
        (SELECT COUNT(*) FROM budgets WHERE user_id = ?) AS budget_count,
        (SELECT COUNT(*) FROM notifications WHERE recipient_type = 'USER' AND recipient_id = ? AND is_read = 0) AS unread_notifications`,
      [uid, uid, uid, uid, uid, uid, uid, uid, uid]
    );

    const [recentBookings] = await pool.execute(
      `SELECT b.*, h.name AS hotel_name, h.city, r.room_type
       FROM bookings b
       JOIN hotels h ON h.id = b.hotel_id
       JOIN rooms r ON r.id = b.room_id
       WHERE b.user_id = ?
       ORDER BY b.created_at DESC LIMIT 5`,
      [uid]
    );

    const [recentBikeTrips] = await pool.execute(
      'SELECT * FROM bike_trips WHERE user_id = ? ORDER BY created_at DESC LIMIT 3',
      [uid]
    );
    const [recentCarTrips] = await pool.execute(
      'SELECT * FROM car_trips WHERE user_id = ? ORDER BY created_at DESC LIMIT 3',
      [uid]
    );

    return res.json({
      success: true,
      stats: counts,
      recentBookings,
      recentBikeTrips,
      recentCarTrips,
    });
  } catch (err) {
    return next(err);
  }
}

// GET /api/user/profile
async function getProfile(req, res, next) {
  try {
    const [rows] = await pool.execute(
      'SELECT id, full_name, email, phone, city, bio, avatar_url, role, status, last_login, created_at FROM users WHERE id = ? LIMIT 1',
      [req.user.id]
    );
    return res.json({ success: true, user: rows[0] });
  } catch (err) {
    return next(err);
  }
}

// PUT /api/user/profile
async function updateProfile(req, res, next) {
  try {
    const fullName = String(req.body.full_name || '').trim();
    const phone = String(req.body.phone || '').trim();
    const city = String(req.body.city || '').trim() || null;
    const bio = String(req.body.bio || '').trim() || null;

    if (!fullName || !phone) {
      return res.status(400).json({ success: false, message: 'Full name and phone number are required.' });
    }

    await pool.execute(
      'UPDATE users SET full_name = ?, phone = ?, city = ?, bio = ? WHERE id = ?',
      [fullName, phone, city, bio, req.user.id]
    );

    const [rows] = await pool.execute(
      'SELECT id, full_name, email, phone, city, bio, avatar_url, role, status, last_login, created_at FROM users WHERE id = ? LIMIT 1',
      [req.user.id]
    );
    return res.json({ success: true, message: 'Profile updated successfully.', user: rows[0] });
  } catch (err) {
    return next(err);
  }
}

// WISHLIST
async function getWishlist(req, res, next) {
  try {
    const [rows] = await pool.execute(
      `SELECT w.id, w.item_type, w.destination_id, w.hotel_id, w.created_at,
        d.name AS dest_name, d.slug AS dest_slug, d.image_url AS dest_image, d.category AS dest_category, d.rating_avg AS dest_rating,
        ds.name AS dest_state,
        h.name AS hotel_name, h.city AS hotel_city, h.image_url AS hotel_image, h.price_min AS hotel_price, h.rating AS hotel_rating,
        hs.name AS hotel_state
       FROM wishlist w
       LEFT JOIN destinations d ON d.id = w.destination_id
       LEFT JOIN states ds ON ds.id = d.state_id
       LEFT JOIN hotels h ON h.id = w.hotel_id
       LEFT JOIN states hs ON hs.id = h.state_id
       WHERE w.user_id = ?
       ORDER BY w.created_at DESC`,
      [req.user.id]
    );
    return res.json({ success: true, items: rows });
  } catch (err) {
    return next(err);
  }
}

async function addWishlist(req, res, next) {
  try {
    const { item_type, item_id } = req.body;
    if (!['DESTINATION', 'HOTEL'].includes(item_type) || !Number(item_id)) {
      return res.status(400).json({ success: false, message: 'Valid item_type and item_id required.' });
    }
    const destId = item_type === 'DESTINATION' ? Number(item_id) : null;
    const hotelId = item_type === 'HOTEL' ? Number(item_id) : null;

    await pool.execute(
      `INSERT IGNORE INTO wishlist (user_id, item_type, destination_id, hotel_id)
       VALUES (?, ?, ?, ?)`,
      [req.user.id, item_type, destId, hotelId]
    );
    return res.status(201).json({ success: true, message: 'Saved to your wishlist!' });
  } catch (err) {
    return next(err);
  }
}

async function removeWishlist(req, res, next) {
  try {
    await pool.execute('DELETE FROM wishlist WHERE id = ? AND user_id = ?', [
      Number(req.params.id),
      req.user.id,
    ]);
    return res.json({ success: true, message: 'Removed from wishlist.' });
  } catch (err) {
    return next(err);
  }
}

// REVIEWS
async function getMyReviews(req, res, next) {
  try {
    const [rows] = await pool.execute(
      `SELECT r.*, d.name AS destination_name, h.name AS hotel_name
       FROM reviews r
       LEFT JOIN destinations d ON d.id = r.destination_id
       LEFT JOIN hotels h ON h.id = r.hotel_id
       WHERE r.user_id = ?
       ORDER BY r.created_at DESC`,
      [req.user.id]
    );
    return res.json({ success: true, reviews: rows });
  } catch (err) {
    return next(err);
  }
}

async function createReview(req, res, next) {
  try {
    const { item_type, item_id, rating, title, comment } = req.body;
    const numRating = Number(rating);
    if (!['DESTINATION', 'HOTEL'].includes(item_type) || !Number(item_id)) {
      return res.status(400).json({ success: false, message: 'Valid review target required.' });
    }
    if (!Number.isInteger(numRating) || numRating < 1 || numRating > 5) {
      return res.status(400).json({ success: false, message: 'Rating must be between 1 and 5.' });
    }
    if (!comment || String(comment).trim().length < 5) {
      return res.status(400).json({ success: false, message: 'Please write a short review (min 5 characters).' });
    }

    const destId = item_type === 'DESTINATION' ? Number(item_id) : null;
    const hotelId = item_type === 'HOTEL' ? Number(item_id) : null;

    const [ins] = await pool.execute(
      `INSERT INTO reviews (user_id, item_type, destination_id, hotel_id, rating, title, comment, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'PUBLISHED')`,
      [req.user.id, item_type, destId, hotelId, numRating, String(title || '').trim() || null, String(comment).trim()]
    );

    if (destId) {
      await pool.execute(
        `UPDATE destinations d
         SET rating_avg = COALESCE((SELECT ROUND(AVG(rating),2) FROM reviews WHERE destination_id = ? AND status = 'PUBLISHED'), d.rating_avg),
             review_count = (SELECT COUNT(*) FROM reviews WHERE destination_id = ? AND status = 'PUBLISHED')
         WHERE d.id = ?`,
        [destId, destId, destId]
      );
    }

    await createNotification({
      recipientType: 'ADMIN',
      type: 'NEW_REVIEW',
      title: 'New Review Submitted',
      message: `${req.user.full_name} posted a ${numRating}-star ${item_type.toLowerCase()} review.`,
      link: '/admin/reviews',
    });

    return res.status(201).json({ success: true, message: 'Review published. Thank you!', id: ins.insertId });
  } catch (err) {
    return next(err);
  }
}

async function deleteMyReview(req, res, next) {
  try {
    const [result] = await pool.execute('DELETE FROM reviews WHERE id = ? AND user_id = ?', [
      Number(req.params.id),
      req.user.id,
    ]);
    if (!result.affectedRows) {
      return res.status(404).json({ success: false, message: 'Review not found.' });
    }
    return res.json({ success: true, message: 'Review deleted.' });
  } catch (err) {
    return next(err);
  }
}

// BUDGETS
async function getMyBudgets(req, res, next) {
  try {
    const [rows] = await pool.execute(
      'SELECT * FROM budgets WHERE user_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );
    return res.json({ success: true, budgets: rows });
  } catch (err) {
    return next(err);
  }
}

async function createBudget(req, res, next) {
  try {
    const title = String(req.body.title || '').trim();
    if (!title) return res.status(400).json({ success: false, message: 'Budget title is required.' });
    const fuel = Math.max(0, Number(req.body.fuel_cost) || 0);
    const hotel = Math.max(0, Number(req.body.hotel_cost) || 0);
    const food = Math.max(0, Number(req.body.food_cost) || 0);
    const toll = Math.max(0, Number(req.body.toll_cost) || 0);
    const entry = Math.max(0, Number(req.body.entry_fee_cost) || 0);
    const other = Math.max(0, Number(req.body.other_cost) || 0);
    const total = Math.round((fuel + hotel + food + toll + entry + other) * 100) / 100;
    const tripType = ['BIKE', 'CAR', 'GENERAL'].includes(req.body.trip_type) ? req.body.trip_type : 'GENERAL';

    const [ins] = await pool.execute(
      `INSERT INTO budgets (user_id, title, trip_type, fuel_cost, hotel_cost, food_cost, toll_cost, entry_fee_cost, other_cost, total_cost, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [req.user.id, title, tripType, fuel, hotel, food, toll, entry, other, total, req.body.notes || null]
    );
    return res.status(201).json({ success: true, message: 'Trip budget saved!', id: ins.insertId, total_cost: total });
  } catch (err) {
    return next(err);
  }
}

async function deleteBudget(req, res, next) {
  try {
    await pool.execute('DELETE FROM budgets WHERE id = ? AND user_id = ?', [
      Number(req.params.id),
      req.user.id,
    ]);
    return res.json({ success: true, message: 'Budget deleted.' });
  } catch (err) {
    return next(err);
  }
}

// NOTIFICATIONS
async function getUserNotifications(req, res, next) {
  try {
    const [rows] = await pool.execute(
      `SELECT * FROM notifications
       WHERE recipient_type = 'USER' AND recipient_id = ?
       ORDER BY created_at DESC LIMIT 60`,
      [req.user.id]
    );
    const unread = rows.filter((n) => !n.is_read).length;
    return res.json({ success: true, notifications: rows, unread_count: unread });
  } catch (err) {
    return next(err);
  }
}

async function markUserNotificationsRead(req, res, next) {
  try {
    const id = req.params.id;
    if (id === 'all') {
      await pool.execute(
        `UPDATE notifications SET is_read = 1 WHERE recipient_type = 'USER' AND recipient_id = ?`,
        [req.user.id]
      );
    } else {
      await pool.execute(
        `UPDATE notifications SET is_read = 1 WHERE id = ? AND recipient_type = 'USER' AND recipient_id = ?`,
        [Number(id), req.user.id]
      );
    }
    return res.json({ success: true, message: 'Notifications marked as read.' });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getUserDashboard,
  getProfile,
  updateProfile,
  getWishlist,
  addWishlist,
  removeWishlist,
  getMyReviews,
  createReview,
  deleteMyReview,
  getMyBudgets,
  createBudget,
  deleteBudget,
  getUserNotifications,
  markUserNotificationsRead,
};
