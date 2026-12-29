-- ============================================================
-- ROUTEVIBE Seed Data
-- All 28 Indian States & 8 Union Territories, Districts,
-- Popular Destinations, Hotels, Rooms, Packages, Gallery, Settings
-- Note: Admin & demo User accounts are seeded with real bcrypt hashes
-- by backend/src/scripts/initDb.js
-- ============================================================

USE routevibe;

-- Website Settings
INSERT INTO website_settings (setting_key, setting_value) VALUES
  ('site_name', 'ROUTEVIBE'),
  ('tagline', 'Explore India. Ride Your Way. Discover More.'),
  ('contact_email', 'hello@routevibe.in'),
  ('contact_phone', '+91 98765 43210'),
  ('default_petrol_price', '104.5'),
  ('default_diesel_price', '91.2'),
  ('default_cng_price', '76.5'),
  ('default_ev_price', '12.0'),
  ('booking_disclaimer', 'Sample hotel inventory for demonstration. No real payment or live hotel confirmation occurs until connected to a live provider.'),
  ('routing_disclaimer', 'Distances and travel durations are estimated via OpenStreetMap/OSRM routing or straight-line fallback when offline.')
ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value);

-- ALL 28 INDIAN STATES & 8 UNION TERRITORIES
INSERT INTO states (name, code, type, region, capital, description, image_url, best_season, is_published) VALUES
('Andhra Pradesh', 'AP', 'STATE', 'South', 'Amaravati', 'Coastal gems, ancient Tirupati temples, and misty Eastern Ghats coffee valleys of Araku.', 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=900&q=80', 'Oct – Mar', 1),
('Arunachal Pradesh', 'AR', 'STATE', 'North-East', 'Itanagar', 'Land of the rising sun featuring Tawang Monastery, dramatic mountain passes, and untouched Himalayan valleys.', 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=900&q=80', 'Oct – Apr', 1),
('Assam', 'AS', 'STATE', 'North-East', 'Dispur', 'Emerald tea gardens, the mighty Brahmaputra river, and one-horned rhinos of Kaziranga.', 'https://images.unsplash.com/photo-1571536802807-30451e3955d8?w=900&q=80', 'Nov – Apr', 1),
('Bihar', 'BR', 'STATE', 'East', 'Patna', 'Cradle of Buddhism and ancient learning, home to Bodh Gaya, Nalanda, and Rajgir.', 'https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?w=900&q=80', 'Oct – Mar', 1),
('Chhattisgarh', 'CG', 'STATE', 'Central', 'Raipur', 'Thundering Chitrakote Falls, tribal heritage, and lush emerald forests across Bastar.', 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=900&q=80', 'Oct – Feb', 1),
('Goa', 'GA', 'STATE', 'West', 'Panaji', 'Golden beaches, Portuguese quarters, spice plantations, and iconic coastal highways.', 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=900&q=80', 'Nov – Feb', 1),
('Gujarat', 'GJ', 'STATE', 'West', 'Gandhinagar', 'White desert of Rann of Kutch, Asiatic lions of Gir, and timeless architectural stepwells.', 'https://images.unsplash.com/photo-1589308078059-be1415eab4c3?w=900&q=80', 'Nov – Feb', 1),
('Haryana', 'HR', 'STATE', 'North', 'Chandigarh', 'Historic Kurukshetra, Aravalli lake retreats, and modern weekend highway getaways.', 'https://images.unsplash.com/photo-1566552881560-0be862a7c445?w=900&q=80', 'Oct – Mar', 1),
('Himachal Pradesh', 'HP', 'STATE', 'North', 'Shimla', 'Snow-crowned peaks, dream bike circuits through Spiti and Rohtang, and serene hill stations.', 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=900&q=80', 'Mar – Jun, Oct – Dec', 1),
('Jharkhand', 'JH', 'STATE', 'East', 'Ranchi', 'Land of waterfalls, Netarhat sunrise ridges, and serene Chota Nagpur plateaus.', 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=900&q=80', 'Oct – Mar', 1),
('Karnataka', 'KA', 'STATE', 'South', 'Bengaluru', 'Coorg coffee trails, Hampi boulders, royal Mysuru palaces, and Western Ghats rides.', 'https://images.unsplash.com/photo-1600100397608-f010e74a5d66?w=900&q=80', 'Oct – Mar', 1),
('Kerala', 'KL', 'STATE', 'South', 'Thiruvananthapuram', 'Tranquil backwaters, misty Munnar tea hills, and palm-fringed Arabian Sea coastlines.', 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=900&q=80', 'Sep – Mar', 1),
('Madhya Pradesh', 'MP', 'STATE', 'Central', 'Bhopal', 'Heart of India rich with Khajuraho temples, tiger reserves, and royal Mandu forts.', 'https://images.unsplash.com/photo-1587474260584-136574528ed5?w=900&q=80', 'Oct – Mar', 1),
('Maharashtra', 'MH', 'STATE', 'West', 'Mumbai', 'Sahyadri fort trails, Ajanta-Ellora caves, vibrant Mumbai, and Konkan coastal drives.', 'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?w=900&q=80', 'Oct – Mar', 1),
('Manipur', 'MN', 'STATE', 'North-East', 'Imphal', 'Floating Loktak Lake islands, jewel-like valleys, and rich living cultural traditions.', 'https://images.unsplash.com/photo-1433086966358-54859d0ed716?w=900&q=80', 'Oct – Apr', 1),
('Meghalaya', 'ML', 'STATE', 'North-East', 'Shillong', 'Abode of clouds boasting living root bridges, crystal Dawki river, and endless waterfalls.', 'https://images.unsplash.com/photo-1551632811-561732d1e306?w=900&q=80', 'Oct – Apr', 1),
('Mizoram', 'MZ', 'STATE', 'North-East', 'Aizawl', 'Rolling bamboo hills, dramatic cliffside roads, and warm mountain hospitality.', 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=900&q=80', 'Nov – Mar', 1),
('Nagaland', 'NL', 'STATE', 'North-East', 'Kohima', 'Dzukou Valley blooms, warrior heritage villages, and scenic Naga hillside highways.', 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=900&q=80', 'Oct – Apr', 1),
('Odisha', 'OD', 'STATE', 'East', 'Bhubaneswar', 'Architectural marvel of Konark Sun Temple, Chilika Lake lagoons, and serene Puri shores.', 'https://images.unsplash.com/photo-1596402184320-417e7178b2cd?w=900&q=80', 'Oct – Mar', 1),
('Punjab', 'PB', 'STATE', 'North', 'Chandigarh', 'Golden Temple serenity, vibrant culinary heritage, and welcoming highway dhabas.', 'https://images.unsplash.com/photo-1514222134-b57cbb8ce073?w=900&q=80', 'Oct – Mar', 1),
('Rajasthan', 'RJ', 'STATE', 'West', 'Jaipur', 'Royal palaces, Thar desert dunes, blue lanes of Jodhpur, and romantic Udaipur lakes.', 'https://images.unsplash.com/photo-1477587458883-47145ed94245?w=900&q=80', 'Oct – Mar', 1),
('Sikkim', 'SK', 'STATE', 'North-East', 'Gangtok', 'Kanchenjunga vistas, alpine lakes, Buddhist monasteries, and dramatic mountain hairpins.', 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=900&q=80', 'Mar – Jun, Sep – Dec', 1),
('Tamil Nadu', 'TN', 'STATE', 'South', 'Chennai', 'Towering Dravidian temples, Nilgiri hill drives through Ooty, and misty Kodaikanal.', 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=900&q=80', 'Nov – Mar', 1),
('Telangana', 'TS', 'STATE', 'South', 'Hyderabad', 'Charminar heritage, iconic biryani trails, Golconda Fort, and Ramoji vistas.', 'https://images.unsplash.com/photo-1572445271230-a78b5944a659?w=900&q=80', 'Oct – Feb', 1),
('Tripura', 'TR', 'STATE', 'North-East', 'Agartala', 'Serene Neermahal water palace, Ujjayanta heritage, and ancient Unakoti rock carvings.', 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=900&q=80', 'Oct – Mar', 1),
('Uttar Pradesh', 'UP', 'STATE', 'North', 'Lucknow', 'Eternal Taj Mahal, sacred Varanasi ghats, Ayodhya heritage, and Mughal grandeur.', 'https://images.unsplash.com/photo-1564507592333-c60657eea523?w=900&q=80', 'Oct – Mar', 1),
('Uttarakhand', 'UK', 'STATE', 'North', 'Dehradun', 'Himalayan sanctuaries, Rishikesh adventure, Nainital lakes, and Valley of Flowers.', 'https://images.unsplash.com/photo-1586075010923-2dd4570fb338?w=900&q=80', 'Mar – Jun, Sep – Nov', 1),
('West Bengal', 'WB', 'STATE', 'East', 'Kolkata', 'Cultural capital Kolkata, Darjeeling toy train tea hills, and Sundarbans mangroves.', 'https://images.unsplash.com/photo-1558431382-27e303142255?w=900&q=80', 'Oct – Mar', 1),
('Andaman and Nicobar Islands', 'AN', 'UNION_TERRITORY', 'Islands', 'Port Blair', 'Turquoise coral lagoons, Radhanagar Beach sunsets, and historic Cellular Jail.', 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=900&q=80', 'Nov – Apr', 1),
('Chandigarh', 'CH', 'UNION_TERRITORY', 'North', 'Chandigarh', 'Iconic planned city featuring Rock Garden, Sukhna Lake, and clean wide boulevards.', 'https://images.unsplash.com/photo-1587474260584-136574528ed5?w=900&q=80', 'Oct – Mar', 1),
('Dadra and Nagar Haveli and Daman and Diu', 'DN', 'UNION_TERRITORY', 'West', 'Daman', 'Quiet Arabian Sea forts, Portuguese charm, and serene coastal cycling routes.', 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=900&q=80', 'Nov – Feb', 1),
('Delhi (NCT)', 'DL', 'UNION_TERRITORY', 'North', 'New Delhi', 'Centuries of Mughal and colonial landmarks, street food alleys, and India Gate vistas.', 'https://images.unsplash.com/photo-1587474260584-136574528ed5?w=900&q=80', 'Oct – Mar', 1),
('Jammu and Kashmir', 'JK', 'UNION_TERRITORY', 'North', 'Srinagar', 'Paradise on earth with Dal Lake shikaras, Gulmarg meadows, and Pahalgam rivers.', 'https://images.unsplash.com/photo-1595815771614-ade9d652a65d?w=900&q=80', 'Apr – Oct', 1),
('Ladakh', 'LA', 'UNION_TERRITORY', 'North', 'Leh', 'Every rider''s ultimate dream — Khardung La, Pangong Tso, Nubra sand dunes, and raw skies.', 'https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?w=900&q=80', 'Jun – Sep', 1),
('Lakshadweep', 'LD', 'UNION_TERRITORY', 'Islands', 'Kavaratti', 'Secluded emerald atolls, crystal lagoons, and pristine diving waters off Kerala.', 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=900&q=80', 'Oct – May', 1),
('Puducherry', 'PY', 'UNION_TERRITORY', 'South', 'Puducherry', 'French Quarter pastel villas, Promenade Beach sunrises, and peaceful Auroville cafes.', 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=900&q=80', 'Oct – Mar', 1)
ON DUPLICATE KEY UPDATE name = VALUES(name);

-- Sample Districts
INSERT INTO districts (state_id, name, description)
SELECT s.id, d.dname, d.ddesc FROM states s
JOIN (
  SELECT 'RJ' AS code, 'Jaipur' AS dname, 'Pink City heritage district' AS ddesc
  UNION ALL SELECT 'RJ', 'Udaipur', 'City of Lakes & Mewar palaces'
  UNION ALL SELECT 'RJ', 'Jaisalmer', 'Golden Thar Desert frontier'
  UNION ALL SELECT 'HP', 'Kullu', 'Gateway to Manali and Rohtang'
  UNION ALL SELECT 'HP', 'Lahaul and Spiti', 'High-altitude cold desert rides'
  UNION ALL SELECT 'LA', 'Leh', 'Central Ladakh monasteries & passes'
  UNION ALL SELECT 'GA', 'North Goa', 'Vibrant beaches & heritage forts'
  UNION ALL SELECT 'GA', 'South Goa', 'Quiet coves & palm resorts'
  UNION ALL SELECT 'KL', 'Idukki', 'Munnar tea estates & hills'
  UNION ALL SELECT 'KL', 'Alappuzha', 'Venice of the East backwaters'
  UNION ALL SELECT 'UP', 'Agra', 'Home of the Taj Mahal'
  UNION ALL SELECT 'UP', 'Varanasi', 'Spiritual capital on the Ganges'
  UNION ALL SELECT 'UK', 'Dehradun', 'Foothills, Mussoorie & Rishikesh'
  UNION ALL SELECT 'TN', 'Nilgiris', 'Ooty & Coonoor mountain estates'
  UNION ALL SELECT 'KA', 'Vijayanagara', 'Ancient ruins of Hampi'
  UNION ALL SELECT 'KA', 'Kodagu', 'Coorg coffee country'
  UNION ALL SELECT 'MH', 'Mumbai', 'Financial & coastal metropolis'
  UNION ALL SELECT 'ML', 'East Khasi Hills', 'Shillong, Cherrapunji & Dawki'
  UNION ALL SELECT 'JK', 'Srinagar', 'Dal Lake & Mughal gardens'
  UNION ALL SELECT 'SK', 'Gangtok', 'Eastern Himalayan capital'
  UNION ALL SELECT 'DL', 'New Delhi', 'Heart of the capital'
  UNION ALL SELECT 'AN', 'South Andaman', 'Port Blair & Havelock ferry hub'
  UNION ALL SELECT 'GJ', 'Kutch', 'Great Rann salt flats'
  UNION ALL SELECT 'WB', 'Darjeeling', 'Toy train & Himalayan tea hills'
) d ON s.code = d.code
ON DUPLICATE KEY UPDATE description = VALUES(description);

-- Popular Tourist Destinations Across India (24 rich entries covering all regions)
INSERT INTO destinations (state_id, district_id, name, slug, category, description, image_url, latitude, longitude, opening_hours, entry_fee, entry_fee_label, best_season, nearby_attractions, rating_avg, review_count, is_featured, is_published)
SELECT s.id,
  (SELECT id FROM districts WHERE state_id = s.id LIMIT 1),
  t.name, t.slug, t.category, t.description, t.image_url, t.lat, t.lng, t.hours, t.fee, t.fee_label, t.season, t.nearby, t.rating, t.rcount, t.featured, 1
FROM states s
JOIN (
  SELECT 'UP' code, 'Taj Mahal' name, 'taj-mahal-agra' slug, 'Heritage' category,
    'An ivory-white marble mausoleum on the Yamuna riverbank and one of the Seven Wonders of the World.' description,
    'https://images.unsplash.com/photo-1564507592333-c60657eea523?w=900&q=80' image_url,
    27.1751448 lat, 78.0421422 lng, '6:00 AM – 6:30 PM (Closed Fridays)' hours, 50.00 fee, '₹50 Indian / ₹1100 Foreign' fee_label, 'Oct – Mar' season,
    'Agra Fort, Mehtab Bagh, Fatehpur Sikri' nearby, 4.90 rating, 128 rcount, 1 featured
  UNION ALL SELECT 'RJ', 'Hawa Mahal & Amber Fort', 'amber-fort-jaipur', 'Heritage',
    'Majestic Rajput hilltop fortress overlooking Maota Lake, paired with Jaipur''s iconic honeycomb pink palace.' ,
    'https://images.unsplash.com/photo-1477587458883-47145ed94245?w=900&q=80',
    26.9855000, 75.8513000, '8:00 AM – 5:30 PM', 100.00, '₹100 Indian / ₹500 Foreign', 'Oct – Mar',
    'Jal Mahal, Nahargarh Fort, City Palace', 4.80, 94, 1
  UNION ALL SELECT 'LA', 'Pangong Tso Lake', 'pangong-tso-ladakh', 'Mountains',
    'High-altitude endorheic lake at 4,225m famed for shifting shades of sapphire and dramatic motorcycle passes.',
    'https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?w=900&q=80',
    33.7595000, 78.6674000, 'Open 24 Hours (Permit Required)', 0.00, 'Inner Line Permit Required', 'Jun – Sep',
    'Chang La Pass, Hemis Monastery, Nubra Valley', 4.95, 112, 1
  UNION ALL SELECT 'HP', 'Solang Valley & Manali', 'manali-solang-valley', 'Adventure',
    'Alpine playground surrounded by towering Himalayan peaks, paragliding ridges, and the legendary Atal Tunnel road.',
    'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=900&q=80',
    32.3167000, 77.1573000, '6:00 AM – 7:00 PM', 0.00, 'Free Entry (Activities Paid)', 'Mar – Jun, Dec – Feb',
    'Rohtang Pass, Hadimba Temple, Old Manali', 4.75, 86, 1
  UNION ALL SELECT 'GA', 'Baga & Chapora Coastline', 'goa-baga-chapora', 'Beach',
    'Sun-soaked Arabian Sea beaches, iconic cliffside Chapora Fort views, and vibrant coastal cafés.',
    'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=900&q=80',
    15.5553000, 73.7517000, 'Open 24 Hours', 0.00, 'Free Entry', 'Nov – Feb',
    'Anjuna Flea Market, Aguada Fort, Vagator Beach', 4.70, 102, 1
  UNION ALL SELECT 'KL', 'Alleppey Backwaters', 'alleppey-backwaters', 'Nature',
    'Serene network of palm-fringed lagoons, tranquil canals, and classic wooden Kerala houseboats.',
    'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=900&q=80',
    9.4981000, 76.3388000, 'Sunrise – Sunset', 0.00, 'Houseboat Rates Vary', 'Sep – Mar',
    'Marari Beach, Kumarakom Bird Sanctuary, Vembanad Lake', 4.85, 79, 1
  UNION ALL SELECT 'KL', 'Munnar Tea Gardens', 'munnar-tea-gardens', 'Hill Station',
    'Rolling emerald carpets of tea estates, misty hairpin drives, and cool Western Ghats breezes.',
    'https://images.unsplash.com/photo-1593693411515-c20261bcad6e?w=900&q=80',
    10.0889000, 77.0595000, '7:00 AM – 6:00 PM', 120.00, '₹120 Tea Museum', 'Sep – Mar',
    'Eravikulam National Park, Mattupetty Dam, Top Station', 4.80, 68, 0
  UNION ALL SELECT 'UK', 'Rishikesh & Laxman Jhula', 'rishikesh-uttarakhand', 'Adventure',
    'Yoga capital of the world on the emerald Ganga, famous for white-water rafting and sunset Ganga Aarti.',
    'https://images.unsplash.com/photo-1586075010923-2dd4570fb338?w=900&q=80',
    30.0869000, 78.2676000, 'Open 24 Hours', 0.00, 'Free Entry', 'Sep – May',
    'Triveni Ghat, Beatles Ashram, Neelkanth Temple', 4.75, 91, 1
  UNION ALL SELECT 'JK', 'Dal Lake & Srinagar', 'dal-lake-srinagar', 'Nature',
    'Mirror-calm Himalayan lake lined with cedar houseboats, floating flower markets, and Zabarwan peaks.',
    'https://images.unsplash.com/photo-1595815771614-ade9d652a65d?w=900&q=80',
    34.1135000, 74.8723000, '6:00 AM – 9:00 PM', 0.00, 'Shikara from ₹600', 'Apr – Oct',
    'Shalimar Bagh, Gulmarg, Nishat Garden', 4.88, 74, 1
  UNION ALL SELECT 'KA', 'Hampi Ancient Ruins', 'hampi-ruins-karnataka', 'Heritage',
    'UNESCO World Heritage boulder landscape dotted with Vijayanagara stone chariots and sunset temples.',
    'https://images.unsplash.com/photo-1600100397608-f010e74a5d66?w=900&q=80',
    15.3350000, 76.4600000, '6:00 AM – 6:00 PM', 40.00, '₹40 Indian / ₹600 Foreign', 'Oct – Feb',
    'Virupaksha Temple, Matanga Hill, Tungabhadra River', 4.85, 63, 0
  UNION ALL SELECT 'TN', 'Ooty Nilgiri Hills', 'ooty-nilgiri-hills', 'Hill Station',
    'Queen of Hill Stations offering botanical gardens, eucalyptus hairpin climbs, and the heritage mountain railway.',
    'https://images.unsplash.com/photo-1589182373726-e4f658ab50f0?w=900&q=80',
    11.4102000, 76.6950000, '7:00 AM – 6:30 PM', 50.00, '₹50 Garden Entry', 'Oct – Jun',
    'Doddabetta Peak, Pykara Falls, Coonoor', 4.65, 72, 0
  UNION ALL SELECT 'ML', 'Cherrapunji & Nohkalikai Falls', 'cherrapunji-meghalaya', 'Waterfalls',
    'Cloud-kissed cliffs, living root bridges, and India''s tallest plunge waterfall in verdant East Khasi Hills.',
    'https://images.unsplash.com/photo-1551632811-561732d1e306?w=900&q=80',
    25.2702000, 91.7323000, '6:00 AM – 5:30 PM', 50.00, '₹50 Viewpoint', 'Oct – Apr',
    'Dawki River, Double Decker Root Bridge, Mawsmai Cave', 4.82, 57, 1
  UNION ALL SELECT 'GJ', 'Great Rann of Kutch', 'rann-of-kutch-gujarat', 'Desert',
    'Endless shimmering white salt desert under full moon skies, celebrating vibrant Kutchi culture and crafts.',
    'https://images.unsplash.com/photo-1589308078059-be1415eab4c3?w=900&q=80',
    23.7337000, 69.8597000, '6:00 AM – 8:00 PM', 100.00, '₹100 Permit Fee', 'Nov – Feb',
    'Kala Dungar, Bhuj Palace, Mandvi Beach', 4.78, 61, 0
  UNION ALL SELECT 'AN', 'Radhanagar Beach', 'radhanagar-beach-andaman', 'Beach',
    'Powdery white sand crescent framed by emerald jungle and translucent turquoise Andaman waters.',
    'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=900&q=80',
    11.9845000, 92.9508000, 'Sunrise – 5:30 PM', 0.00, 'Free Entry', 'Nov – Apr',
    'Elephant Beach, Cellular Jail, Ross Island', 4.92, 66, 1
  UNION ALL SELECT 'MH', 'Lonavala & Sahyadri Ghats', 'lonavala-sahyadri-maharashtra', 'Hill Station',
    'Monsoon-blessed cliff viewpoints, ancient Karla caves, and dramatic winding weekend rides from Mumbai and Pune.',
    'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?w=900&q=80',
    18.7557000, 73.4091000, 'Open 24 Hours', 0.00, 'Free Entry', 'Jun – Feb',
    'Tiger Point, Bhushi Dam, Lohagad Fort', 4.55, 84, 0
  UNION ALL SELECT 'PB', 'Golden Temple Amritsar', 'golden-temple-amritsar', 'Spiritual',
    'Glistening gold sanctum floating inside the sacred Amrit Sarovar, known for serene chants and community langar.',
    'https://images.unsplash.com/photo-1514222134-b57cbb8ce073?w=900&q=80',
    31.6200000, 74.8765000, 'Open 24 Hours', 0.00, 'Free Entry', 'Oct – Mar',
    'Jallianwala Bagh, Wagah Border, Partition Museum', 4.95, 140, 1
  UNION ALL SELECT 'DL', 'India Gate & Humayun Tomb', 'india-gate-new-delhi', 'Heritage',
    'Grand sandstone boulevards, iconic war memorial, and timeless Mughal architecture in the heart of the capital.',
    'https://images.unsplash.com/photo-1587474260584-136574528ed5?w=900&q=80',
    28.6129000, 77.2295000, 'Open 24 Hours', 40.00, '₹40 Tomb Entry', 'Oct – Mar',
    'Qutub Minar, Red Fort, Lodhi Garden', 4.70, 95, 0
  UNION ALL SELECT 'SK', 'Tsomgo Lake & Nathu La', 'tsomgo-lake-sikkim', 'Mountains',
    'Glacial Himalayan lake at 3,753m surrounded by prayer flags, alpine yaks, and snow peaks near Gangtok.',
    'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=900&q=80',
    27.3742000, 88.7619000, '7:00 AM – 3:00 PM (Permit)', 0.00, 'Permit Required', 'Mar – Jun, Oct – Dec',
    'Rumtek Monastery, MG Marg, Baba Mandir', 4.82, 51, 0
  UNION ALL SELECT 'WB', 'Darjeeling Tiger Hill', 'darjeeling-tiger-hill', 'Hill Station',
    'Golden dawn over Kanchenjunga peaks, aromatic heritage tea gardens, and the iconic steam toy train.',
    'https://images.unsplash.com/photo-1558431382-27e303142255?w=900&q=80',
    27.0410000, 88.2663000, '4:00 AM – 6:00 PM', 40.00, '₹40 Observatory', 'Oct – Dec, Mar – May',
    'Batasia Loop, Peace Pagoda, Happy Valley Tea Estate', 4.74, 59, 0
  UNION ALL SELECT 'RJ', 'Udaipur Lake Pichola', 'udaipur-lake-pichola', 'Heritage',
    'Romantic marble palaces mirrored in tranquil waters beneath the Aravalli hills of southern Rajasthan.',
    'https://images.unsplash.com/photo-1599661046289-e31897846e41?w=900&q=80',
    24.5764000, 73.6808000, '8:00 AM – 8:00 PM', 300.00, '₹300 City Palace', 'Sep – Mar',
    'Fateh Sagar Lake, Sajjangarh Fort, Jagdish Temple', 4.89, 88, 1
  UNION ALL SELECT 'AS', 'Kaziranga National Park', 'kaziranga-national-park', 'Wildlife',
    'UNESCO wetland sanctuary home to the world''s largest population of great Indian one-horned rhinoceros.',
    'https://images.unsplash.com/photo-1571536802807-30451e3955d8?w=900&q=80',
    26.5775000, 93.1711000, '7:00 AM – 4:00 PM (Nov–Apr)', 100.00, '₹100 Entry + Safari', 'Nov – Apr',
    'Orchid Park, Brahmaputra River, Jorhat Tea Estates', 4.83, 47, 0
  UNION ALL SELECT 'OD', 'Konark Sun Temple', 'konark-sun-temple-odisha', 'Heritage',
    '13th-century stone chariot sculpted with intricate celestial wheels along the golden Bay of Bengal coast.',
    'https://images.unsplash.com/photo-1596402184320-417e7178b2cd?w=900&q=80',
    19.8876000, 86.0945000, '6:00 AM – 8:00 PM', 40.00, '₹40 Indian / ₹600 Foreign', 'Oct – Mar',
    'Chandrabhaga Beach, Puri Jagannath Temple, Chilika Lake', 4.80, 44, 0
  UNION ALL SELECT 'TS', 'Charminar & Golconda Fort', 'charminar-hyderabad', 'Heritage',
    'Iconic four-minaret monument pulsing with old-city bazaars, pearl lanes, and hilltop Golconda acoustics.',
    'https://images.unsplash.com/photo-1572445271230-a78b5944a659?w=900&q=80',
    17.3616000, 78.4747000, '9:30 AM – 5:30 PM', 25.00, '₹25 Indian / ₹300 Foreign', 'Oct – Feb',
    'Golconda Fort, Hussain Sagar Lake, Chowmahalla Palace', 4.68, 76, 0
  UNION ALL SELECT 'PY', 'White Town French Quarter', 'white-town-puducherry', 'Beach',
    'Mustard-yellow colonial lanes, bougainvillea cafés, serene Promenade Beach, and soulful coastal sunsets.',
    'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=900&q=80',
    11.9341000, 79.8350000, 'Open 24 Hours', 0.00, 'Free Entry', 'Oct – Mar',
    'Rock Beach, Auroville, Paradise Beach', 4.72, 53, 0
) t ON s.code = t.code
ON DUPLICATE KEY UPDATE name = VALUES(name);

-- Hotels & Resorts (Sample Inventory)
INSERT INTO hotels (state_id, destination_id, name, address, city, latitude, longitude, description, image_url, facilities, contact_phone, contact_email, rating, price_min, is_featured, is_published)
SELECT s.id, d.id, h.name, h.addr, h.city, h.lat, h.lng, h.descr, h.img, h.fac, h.phone, h.email, h.rating, h.pmin, h.feat, 1
FROM (
  SELECT 'RJ' code, 'amber-fort-jaipur' dslug, 'Rambagh Heritage Haveli' name, 'Bhawani Singh Road, Civil Lines, Jaipur' addr, 'Jaipur' city, 26.8982 lat, 75.8081 lng,
    'Restored sandstone courtyard haveli with rooftop fort views, royal thali dining, and heated pool.' descr,
    'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=900&q=80' img,
    JSON_ARRAY('Free WiFi','Swimming Pool','Parking','Restaurant','AC','Spa') fac,
    '+91 141 255 0101' phone, 'stay@rambaghhaveli.example' email, 4.80 rating, 4200.00 pmin, 1 feat
  UNION ALL SELECT 'LA', 'pangong-tso-ladakh', 'Zanskar Horizon Lodge', 'Upper Tukcha Road, Leh, Ladakh', 'Leh', 34.1650, 77.5840,
    'Cozy mountain lodge built for high-altitude riders with bike parking, oxygen support, and Tibetan hearth café.',
    'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=900&q=80',
    JSON_ARRAY('Bike Garage','Heated Rooms','Free WiFi','Mountain View','Restaurant','Oxygen Support'),
    '+91 1982 250 112', 'hello@zanskarlodge.example', 4.85, 3600.00, 1
  UNION ALL SELECT 'HP', 'manali-solang-valley', 'Deodar Pines Resort', 'Old Manali Club House Road, Manali', 'Manali', 32.2572, 77.1815,
    'Cedar-wood boutique cabins tucked amidst apple orchards beside the rushing Beas River.',
    'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=900&q=80',
    JSON_ARRAY('Free WiFi','Fireplace','Parking','Cafe','Bonfire','River View'),
    '+91 1902 254 220', 'desk@deodarpines.example', 4.70, 2900.00, 1
  UNION ALL SELECT 'GA', 'goa-baga-chapora', 'Palms & Tide Beach Resort', 'Calangute-Baga Beach Strip, North Goa', 'Baga', 15.5520, 73.7535,
    'Sunlit tropical resort steps away from the waves with scooter rentals, infinity pool, and sunset deck.',
    'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=900&q=80',
    JSON_ARRAY('Beach Access','Swimming Pool','Free WiFi','Scooter Rental','Bar','Parking'),
    '+91 832 227 9900', 'reservations@palmsandtide.example', 4.65, 3800.00, 1
  UNION ALL SELECT 'KL', 'alleppey-backwaters', 'Emerald Lagoon Retreat', 'Punnamada Finishing Point, Alappuzha', 'Alappuzha', 9.5060, 76.3420,
    'Tranquil waterfront villas offering Ayurvedic wellness, private canoes, and authentic Kerala seafood.',
    'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=900&q=80',
    JSON_ARRAY('Lake View','Ayurveda Spa','Free WiFi','Boat Deck','Breakfast','Pool'),
    '+91 477 226 4401', 'stay@emeraldlagoon.example', 4.88, 5100.00, 1
  UNION ALL SELECT 'UP', 'taj-mahal-agra', 'Mughal Courtyard Suites', 'Taj East Gate Road, Agra', 'Agra', 27.1670, 78.0550,
    'Contemporary luxury hotel 900m from Taj East Gate with terrace dining overlooking the illuminated dome.',
    'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=900&q=80',
    JSON_ARRAY('Rooftop View','Free WiFi','Swimming Pool','Parking','Airport Shuttle','AC'),
    '+91 562 223 1188', 'info@mughalcourtyard.example', 4.72, 3400.00, 1
  UNION ALL SELECT 'UK', 'rishikesh-uttarakhand', 'Ganga Serenity Camp & Suites', 'Tapovan Badrinath Highway, Rishikesh', 'Rishikesh', 30.1310, 78.3230,
    'Peaceful hillside suites and luxury river camps featuring morning yoga, rafting desks, and organic meals.',
    'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=900&q=80',
    JSON_ARRAY('Yoga Deck','Rafting Desk','Free WiFi','Parking','Organic Cafe','Mountain View'),
    '+91 135 244 7780', 'book@gangaserenity.example', 4.75, 2500.00, 0
  UNION ALL SELECT 'RJ', 'udaipur-lake-pichola', 'Mewar Lakeview Palace', 'Hanuman Ghat, Lake Pichola, Udaipur', 'Udaipur', 24.5790, 73.6795,
    'White-washed lakefront boutique stay with arched jharokhas, sunset terraces, and candlelit rooftop dinners.',
    'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=900&q=80',
    JSON_ARRAY('Lake View','Rooftop Dining','Free WiFi','Spa','Parking','AC'),
    '+91 294 242 8899', 'stay@mewarlakeview.example', 4.90, 4800.00, 1
  UNION ALL SELECT 'ML', 'cherrapunji-meghalaya', 'Cloudridge Eco Resort', 'Sohra Plateau Road, Cherrapunji', 'Cherrapunji', 25.2760, 91.7200,
    'Elevated stone cottages perched over misty canyon waterfalls, ideal for North-East explorers.',
    'https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=900&q=80',
    JSON_ARRAY('Valley View','Free WiFi','Bonfire','Restaurant','Parking','Tour Desk'),
    '+91 3637 235 010', 'hello@cloudridge.example', 4.76, 3100.00, 0
  UNION ALL SELECT 'AN', 'radhanagar-beach-andaman', 'Coral Drift Island Villas', 'Govind Nagar Beach No. 2, Havelock', 'Swaraj Dweep', 12.0120, 92.9900,
    'Eco-chic thatched villas nestled by swaying palms with scuba diving access and fresh island cuisine.',
    'https://images.unsplash.com/photo-1540541338287-41700207dee6?w=900&q=80',
    JSON_ARRAY('Beachfront','Scuba Desk','Free WiFi','Restaurant','Hammocks','AC'),
    '+91 3192 282 199', 'stay@coraldrift.example', 4.86, 5600.00, 1
) h
JOIN states s ON s.code = h.code
LEFT JOIN destinations d ON d.slug = h.dslug
WHERE NOT EXISTS (SELECT 1 FROM hotels WHERE hotels.name = h.name);

-- Rooms (2-3 room types per hotel)
INSERT INTO rooms (hotel_id, room_type, title, description, image_url, price_per_night, capacity, total_units, amenities, is_available)
SELECT h.id, r.rtype, r.rtitle, r.rdesc, r.rimg, h.price_min + r.addon, r.cap, r.units, r.amen, 1
FROM hotels h
CROSS JOIN (
  SELECT 'Deluxe Room' rtype, 'Heritage Deluxe King' rtitle, 'Spacious air-conditioned room with plush king bed, city or garden balcony, and rain shower.' rdesc,
    'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800&q=80' rimg, 0 addon, 2 cap, 4 units,
    JSON_ARRAY('King Bed','WiFi','Breakfast','En-suite Bath','Tea/Coffee') amen
  UNION ALL SELECT 'Super Deluxe', 'Panorama Balcony Suite', 'Elevated corner room with sweeping views, seating lounge, and curated local welcome hamper.',
    'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800&q=80', 1400, 3, 3,
    JSON_ARRAY('Balcony View','WiFi','Mini Bar','Breakfast','Work Desk')
  UNION ALL SELECT 'Family Suite', 'Grand Royal Family Suite', 'Interconnected two-bedroom retreat perfect for families and touring groups with extra lounge space.',
    'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800&q=80', 2800, 4, 2,
    JSON_ARRAY('2 Queen Beds','Living Area','WiFi','Breakfast','Bathtub')
) r
WHERE NOT EXISTS (SELECT 1 FROM rooms WHERE rooms.hotel_id = h.id AND rooms.room_type = r.rtype);

-- Travel Packages
INSERT INTO travel_packages (state_id, title, duration_days, price_per_person, category, description, image_url, highlights, itinerary, is_featured, is_published)
SELECT s.id, p.title, p.days, p.price, p.cat, p.descr, p.img, p.hl, p.itin, p.feat, 1
FROM (
  SELECT 'LA' code, 'Ultimate Leh-Ladakh Motorcycle Expedition' title, 9 days, 28500.00 price, 'Bike Tour' cat,
    'Conquer Khardung La, Pangong Tso, Nubra sand dunes, and Magnetic Hill on an unforgettable Himalayan loop.' descr,
    'https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?w=900&q=80' img,
    JSON_ARRAY('Khardung La 5,359m','Pangong Lakeside Stay','Support Vehicle','Permits Included') hl,
    'Day 1: Leh Acclimatization | Day 2: Sham Valley | Day 3: Nubra via Khardung La | Day 4: Turtuk | Day 5: Pangong Tso | Day 6: Hanle | Day 7: Tso Moriri | Day 8: Return to Leh | Day 9: Departure' itin, 1 feat
  UNION ALL SELECT 'RJ', 'Royal Rajasthan Heritage Car Circuit', 7, 22900.00, 'Road Trip',
    'Cruise smooth desert highways connecting Jaipur forts, Jodhpur blue lanes, and Udaipur lakes.',
    'https://images.unsplash.com/photo-1477587458883-47145ed94245?w=900&q=80',
    JSON_ARRAY('Boutique Havelis','Desert Sunset Jeep','Amber & Mehrangarh','Lake Boat Ride'),
    'Day 1-2: Jaipur | Day 3-4: Jodhpur | Day 5: Ranakpur & Kumbhalgarh | Day 6-7: Udaipur', 1
  UNION ALL SELECT 'KL', 'Kerala Backwaters & Misty Munnar Escape', 6, 19500.00, 'Nature',
    'Unwind across spice-scented tea valleys of Munnar, Periyar wildlife, and an overnight Alleppey houseboat.',
    'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=900&q=80',
    JSON_ARRAY('Private Houseboat','Tea Factory Tour','Kathakali Show','Ayurvedic Spa'),
    'Day 1: Kochi | Day 2-3: Munnar | Day 4: Thekkady | Day 5: Alleppey Houseboat | Day 6: Departure', 1
  UNION ALL SELECT 'ML', 'Meghalaya Clouds & Root Bridges Trail', 5, 17800.00, 'Adventure',
    'Discover Shillong cafés, crystal Dawki boating, Mawlynnong village, and Cherrapunji canyon waterfalls.',
    'https://images.unsplash.com/photo-1551632811-561732d1e306?w=900&q=80',
    JSON_ARRAY('Living Root Bridge','Dawki Crystal River','Nohkalikai Falls','Local Homestays'),
    'Day 1: Guwahati to Shillong | Day 2: Cherrapunji | Day 3: Double Decker Trek | Day 4: Dawki & Mawlynnong | Day 5: Return', 1
  UNION ALL SELECT 'GA', 'Goa Coastal Riders Weekend Getaway', 4, 11900.00, 'Beach',
    'Explore hidden South Goa cliffs, Portuguese Old Goa, spice farms, and vibrant sunset beach stretches.',
    'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=900&q=80',
    JSON_ARRAY('North & South Trails','Fontainhas Walk','Sunset Cruise','Beach Resort'),
    'Day 1: Panaji & Fontainhas | Day 2: North Beaches & Chapora | Day 3: Dudhsagar / Spice Farm | Day 4: South Goa Coves', 0
  UNION ALL SELECT 'HP', 'Spiti Valley High-Altitude Circuit', 8, 25500.00, 'Bike Tour',
    'Traverse Kinnaur cliff roads, Key Monastery, Chandratal Lake, and Kunzum La on India''s rawest loop.',
    'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=900&q=80',
    JSON_ARRAY('Key Monastery','Chandratal Camp','Hikkim Post Office','Expert Marshal'),
    'Day 1: Shimla | Day 2: Sangla | Day 3: Kalpa | Day 4: Nako & Tabo | Day 5-6: Kaza & Key | Day 7: Chandratal | Day 8: Manali', 1
) p
JOIN states s ON s.code = p.code
WHERE NOT EXISTS (SELECT 1 FROM travel_packages WHERE travel_packages.title = p.title);

-- Gallery Entries
INSERT INTO gallery (state_id, title, category, image_url, caption, is_published)
SELECT s.id, g.title, g.cat, g.img, g.cap, 1
FROM (
  SELECT 'LA' code, 'Dawn Over Pangong Lake' title, 'Mountains' cat, 'https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?w=900&q=80' img, 'Mirror-like blues at 14,000 ft on the Leh-Pangong circuit.' cap
  UNION ALL SELECT 'UP', 'Golden Hour at Taj Mahal', 'Heritage', 'https://images.unsplash.com/photo-1564507592333-c60657eea523?w=900&q=80', 'Soft morning light illuminating the timeless marble dome.'
  UNION ALL SELECT 'KL', 'Alleppey Houseboat Drift', 'Nature', 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=900&q=80', 'Cruising serene emerald canals lined with swaying coconut palms.'
  UNION ALL SELECT 'RJ', 'Pink City Palaces', 'Heritage', 'https://images.unsplash.com/photo-1477587458883-47145ed94245?w=900&q=80', 'Warm desert tones across Jaipur''s architectural skyline.'
  UNION ALL SELECT 'HP', 'Himalayan Hairpin Curves', 'Road Trips', 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=900&q=80', 'Scenic winding tarmac leading toward Rohtang and Spiti.'
  UNION ALL SELECT 'GA', 'Arabian Sea Sunset', 'Beaches', 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=900&q=80', 'Golden waves kissing the quiet coves of Goa.'
  UNION ALL SELECT 'JK', 'Tranquil Dal Lake Shikara', 'Nature', 'https://images.unsplash.com/photo-1595815771614-ade9d652a65d?w=900&q=80', 'Morning mist gliding past wooden houseboats in Srinagar.'
  UNION ALL SELECT 'AN', 'Turquoise Andaman Lagoon', 'Beaches', 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=900&q=80', 'Crystal coral waters stretching to the horizon at Radhanagar.'
  UNION ALL SELECT 'PB', 'Serenity at Golden Temple', 'Spiritual', 'https://images.unsplash.com/photo-1514222134-b57cbb8ce073?w=900&q=80', 'Reflections across the sacred pool in Amritsar.'
) g
JOIN states s ON s.code = g.code
WHERE NOT EXISTS (SELECT 1 FROM gallery WHERE gallery.title = g.title);
