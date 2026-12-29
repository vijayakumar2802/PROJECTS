const { pool } = require('../config/db');

// GET /api/admin/reports?from=&to=
async function getAnalyticsReports(req, res, next) {
  try {
    const { from, to } = req.query;
    const dateCondUsers = [];
    const dateCondBookings = [];
    const uParams = [];
    const bParams = [];

    if (from) {
      dateCondUsers.push('created_at >= ?');
      uParams.push(`${from} 00:00:00`);
      dateCondBookings.push('created_at >= ?');
      bParams.push(`${from} 00:00:00`);
    }
    if (to) {
      dateCondUsers.push('created_at <= ?');
      uParams.push(`${to} 23:59:59`);
      dateCondBookings.push('created_at <= ?');
      bParams.push(`${to} 23:59:59`);
    }

    const uWhere = dateCondUsers.length ? `WHERE ${dateCondUsers.join(' AND ')}` : '';
    const bWhere = dateCondBookings.length ? `WHERE ${dateCondBookings.join(' AND ')}` : '';

    const [monthlyUsers] = await pool.execute(
      `SELECT DATE_FORMAT(created_at, '%Y-%m') AS month, COUNT(*) AS count
       FROM users ${uWhere}
       GROUP BY month ORDER BY month ASC LIMIT 12`,
      uParams
    );

    const [bookingsByStatus] = await pool.execute(
      `SELECT status, COUNT(*) AS count, COALESCE(SUM(total_amount),0) AS revenue
       FROM bookings ${bWhere}
       GROUP BY status`,
      bParams
    );

    const [monthlyBookings] = await pool.execute(
      `SELECT DATE_FORMAT(created_at, '%Y-%m') AS month, COUNT(*) AS count, COALESCE(SUM(total_amount),0) AS revenue
       FROM bookings ${bWhere}
       GROUP BY month ORDER BY month ASC LIMIT 12`,
      bParams
    );

    const [popularDestinations] = await pool.query(
      `SELECT d.id, d.name, s.name AS state_name, d.category, d.rating_avg, d.review_count,
        (SELECT COUNT(*) FROM wishlist w WHERE w.destination_id = d.id) AS wishlist_saves
       FROM destinations d JOIN states s ON s.id = d.state_id
       ORDER BY (d.review_count + wishlist_saves) DESC, d.rating_avg DESC LIMIT 8`
    );

    const [topStates] = await pool.query(
      `SELECT s.id, s.name, s.code, s.region,
        (SELECT COUNT(*) FROM destinations d WHERE d.state_id = s.id) AS destinations,
        (SELECT COUNT(*) FROM hotels h WHERE h.state_id = s.id) AS hotels,
        (SELECT COUNT(*) FROM bookings b JOIN hotels h ON h.id = b.hotel_id WHERE h.state_id = s.id) AS bookings
       FROM states s
       ORDER BY bookings DESC, destinations DESC LIMIT 8`
    );

    const [[tripStats]] = await pool.query(`
      SELECT
        (SELECT COUNT(*) FROM bike_trips) AS bike_count,
        (SELECT COALESCE(ROUND(SUM(distance_km),1),0) FROM bike_trips) AS bike_total_km,
        (SELECT COALESCE(ROUND(AVG(fuel_cost),0),0) FROM bike_trips) AS bike_avg_fuel,
        (SELECT COUNT(*) FROM car_trips) AS car_count,
        (SELECT COALESCE(ROUND(SUM(distance_km),1),0) FROM car_trips) AS car_total_km,
        (SELECT COALESCE(ROUND(AVG(total_cost),0),0) FROM car_trips) AS car_avg_budget
    `);

    const [recentUserActivity] = await pool.query(
      `SELECT id, actor_type, actor_name, action, entity_type, details, created_at
       FROM activity_logs ORDER BY created_at DESC LIMIT 20`
    );

    return res.json({
      success: true,
      monthlyUsers,
      bookingsByStatus,
      monthlyBookings,
      popularDestinations,
      topStates,
      tripStats,
      recentUserActivity,
    });
  } catch (err) {
    return next(err);
  }
}

// GET /api/admin/reports/export?type=users|bookings|trips
async function exportReportCsv(req, res, next) {
  try {
    const type = req.query.type || 'bookings';
    let rows = [];
    let filename = `routevibe-${type}-report.csv`;

    if (type === 'users') {
      [rows] = await pool.query(
        'SELECT id, full_name, email, phone, city, status, last_login, created_at FROM users ORDER BY created_at DESC'
      );
    } else if (type === 'trips') {
      const [bike] = await pool.query(
        "SELECT 'BIKE' AS mode, id, title, start_location, destination, distance_km, fuel_cost, total_cost, status, created_at FROM bike_trips"
      );
      const [car] = await pool.query(
        "SELECT 'CAR' AS mode, id, title, start_location, destination, distance_km, fuel_cost, total_cost, status, created_at FROM car_trips"
      );
      rows = [...bike, ...car];
    } else {
      [rows] = await pool.query(
        `SELECT b.booking_ref, b.guest_name, b.guest_email, h.name AS hotel_name, r.room_type, b.check_in, b.check_out, b.nights, b.total_amount, b.status, b.created_at
         FROM bookings b JOIN hotels h ON h.id = b.hotel_id JOIN rooms r ON r.id = b.room_id ORDER BY b.created_at DESC`
      );
    }

    if (!rows.length) {
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      return res.send('No data available\n');
    }

    const headers = Object.keys(rows[0]);
    const escapeCsv = (val) => {
      const s = val === null || val === undefined ? '' : String(val);
      return `"${s.replace(/"/g, '""')}"`;
    };
    const csv = [
      headers.join(','),
      ...rows.map((r) => headers.map((h) => escapeCsv(r[h])).join(',')),
    ].join('\n');

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    return res.send(csv);
  } catch (err) {
    return next(err);
  }
}

module.exports = { getAnalyticsReports, exportReportCsv };
