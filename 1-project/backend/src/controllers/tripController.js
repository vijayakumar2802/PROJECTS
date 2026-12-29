const { pool } = require('../config/db');
const { estimateRouteMetrics, calcFuelCost } = require('../utils/routeMath');
const { createNotification } = require('../utils/notificationService');

async function attachStops(tripType, trips) {
  if (!trips.length) return [];
  const ids = trips.map((t) => t.id);
  const placeholders = ids.map(() => '?').join(',');
  const [stops] = await pool.execute(
    `SELECT * FROM trip_stops WHERE trip_type = ? AND trip_id IN (${placeholders}) ORDER BY stop_order ASC`,
    [tripType, ...ids]
  );
  const map = new Map();
  for (const s of stops) {
    if (!map.has(s.trip_id)) map.set(s.trip_id, []);
    map.get(s.trip_id).push(s);
  }
  return trips.map((t) => ({ ...t, stops: map.get(t.id) || [] }));
}

async function saveStops(conn, tripType, tripId, stops) {
  await conn.execute('DELETE FROM trip_stops WHERE trip_type = ? AND trip_id = ?', [tripType, tripId]);
  const cleanStops = (Array.isArray(stops) ? stops : []).filter(
    (s) => s && String(s.location_name || '').trim()
  );
  for (let i = 0; i < cleanStops.length; i++) {
    const s = cleanStops[i];
    await conn.execute(
      `INSERT INTO trip_stops (trip_type, trip_id, stop_order, location_name, latitude, longitude, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        tripType,
        tripId,
        i + 1,
        String(s.location_name).trim(),
        s.latitude !== undefined && s.latitude !== '' ? Number(s.latitude) : null,
        s.longitude !== undefined && s.longitude !== '' ? Number(s.longitude) : null,
        s.notes ? String(s.notes).trim() : null,
      ]
    );
  }
}

// ==================== BIKE TRIPS ====================
async function listBikeTrips(req, res, next) {
  try {
    const [rows] = await pool.execute(
      'SELECT * FROM bike_trips WHERE user_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );
    const trips = await attachStops('BIKE', rows);
    return res.json({ success: true, trips });
  } catch (err) {
    return next(err);
  }
}

async function createBikeTrip(req, res, next) {
  const conn = await pool.getConnection();
  try {
    const b = req.body;
    const title = String(b.title || `${b.start_location} to ${b.destination} Ride`).trim();
    const stops = Array.isArray(b.stops) ? b.stops : [];

    const points = [
      { lat: b.start_lat, lng: b.start_lng },
      ...stops.map((s) => ({ lat: s.latitude, lng: s.longitude })),
      { lat: b.dest_lat, lng: b.dest_lng },
    ];
    const est = estimateRouteMetrics(points, 'BIKE');
    const distanceKm = Number(b.distance_km) > 0 ? Number(b.distance_km) : est.distanceKm;
    const durationMin = Number(b.estimated_duration_min) > 0 ? Math.round(Number(b.estimated_duration_min)) : est.durationMin;
    const mileage = Math.max(1, Number(b.mileage_kmpl) || 35);
    const fuelPrice = Math.max(0, Number(b.fuel_price) || 104);
    const fuelCost = calcFuelCost(distanceKm, mileage, fuelPrice);
    const otherCost = Math.max(0, Number(b.other_cost) || 0);
    const totalCost = Math.round((fuelCost + otherCost) * 100) / 100;

    await conn.beginTransaction();
    const [ins] = await conn.execute(
      `INSERT INTO bike_trips (user_id, title, start_location, start_lat, start_lng, destination, dest_lat, dest_lng, bike_model, mileage_kmpl, fuel_price, distance_km, estimated_duration_min, fuel_cost, other_cost, total_cost, notes, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PLANNED')`,
      [
        req.user.id,
        title,
        String(b.start_location || '').trim(),
        b.start_lat ? Number(b.start_lat) : null,
        b.start_lng ? Number(b.start_lng) : null,
        String(b.destination || '').trim(),
        b.dest_lat ? Number(b.dest_lat) : null,
        b.dest_lng ? Number(b.dest_lng) : null,
        String(b.bike_model || 'Standard Motorcycle').trim(),
        mileage,
        fuelPrice,
        distanceKm,
        durationMin,
        fuelCost,
        otherCost,
        totalCost,
        b.notes ? String(b.notes).trim() : null,
      ]
    );
    await saveStops(conn, 'BIKE', ins.insertId, stops);
    await conn.commit();

    await createNotification({
      recipientType: 'ADMIN',
      type: 'NEW_TRIP',
      title: 'New Bike Trip Created',
      message: `${req.user.full_name} planned a bike trip: ${title} (${distanceKm} km).`,
      link: '/admin/bike-trips',
    });

    await createNotification({
      recipientType: 'USER',
      recipientId: req.user.id,
      type: 'TRIP_UPDATE',
      title: 'Bike Trip Saved',
      message: `"${title}" is saved with estimated fuel cost ₹${fuelCost.toFixed(0)}.`,
      link: '/user/bike-planner',
    });

    return res.status(201).json({
      success: true,
      message: 'Bike trip saved successfully!',
      id: ins.insertId,
      fuel_cost: fuelCost,
      total_cost: totalCost,
    });
  } catch (err) {
    await conn.rollback();
    return next(err);
  } finally {
    conn.release();
  }
}

async function updateBikeTrip(req, res, next) {
  const conn = await pool.getConnection();
  try {
    const id = Number(req.params.id);
    const [existing] = await conn.execute('SELECT * FROM bike_trips WHERE id = ? AND user_id = ? LIMIT 1', [id, req.user.id]);
    if (!existing.length) {
      return res.status(404).json({ success: false, message: 'Bike trip not found.' });
    }
    const b = req.body;
    const distanceKm = Math.max(0, Number(b.distance_km ?? existing[0].distance_km));
    const mileage = Math.max(1, Number(b.mileage_kmpl ?? existing[0].mileage_kmpl));
    const fuelPrice = Math.max(0, Number(b.fuel_price ?? existing[0].fuel_price));
    const fuelCost = calcFuelCost(distanceKm, mileage, fuelPrice);
    const otherCost = Math.max(0, Number(b.other_cost ?? existing[0].other_cost));
    const totalCost = Math.round((fuelCost + otherCost) * 100) / 100;
    const status = ['PLANNED', 'COMPLETED', 'CANCELLED'].includes(b.status) ? b.status : existing[0].status;

    await conn.beginTransaction();
    await conn.execute(
      `UPDATE bike_trips SET title=?, start_location=?, start_lat=?, start_lng=?, destination=?, dest_lat=?, dest_lng=?, bike_model=?, mileage_kmpl=?, fuel_price=?, distance_km=?, estimated_duration_min=?, fuel_cost=?, other_cost=?, total_cost=?, notes=?, status=?
       WHERE id=? AND user_id=?`,
      [
        b.title || existing[0].title,
        b.start_location || existing[0].start_location,
        b.start_lat ?? existing[0].start_lat,
        b.start_lng ?? existing[0].start_lng,
        b.destination || existing[0].destination,
        b.dest_lat ?? existing[0].dest_lat,
        b.dest_lng ?? existing[0].dest_lng,
        b.bike_model || existing[0].bike_model,
        mileage,
        fuelPrice,
        distanceKm,
        Math.round(Number(b.estimated_duration_min ?? existing[0].estimated_duration_min)),
        fuelCost,
        otherCost,
        totalCost,
        b.notes ?? existing[0].notes,
        status,
        id,
        req.user.id,
      ]
    );
    if (Array.isArray(b.stops)) {
      await saveStops(conn, 'BIKE', id, b.stops);
    }
    await conn.commit();
    return res.json({ success: true, message: 'Bike trip updated.' });
  } catch (err) {
    await conn.rollback();
    return next(err);
  } finally {
    conn.release();
  }
}

async function deleteBikeTrip(req, res, next) {
  try {
    const id = Number(req.params.id);
    const [result] = await pool.execute('DELETE FROM bike_trips WHERE id = ? AND user_id = ?', [id, req.user.id]);
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Bike trip not found.' });
    await pool.execute('DELETE FROM trip_stops WHERE trip_type = "BIKE" AND trip_id = ?', [id]);
    return res.json({ success: true, message: 'Bike trip deleted.' });
  } catch (err) {
    return next(err);
  }
}

// ==================== CAR TRIPS ====================
async function listCarTrips(req, res, next) {
  try {
    const [rows] = await pool.execute(
      'SELECT * FROM car_trips WHERE user_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );
    const trips = await attachStops('CAR', rows);
    return res.json({ success: true, trips });
  } catch (err) {
    return next(err);
  }
}

async function createCarTrip(req, res, next) {
  const conn = await pool.getConnection();
  try {
    const b = req.body;
    const title = String(b.title || `${b.start_location} to ${b.destination} Drive`).trim();
    const stops = Array.isArray(b.stops) ? b.stops : [];
    const points = [
      { lat: b.start_lat, lng: b.start_lng },
      ...stops.map((s) => ({ lat: s.latitude, lng: s.longitude })),
      { lat: b.dest_lat, lng: b.dest_lng },
    ];
    const est = estimateRouteMetrics(points, 'CAR');
    const distanceKm = Number(b.distance_km) > 0 ? Number(b.distance_km) : est.distanceKm;
    const durationMin = Number(b.estimated_duration_min) > 0 ? Math.round(Number(b.estimated_duration_min)) : est.durationMin;
    const fuelType = ['PETROL', 'DIESEL', 'CNG', 'ELECTRIC'].includes(b.fuel_type) ? b.fuel_type : 'PETROL';
    const mileage = Math.max(1, Number(b.mileage_kmpl) || 16);
    const fuelPrice = Math.max(0, Number(b.fuel_price) || 104);
    const fuelCost = calcFuelCost(distanceKm, mileage, fuelPrice);
    const tollCost = b.toll_cost !== undefined && b.toll_cost !== '' ? Math.max(0, Number(b.toll_cost)) : est.tollEstimate;
    const otherCost = Math.max(0, Number(b.other_cost) || 0);
    const totalCost = Math.round((fuelCost + tollCost + otherCost) * 100) / 100;

    await conn.beginTransaction();
    const [ins] = await conn.execute(
      `INSERT INTO car_trips (user_id, title, start_location, start_lat, start_lng, destination, dest_lat, dest_lng, car_model, fuel_type, mileage_kmpl, fuel_price, distance_km, estimated_duration_min, fuel_cost, toll_cost, other_cost, total_cost, notes, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PLANNED')`,
      [
        req.user.id,
        title,
        String(b.start_location || '').trim(),
        b.start_lat ? Number(b.start_lat) : null,
        b.start_lng ? Number(b.start_lng) : null,
        String(b.destination || '').trim(),
        b.dest_lat ? Number(b.dest_lat) : null,
        b.dest_lng ? Number(b.dest_lng) : null,
        String(b.car_model || 'Hatchback / SUV').trim(),
        fuelType,
        mileage,
        fuelPrice,
        distanceKm,
        durationMin,
        fuelCost,
        tollCost,
        otherCost,
        totalCost,
        b.notes ? String(b.notes).trim() : null,
      ]
    );
    await saveStops(conn, 'CAR', ins.insertId, stops);
    await conn.commit();

    await createNotification({
      recipientType: 'ADMIN',
      type: 'NEW_TRIP',
      title: 'New Car Trip Created',
      message: `${req.user.full_name} planned a car trip: ${title} (${distanceKm} km).`,
      link: '/admin/car-trips',
    });

    await createNotification({
      recipientType: 'USER',
      recipientId: req.user.id,
      type: 'TRIP_UPDATE',
      title: 'Car Trip Saved',
      message: `"${title}" is saved. Estimated total budget: ₹${totalCost.toFixed(0)}.`,
      link: '/user/car-planner',
    });

    return res.status(201).json({
      success: true,
      message: 'Car trip saved successfully!',
      id: ins.insertId,
      fuel_cost: fuelCost,
      toll_cost: tollCost,
      total_cost: totalCost,
    });
  } catch (err) {
    await conn.rollback();
    return next(err);
  } finally {
    conn.release();
  }
}

async function updateCarTrip(req, res, next) {
  const conn = await pool.getConnection();
  try {
    const id = Number(req.params.id);
    const [existing] = await conn.execute('SELECT * FROM car_trips WHERE id = ? AND user_id = ? LIMIT 1', [id, req.user.id]);
    if (!existing.length) return res.status(404).json({ success: false, message: 'Car trip not found.' });
    const b = req.body;
    const distanceKm = Math.max(0, Number(b.distance_km ?? existing[0].distance_km));
    const mileage = Math.max(1, Number(b.mileage_kmpl ?? existing[0].mileage_kmpl));
    const fuelPrice = Math.max(0, Number(b.fuel_price ?? existing[0].fuel_price));
    const fuelCost = calcFuelCost(distanceKm, mileage, fuelPrice);
    const tollCost = Math.max(0, Number(b.toll_cost ?? existing[0].toll_cost));
    const otherCost = Math.max(0, Number(b.other_cost ?? existing[0].other_cost));
    const totalCost = Math.round((fuelCost + tollCost + otherCost) * 100) / 100;
    const status = ['PLANNED', 'COMPLETED', 'CANCELLED'].includes(b.status) ? b.status : existing[0].status;
    const fuelType = ['PETROL', 'DIESEL', 'CNG', 'ELECTRIC'].includes(b.fuel_type) ? b.fuel_type : existing[0].fuel_type;

    await conn.beginTransaction();
    await conn.execute(
      `UPDATE car_trips SET title=?, start_location=?, start_lat=?, start_lng=?, destination=?, dest_lat=?, dest_lng=?, car_model=?, fuel_type=?, mileage_kmpl=?, fuel_price=?, distance_km=?, estimated_duration_min=?, fuel_cost=?, toll_cost=?, other_cost=?, total_cost=?, notes=?, status=?
       WHERE id=? AND user_id=?`,
      [
        b.title || existing[0].title,
        b.start_location || existing[0].start_location,
        b.start_lat ?? existing[0].start_lat,
        b.start_lng ?? existing[0].start_lng,
        b.destination || existing[0].destination,
        b.dest_lat ?? existing[0].dest_lat,
        b.dest_lng ?? existing[0].dest_lng,
        b.car_model || existing[0].car_model,
        fuelType,
        mileage,
        fuelPrice,
        distanceKm,
        Math.round(Number(b.estimated_duration_min ?? existing[0].estimated_duration_min)),
        fuelCost,
        tollCost,
        otherCost,
        totalCost,
        b.notes ?? existing[0].notes,
        status,
        id,
        req.user.id,
      ]
    );
    if (Array.isArray(b.stops)) {
      await saveStops(conn, 'CAR', id, b.stops);
    }
    await conn.commit();
    return res.json({ success: true, message: 'Car trip updated.' });
  } catch (err) {
    await conn.rollback();
    return next(err);
  } finally {
    conn.release();
  }
}

async function deleteCarTrip(req, res, next) {
  try {
    const id = Number(req.params.id);
    const [result] = await pool.execute('DELETE FROM car_trips WHERE id = ? AND user_id = ?', [id, req.user.id]);
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Car trip not found.' });
    await pool.execute('DELETE FROM trip_stops WHERE trip_type = "CAR" AND trip_id = ?', [id]);
    return res.json({ success: true, message: 'Car trip deleted.' });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  listBikeTrips,
  createBikeTrip,
  updateBikeTrip,
  deleteBikeTrip,
  listCarTrips,
  createCarTrip,
  updateCarTrip,
  deleteCarTrip,
  attachStops,
};
