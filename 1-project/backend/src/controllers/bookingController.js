const crypto = require('crypto');
const { pool } = require('../config/db');
const { createNotification } = require('../utils/notificationService');

function daysBetween(checkIn, checkOut) {
  const a = new Date(checkIn);
  const b = new Date(checkOut);
  const diff = Math.round((b - a) / (1000 * 60 * 60 * 24));
  return diff;
}

// POST /api/bookings (User creates booking request with overlap protection)
async function createBooking(req, res, next) {
  const conn = await pool.getConnection();
  try {
    const { hotel_id, room_id, check_in, check_out, guests, guest_name, guest_email, guest_phone, special_requests } = req.body;
    const nights = daysBetween(check_in, check_out);
    if (!Number.isFinite(nights) || nights < 1 || nights > 60) {
      return res.status(400).json({ success: false, message: 'Check-out date must be at least 1 day after check-in (max 60 nights).' });
    }

    await conn.beginTransaction();

    // Row-level lock on room to prevent concurrent overlapping confirmed bookings
    const [rooms] = await conn.execute(
      `SELECT r.*, h.name AS hotel_name, h.is_published
       FROM rooms r JOIN hotels h ON h.id = r.hotel_id
       WHERE r.id = ? AND r.hotel_id = ? FOR UPDATE`,
      [Number(room_id), Number(hotel_id)]
    );

    if (!rooms.length || !rooms[0].is_published) {
      await conn.rollback();
      return res.status(404).json({ success: false, message: 'Selected hotel room was not found.' });
    }
    const room = rooms[0];
    if (!room.is_available) {
      await conn.rollback();
      return res.status(409).json({ success: false, message: 'This room type is currently marked unavailable.' });
    }

    const guestCount = Math.max(1, Number(guests) || 1);
    if (guestCount > room.capacity) {
      await conn.rollback();
      return res.status(400).json({
        success: false,
        message: `This room accommodates up to ${room.capacity} guests.`,
      });
    }

    const [[{ overlapping }]] = await conn.execute(
      `SELECT COUNT(*) AS overlapping FROM bookings
       WHERE room_id = ? AND status = 'CONFIRMED'
       AND check_in < ? AND check_out > ?`,
      [room.id, check_out, check_in]
    );

    if (Number(overlapping) >= room.total_units) {
      await conn.rollback();
      return res.status(409).json({
        success: false,
        message: 'No units left for the selected dates. Please choose different dates or another room.',
      });
    }

    const bookingRef = `RV-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const totalAmount = Math.round(Number(room.price_per_night) * nights * 100) / 100;

    const [ins] = await conn.execute(
      `INSERT INTO bookings (booking_ref, user_id, hotel_id, room_id, check_in, check_out, nights, guests, guest_name, guest_email, guest_phone, room_price_per_night, total_amount, special_requests, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDING')`,
      [
        bookingRef,
        req.user.id,
        Number(hotel_id),
        room.id,
        check_in,
        check_out,
        nights,
        guestCount,
        String(guest_name || req.user.full_name).trim(),
        String(guest_email || req.user.email).trim().toLowerCase(),
        String(guest_phone || req.user.phone).trim(),
        room.price_per_night,
        totalAmount,
        special_requests ? String(special_requests).trim() : null,
      ]
    );

    await conn.commit();

    await createNotification({
      recipientType: 'ADMIN',
      type: 'NEW_BOOKING',
      title: 'New Hotel Booking Request',
      message: `${req.user.full_name} requested ${room.room_type} at ${room.hotel_name} (${bookingRef}, ₹${totalAmount.toLocaleString('en-IN')}).`,
      link: '/admin/bookings',
    });

    await createNotification({
      recipientType: 'USER',
      recipientId: req.user.id,
      type: 'BOOKING_SUBMITTED',
      title: 'Booking Request Submitted',
      message: `Your demo booking request ${bookingRef} at ${room.hotel_name} is Pending admin review. No payment has been charged.`,
      link: '/user/bookings',
    });

    return res.status(201).json({
      success: true,
      message: 'Booking request submitted! Awaiting admin confirmation. (Demo mode: no live payment processed.)',
      booking: {
        id: ins.insertId,
        booking_ref: bookingRef,
        nights,
        total_amount: totalAmount,
        status: 'PENDING',
      },
    });
  } catch (err) {
    await conn.rollback();
    return next(err);
  } finally {
    conn.release();
  }
}

// GET /api/bookings/my
async function getMyBookings(req, res, next) {
  try {
    const [rows] = await pool.execute(
      `SELECT b.*, h.name AS hotel_name, h.city, h.address, h.image_url AS hotel_image,
        r.room_type, r.title AS room_title
       FROM bookings b
       JOIN hotels h ON h.id = b.hotel_id
       JOIN rooms r ON r.id = b.room_id
       WHERE b.user_id = ?
       ORDER BY b.created_at DESC`,
      [req.user.id]
    );
    return res.json({ success: true, bookings: rows });
  } catch (err) {
    return next(err);
  }
}

// PATCH /api/bookings/:id/cancel (User cancels their own eligible booking)
async function cancelMyBooking(req, res, next) {
  try {
    const id = Number(req.params.id);
    const [rows] = await pool.execute(
      `SELECT b.*, h.name AS hotel_name FROM bookings b
       JOIN hotels h ON h.id = b.hotel_id
       WHERE b.id = ? AND b.user_id = ? LIMIT 1`,
      [id, req.user.id]
    );
    if (!rows.length) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }
    const booking = rows[0];
    if (!['PENDING', 'CONFIRMED'].includes(booking.status)) {
      return res.status(400).json({
        success: false,
        message: `Bookings with status ${booking.status} cannot be cancelled.`,
      });
    }

    await pool.execute("UPDATE bookings SET status = 'CANCELLED' WHERE id = ? AND user_id = ?", [
      id,
      req.user.id,
    ]);

    await createNotification({
      recipientType: 'ADMIN',
      type: 'BOOKING_CANCELLED',
      title: 'Booking Cancelled by User',
      message: `${req.user.full_name} cancelled booking ${booking.booking_ref} at ${booking.hotel_name}.`,
      link: '/admin/bookings',
    });

    await createNotification({
      recipientType: 'USER',
      recipientId: req.user.id,
      type: 'BOOKING_CANCELLED',
      title: 'Booking Cancelled',
      message: `Your booking ${booking.booking_ref} at ${booking.hotel_name} has been cancelled.`,
      link: '/user/bookings',
    });

    return res.json({ success: true, message: 'Booking cancelled successfully.' });
  } catch (err) {
    return next(err);
  }
}

module.exports = { createBooking, getMyBookings, cancelMyBooking };
