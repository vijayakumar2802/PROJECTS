const { pool } = require('../config/db');
const { parseJsonSafe, estimateRouteMetrics } = require('../utils/routeMath');

// GET /api/public/settings
async function getPublicSettings(_req, res, next) {
  try {
    const [rows] = await pool.query('SELECT setting_key, setting_value FROM website_settings');
    const settings = {};
    for (const r of rows) settings[r.setting_key] = r.setting_value;
    return res.json({ success: true, settings });
  } catch (err) {
    return next(err);
  }
}

// GET /api/public/home
async function getHomeData(_req, res, next) {
  try {
    const [[counts]] = await pool.query(`
      SELECT
        (SELECT COUNT(*) FROM states WHERE is_published = 1 AND type = 'STATE') AS total_states,
        (SELECT COUNT(*) FROM states WHERE is_published = 1 AND type = 'UNION_TERRITORY') AS total_uts,
        (SELECT COUNT(*) FROM destinations WHERE is_published = 1) AS total_destinations,
        (SELECT COUNT(*) FROM hotels WHERE is_published = 1) AS total_hotels,
        (SELECT COUNT(*) FROM travel_packages WHERE is_published = 1) AS total_packages
    `);

    const [featuredStates] = await pool.query(
      `SELECT s.*, (SELECT COUNT(*) FROM destinations d WHERE d.state_id = s.id AND d.is_published = 1) AS destination_count
       FROM states s WHERE s.is_published = 1
       ORDER BY destination_count DESC, s.name ASC LIMIT 8`
    );

    const [featuredDestinations] = await pool.query(
      `SELECT d.*, s.name AS state_name, s.code AS state_code
       FROM destinations d JOIN states s ON s.id = d.state_id
       WHERE d.is_published = 1 AND d.is_featured = 1
       ORDER BY d.rating_avg DESC LIMIT 8`
    );

    const [featuredHotels] = await pool.query(
      `SELECT h.*, s.name AS state_name
       FROM hotels h JOIN states s ON s.id = h.state_id
       WHERE h.is_published = 1 AND h.is_featured = 1
       ORDER BY h.rating DESC LIMIT 6`
    );

    const [featuredPackages] = await pool.query(
      `SELECT p.*, s.name AS state_name
       FROM travel_packages p LEFT JOIN states s ON s.id = p.state_id
       WHERE p.is_published = 1 AND p.is_featured = 1
       ORDER BY p.id DESC LIMIT 4`
    );

    return res.json({
      success: true,
      stats: counts,
      featuredStates,
      featuredDestinations,
      featuredHotels: featuredHotels.map((h) => ({ ...h, facilities: parseJsonSafe(h.facilities, []) })),
      featuredPackages: featuredPackages.map((p) => ({ ...p, highlights: parseJsonSafe(p.highlights, []) })),
    });
  } catch (err) {
    return next(err);
  }
}

// GET /api/public/states
async function getStates(req, res, next) {
  try {
    const { type, region, search } = req.query;
    const params = [];
    const where = ['s.is_published = 1'];

    if (type && ['STATE', 'UNION_TERRITORY'].includes(type)) {
      where.push('s.type = ?');
      params.push(type);
    }
    if (region) {
      where.push('s.region = ?');
      params.push(region);
    }
    if (search) {
      where.push('(s.name LIKE ? OR s.capital LIKE ? OR s.code LIKE ?)');
      const q = `%${search}%`;
      params.push(q, q, q);
    }

    const [rows] = await pool.execute(
      `SELECT s.*,
        (SELECT COUNT(*) FROM destinations d WHERE d.state_id = s.id AND d.is_published = 1) AS destination_count,
        (SELECT COUNT(*) FROM hotels h WHERE h.state_id = s.id AND h.is_published = 1) AS hotel_count,
        (SELECT COUNT(*) FROM districts dt WHERE dt.state_id = s.id) AS district_count
       FROM states s
       WHERE ${where.join(' AND ')}
       ORDER BY s.type ASC, s.name ASC`,
      params
    );

    return res.json({ success: true, states: rows });
  } catch (err) {
    return next(err);
  }
}

// GET /api/public/states/:id
async function getStateDetail(req, res, next) {
  try {
    const idOrCode = req.params.id;
    const isNum = /^\d+$/.test(idOrCode);
    const [states] = await pool.execute(
      `SELECT * FROM states WHERE ${isNum ? 'id = ?' : 'code = ?'} AND is_published = 1 LIMIT 1`,
      [isNum ? Number(idOrCode) : idOrCode.toUpperCase()]
    );
    if (!states.length) {
      return res.status(404).json({ success: false, message: 'State or Union Territory not found.' });
    }
    const state = states[0];

    const [districts] = await pool.execute(
      'SELECT * FROM districts WHERE state_id = ? ORDER BY name ASC',
      [state.id]
    );
    const [destinations] = await pool.execute(
      'SELECT * FROM destinations WHERE state_id = ? AND is_published = 1 ORDER BY is_featured DESC, rating_avg DESC',
      [state.id]
    );
    const [hotels] = await pool.execute(
      'SELECT * FROM hotels WHERE state_id = ? AND is_published = 1 ORDER BY rating DESC',
      [state.id]
    );
    const [packages] = await pool.execute(
      'SELECT * FROM travel_packages WHERE state_id = ? AND is_published = 1 ORDER BY is_featured DESC',
      [state.id]
    );

    return res.json({
      success: true,
      state,
      districts,
      destinations,
      hotels: hotels.map((h) => ({ ...h, facilities: parseJsonSafe(h.facilities, []) })),
      packages: packages.map((p) => ({ ...p, highlights: parseJsonSafe(p.highlights, []) })),
    });
  } catch (err) {
    return next(err);
  }
}

// GET /api/public/destinations
async function getDestinations(req, res, next) {
  try {
    const { state_id, category, search, sort = 'rating', limit = 60 } = req.query;
    const where = ['d.is_published = 1', 's.is_published = 1'];
    const params = [];

    if (state_id) {
      where.push('d.state_id = ?');
      params.push(Number(state_id));
    }
    if (category) {
      where.push('d.category = ?');
      params.push(category);
    }
    if (search) {
      where.push('(d.name LIKE ? OR d.description LIKE ? OR s.name LIKE ?)');
      const q = `%${search}%`;
      params.push(q, q, q);
    }

    const orderMap = {
      rating: 'd.rating_avg DESC, d.name ASC',
      name: 'd.name ASC',
      newest: 'd.created_at DESC',
      fee_asc: 'd.entry_fee ASC',
    };
    const orderBy = orderMap[sort] || orderMap.rating;
    const safeLimit = Math.min(200, Math.max(1, Number(limit) || 60));

    const [rows] = await pool.execute(
      `SELECT d.*, s.name AS state_name, s.code AS state_code, dt.name AS district_name
       FROM destinations d
       JOIN states s ON s.id = d.state_id
       LEFT JOIN districts dt ON dt.id = d.district_id
       WHERE ${where.join(' AND ')}
       ORDER BY ${orderBy}
       LIMIT ${safeLimit}`,
      params
    );

    const [catRows] = await pool.query(
      'SELECT DISTINCT category FROM destinations WHERE is_published = 1 ORDER BY category ASC'
    );

    return res.json({
      success: true,
      destinations: rows,
      categories: catRows.map((c) => c.category),
    });
  } catch (err) {
    return next(err);
  }
}

// GET /api/public/destinations/:id
async function getDestinationDetail(req, res, next) {
  try {
    const param = req.params.id;
    const isNum = /^\d+$/.test(param);
    const [rows] = await pool.execute(
      `SELECT d.*, s.name AS state_name, s.code AS state_code, s.region, dt.name AS district_name
       FROM destinations d
       JOIN states s ON s.id = d.state_id
       LEFT JOIN districts dt ON dt.id = d.district_id
       WHERE ${isNum ? 'd.id = ?' : 'd.slug = ?'} AND d.is_published = 1 LIMIT 1`,
      [isNum ? Number(param) : param]
    );
    if (!rows.length) {
      return res.status(404).json({ success: false, message: 'Destination not found.' });
    }
    const destination = rows[0];

    const [images] = await pool.execute(
      'SELECT * FROM destination_images WHERE destination_id = ? ORDER BY sort_order ASC, id ASC',
      [destination.id]
    );
    const [nearbyHotels] = await pool.execute(
      `SELECT * FROM hotels WHERE is_published = 1 AND (destination_id = ? OR state_id = ?)
       ORDER BY (destination_id = ?) DESC, rating DESC LIMIT 4`,
      [destination.id, destination.state_id, destination.id]
    );
    const [reviews] = await pool.execute(
      `SELECT r.id, r.rating, r.title, r.comment, r.created_at, u.full_name AS user_name
       FROM reviews r JOIN users u ON u.id = r.user_id
       WHERE r.item_type = 'DESTINATION' AND r.destination_id = ? AND r.status = 'PUBLISHED'
       ORDER BY r.created_at DESC`,
      [destination.id]
    );

    return res.json({
      success: true,
      destination,
      images,
      nearbyHotels: nearbyHotels.map((h) => ({ ...h, facilities: parseJsonSafe(h.facilities, []) })),
      reviews,
    });
  } catch (err) {
    return next(err);
  }
}

// GET /api/public/hotels
async function getHotels(req, res, next) {
  try {
    const { state_id, search, min_price, max_price, sort = 'rating' } = req.query;
    const where = ['h.is_published = 1'];
    const params = [];

    if (state_id) {
      where.push('h.state_id = ?');
      params.push(Number(state_id));
    }
    if (search) {
      where.push('(h.name LIKE ? OR h.city LIKE ? OR h.address LIKE ? OR s.name LIKE ?)');
      const q = `%${search}%`;
      params.push(q, q, q, q);
    }
    if (min_price !== undefined && min_price !== '') {
      where.push('h.price_min >= ?');
      params.push(Number(min_price));
    }
    if (max_price !== undefined && max_price !== '') {
      where.push('h.price_min <= ?');
      params.push(Number(max_price));
    }

    const orderMap = {
      rating: 'h.rating DESC',
      price_asc: 'h.price_min ASC',
      price_desc: 'h.price_min DESC',
      name: 'h.name ASC',
    };
    const orderBy = orderMap[sort] || orderMap.rating;

    const [rows] = await pool.execute(
      `SELECT h.*, s.name AS state_name, d.name AS destination_name,
        (SELECT COUNT(*) FROM rooms r WHERE r.hotel_id = h.id) AS room_count
       FROM hotels h
       JOIN states s ON s.id = h.state_id
       LEFT JOIN destinations d ON d.id = h.destination_id
       WHERE ${where.join(' AND ')}
       ORDER BY ${orderBy}`,
      params
    );

    return res.json({
      success: true,
      hotels: rows.map((h) => ({ ...h, facilities: parseJsonSafe(h.facilities, []) })),
    });
  } catch (err) {
    return next(err);
  }
}

// GET /api/public/hotels/:id
async function getHotelDetail(req, res, next) {
  try {
    const hotelId = Number(req.params.id);
    const [rows] = await pool.execute(
      `SELECT h.*, s.name AS state_name, d.name AS destination_name
       FROM hotels h
       JOIN states s ON s.id = h.state_id
       LEFT JOIN destinations d ON d.id = h.destination_id
       WHERE h.id = ? AND h.is_published = 1 LIMIT 1`,
      [hotelId]
    );
    if (!rows.length) {
      return res.status(404).json({ success: false, message: 'Hotel not found.' });
    }
    const hotel = { ...rows[0], facilities: parseJsonSafe(rows[0].facilities, []) };

    const { check_in, check_out } = req.query;
    const [rooms] = await pool.execute(
      'SELECT * FROM rooms WHERE hotel_id = ? ORDER BY price_per_night ASC',
      [hotelId]
    );

    const enrichedRooms = [];
    for (const room of rooms) {
      let availableUnits = room.total_units;
      if (check_in && check_out && check_out > check_in) {
        const [[{ booked }]] = await pool.execute(
          `SELECT COUNT(*) AS booked FROM bookings
           WHERE room_id = ? AND status = 'CONFIRMED'
           AND check_in < ? AND check_out > ?`,
          [room.id, check_out, check_in]
        );
        availableUnits = Math.max(0, room.total_units - Number(booked));
      }
      enrichedRooms.push({
        ...room,
        amenities: parseJsonSafe(room.amenities, []),
        available_units: room.is_available ? availableUnits : 0,
      });
    }

    const [reviews] = await pool.execute(
      `SELECT r.id, r.rating, r.title, r.comment, r.created_at, u.full_name AS user_name
       FROM reviews r JOIN users u ON u.id = r.user_id
       WHERE r.item_type = 'HOTEL' AND r.hotel_id = ? AND r.status = 'PUBLISHED'
       ORDER BY r.created_at DESC`,
      [hotelId]
    );

    return res.json({ success: true, hotel, rooms: enrichedRooms, reviews });
  } catch (err) {
    return next(err);
  }
}

// GET /api/public/packages
async function getPackages(req, res, next) {
  try {
    const { category, state_id } = req.query;
    const where = ['p.is_published = 1'];
    const params = [];
    if (category) {
      where.push('p.category = ?');
      params.push(category);
    }
    if (state_id) {
      where.push('p.state_id = ?');
      params.push(Number(state_id));
    }
    const [rows] = await pool.execute(
      `SELECT p.*, s.name AS state_name
       FROM travel_packages p LEFT JOIN states s ON s.id = p.state_id
       WHERE ${where.join(' AND ')}
       ORDER BY p.is_featured DESC, p.price_per_person ASC`,
      params
    );
    return res.json({
      success: true,
      packages: rows.map((p) => ({ ...p, highlights: parseJsonSafe(p.highlights, []) })),
    });
  } catch (err) {
    return next(err);
  }
}

// GET /api/public/gallery
async function getGallery(req, res, next) {
  try {
    const { category } = req.query;
    const where = ['g.is_published = 1'];
    const params = [];
    if (category) {
      where.push('g.category = ?');
      params.push(category);
    }
    const [rows] = await pool.execute(
      `SELECT g.*, s.name AS state_name
       FROM gallery g LEFT JOIN states s ON s.id = g.state_id
       WHERE ${where.join(' AND ')}
       ORDER BY g.id DESC`,
      params
    );
    return res.json({ success: true, items: rows });
  } catch (err) {
    return next(err);
  }
}

// GET /api/public/map-data
async function getMapData(_req, res, next) {
  try {
    const [destinations] = await pool.query(
      `SELECT d.id, d.name, d.slug, d.category, d.latitude, d.longitude, d.image_url, d.rating_avg, s.name AS state_name
       FROM destinations d JOIN states s ON s.id = d.state_id
       WHERE d.is_published = 1`
    );
    const [hotels] = await pool.query(
      `SELECT h.id, h.name, h.city, h.latitude, h.longitude, h.price_min, h.rating, h.image_url, s.name AS state_name
       FROM hotels h JOIN states s ON s.id = h.state_id
       WHERE h.is_published = 1 AND h.latitude IS NOT NULL AND h.longitude IS NOT NULL`
    );
    return res.json({ success: true, destinations, hotels });
  } catch (err) {
    return next(err);
  }
}

// POST /api/public/route-estimate
async function estimateRoute(req, res) {
  const { points, mode = 'CAR' } = req.body;
  const result = estimateRouteMetrics(points, mode === 'BIKE' ? 'BIKE' : 'CAR');
  return res.json({
    success: true,
    ...result,
    source: 'estimated-road-factor',
    note: 'Estimated distance and duration using geographic road factor. Live OSRM polyline is rendered in the interactive map.',
  });
}

module.exports = {
  getPublicSettings,
  getHomeData,
  getStates,
  getStateDetail,
  getDestinations,
  getDestinationDetail,
  getHotels,
  getHotelDetail,
  getPackages,
  getGallery,
  getMapData,
  estimateRoute,
};
