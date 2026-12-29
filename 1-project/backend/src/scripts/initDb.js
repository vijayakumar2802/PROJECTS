const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env') });

async function initDb() {
  const config = {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    allowPublicKeyRetrieval: process.env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL !== 'false',
    multipleStatements: true,
  };

  console.log(`Connecting to MySQL at ${config.host}:${config.port} as ${config.user}...`);
  const conn = await mysql.createConnection(config);

  try {
    const schemaSql = fs.readFileSync(
      path.join(__dirname, '..', '..', '..', 'database', 'schema.sql'),
      'utf8'
    );
    console.log('Executing database/schema.sql...');
    await conn.query(schemaSql);

    const seedSql = fs.readFileSync(
      path.join(__dirname, '..', '..', '..', 'database', 'seed.sql'),
      'utf8'
    );
    console.log('Executing database/seed.sql...');
    await conn.query(seedSql);

    const dbName = process.env.DB_NAME || 'routevibe';
    await conn.query(`USE \`${dbName}\``);

    // Seed default Super Admin (with bcrypt hash)
    const adminEmail = (process.env.DEFAULT_ADMIN_EMAIL || 'admin@routevibe.in').toLowerCase();
    const adminPass = process.env.DEFAULT_ADMIN_PASSWORD || 'Admin@12345';
    const adminName = process.env.DEFAULT_ADMIN_NAME || 'RouteVibe Super Admin';
    const [existingAdmins] = await conn.execute('SELECT id FROM admins WHERE email = ?', [adminEmail]);
    if (!existingAdmins.length) {
      const hash = await bcrypt.hash(adminPass, 10);
      await conn.execute(
        `INSERT INTO admins (full_name, email, phone, password_hash, role, status)
         VALUES (?, ?, ?, ?, 'SUPER_ADMIN', 'ACTIVE')`,
        [adminName, adminEmail, '+91 90000 00001', hash]
      );
      console.log(`Seeded Super Admin: ${adminEmail}`);
    } else {
      console.log(`Super Admin already exists: ${adminEmail}`);
    }

    // Seed 2 realistic sample users (so Admin Dashboard charts & tables look populated right away)
    const sampleUsers = [
      { name: 'Aarav Sharma', email: 'aarav@example.com', phone: '9876501234', city: 'Jaipur', pass: 'User@12345' },
      { name: 'Priya Nair', email: 'priya@example.com', phone: '9845012345', city: 'Kochi', pass: 'User@12345' },
    ];
    for (const u of sampleUsers) {
      const [exists] = await conn.execute('SELECT id FROM users WHERE email = ?', [u.email]);
      if (!exists.length) {
        const hash = await bcrypt.hash(u.pass, 10);
        const [ins] = await conn.execute(
          `INSERT INTO users (full_name, email, phone, city, password_hash, role, status)
           VALUES (?, ?, ?, ?, ?, 'USER', 'ACTIVE')`,
          [u.name, u.email, u.phone, u.city, hash]
        );
        const userId = ins.insertId;
        await conn.execute(
          `INSERT INTO notifications (recipient_type, recipient_id, type, title, message, link)
           VALUES ('USER', ?, 'REGISTRATION_SUCCESS', 'Welcome to RouteVibe!', 'Your travel account is active. Start exploring all 28 States and 8 UTs.', '/user/dashboard')`,
          [userId]
        );
        await conn.execute(
          `INSERT INTO notifications (recipient_type, recipient_id, type, title, message, link)
           VALUES ('ADMIN', NULL, 'NEW_USER', 'New User Registered', ?, '/admin/users')`,
          [`${u.name} (${u.email}) joined RouteVibe.`]
        );
      }
    }

    // Seed sample bike trip, car trip, booking, review if empty
    const [[{ cnt: bikeCnt }]] = await conn.query('SELECT COUNT(*) AS cnt FROM bike_trips');
    const [aaravRows] = await conn.execute('SELECT id FROM users WHERE email = ? LIMIT 1', ['aarav@example.com']);
    const [priyaRows] = await conn.execute('SELECT id FROM users WHERE email = ? LIMIT 1', ['priya@example.com']);

    if (bikeCnt === 0 && aaravRows.length) {
      const uid = aaravRows[0].id;
      const [bt] = await conn.execute(
        `INSERT INTO bike_trips (user_id, title, start_location, start_lat, start_lng, destination, dest_lat, dest_lng, bike_model, mileage_kmpl, fuel_price, distance_km, estimated_duration_min, fuel_cost, other_cost, total_cost, notes, status)
         VALUES (?, 'Manali to Leh Himalayan Ride', 'Manali', 32.2432, 77.1892, 'Leh', 34.1526, 77.5771, 'Royal Enfield Himalayan 450', 30, 102, 474, 620, 1611.60, 1800, 3411.60, 'Carry warm layers, extra fuel jerry can, and inner line permit.', 'PLANNED')`,
        [uid]
      );
      await conn.execute(
        `INSERT INTO trip_stops (trip_type, trip_id, stop_order, location_name, latitude, longitude, notes)
         VALUES ('BIKE', ?, 1, 'Jispa', 32.6377, 77.1912, 'Overnight acclimatization stop'),
                ('BIKE', ?, 2, 'Sarchu', 32.9056, 77.5847, 'High altitude camp & fuel check')`,
        [bt.insertId, bt.insertId]
      );
    }

    const [[{ cnt: carCnt }]] = await conn.query('SELECT COUNT(*) AS cnt FROM car_trips');
    if (carCnt === 0 && priyaRows.length) {
      const uid = priyaRows[0].id;
      const [ct] = await conn.execute(
        `INSERT INTO car_trips (user_id, title, start_location, start_lat, start_lng, destination, dest_lat, dest_lng, car_model, fuel_type, mileage_kmpl, fuel_price, distance_km, estimated_duration_min, fuel_cost, toll_cost, other_cost, total_cost, notes, status)
         VALUES (?, 'Kochi to Munnar & Alleppey Drive', 'Kochi', 9.9312, 76.2673, 'Alleppey', 9.4981, 76.3388, 'Hyundai Creta', 'PETROL', 16.5, 106, 295, 420, 1895.15, 320, 900, 3115.15, 'Scenic tea estate highway via Munnar.', 'PLANNED')`,
        [uid]
      );
      await conn.execute(
        `INSERT INTO trip_stops (trip_type, trip_id, stop_order, location_name, latitude, longitude, notes)
         VALUES ('CAR', ?, 1, 'Munnar', 10.0889, 77.0595, 'Tea museum & viewpoints')`,
        [ct.insertId]
      );
    }

    const [[{ cnt: bkCnt }]] = await conn.query('SELECT COUNT(*) AS cnt FROM bookings');
    if (bkCnt === 0 && aaravRows.length && priyaRows.length) {
      const [rooms] = await conn.query('SELECT id, hotel_id, price_per_night FROM rooms LIMIT 2');
      if (rooms.length >= 2) {
        await conn.execute(
          `INSERT INTO bookings (booking_ref, user_id, hotel_id, room_id, check_in, check_out, nights, guests, guest_name, guest_email, guest_phone, room_price_per_night, total_amount, special_requests, status)
           VALUES ('RV-SAMPLE-1001', ?, ?, ?, DATE_ADD(CURDATE(), INTERVAL 14 DAY), DATE_ADD(CURDATE(), INTERVAL 16 DAY), 2, 2, 'Aarav Sharma', 'aarav@example.com', '9876501234', ?, ?, 'Early check-in if available', 'CONFIRMED'),
                  ('RV-SAMPLE-1002', ?, ?, ?, DATE_ADD(CURDATE(), INTERVAL 21 DAY), DATE_ADD(CURDATE(), INTERVAL 23 DAY), 2, 2, 'Priya Nair', 'priya@example.com', '9845012345', ?, ?, 'Quiet upper floor room', 'PENDING')`,
          [
            aaravRows[0].id, rooms[0].hotel_id, rooms[0].id, rooms[0].price_per_night, rooms[0].price_per_night * 2,
            priyaRows[0].id, rooms[1].hotel_id, rooms[1].id, rooms[1].price_per_night, rooms[1].price_per_night * 2,
          ]
        );
      }
    }

    const [[{ cnt: revCnt }]] = await conn.query('SELECT COUNT(*) AS cnt FROM reviews');
    if (revCnt === 0 && aaravRows.length) {
      const [dests] = await conn.query('SELECT id FROM destinations LIMIT 2');
      if (dests.length >= 1) {
        await conn.execute(
          `INSERT INTO reviews (user_id, item_type, destination_id, rating, title, comment, status)
           VALUES (?, 'DESTINATION', ?, 5, 'Unforgettable sunrise view', 'Arrived at 6 AM sharp — serene atmosphere, clean paths, and incredible architecture.', 'PUBLISHED')`,
          [aaravRows[0].id, dests[0].id]
        );
      }
    }

    console.log('\nRouteVibe database initialized successfully!');
    console.log(`Admin login -> ${adminEmail}`);
    console.log('Sample users -> aarav@example.com, priya@example.com (password: User@12345)');
  } finally {
    await conn.end();
  }
}

initDb().catch((err) => {
  console.error('Database initialization failed:', err.message);
  process.exit(1);
});
