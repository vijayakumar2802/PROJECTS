-- ============================================================
-- ROUTEVIBE - All India Smart Travel, Bike & Car Trip Planning,
-- Hotel Booking & Admin Management System
-- MySQL 8.0 Database Schema (19 Core Tables + 2 System Tables)
-- ============================================================

CREATE DATABASE IF NOT EXISTS routevibe
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE routevibe;

SET FOREIGN_KEY_CHECKS = 0;

-- 1. users (strictly USER role only; passwords hashed with bcrypt)
CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  phone VARCHAR(25) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('USER') NOT NULL DEFAULT 'USER',
  status ENUM('ACTIVE', 'BLOCKED') NOT NULL DEFAULT 'ACTIVE',
  avatar_url VARCHAR(500) NULL,
  city VARCHAR(100) NULL,
  bio VARCHAR(500) NULL,
  last_login DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_users_status (status),
  INDEX idx_users_created (created_at),
  INDEX idx_users_name (full_name)
) ENGINE=InnoDB;

-- 2. admins (separate privileged table for Admin Portal)
CREATE TABLE IF NOT EXISTS admins (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  phone VARCHAR(25) NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('SUPER_ADMIN', 'ADMIN', 'MODERATOR') NOT NULL DEFAULT 'ADMIN',
  status ENUM('ACTIVE', 'INACTIVE') NOT NULL DEFAULT 'ACTIVE',
  last_login DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_admins_status (status)
) ENGINE=InnoDB;

-- 3. states (All 28 States and 8 Union Territories of India)
CREATE TABLE IF NOT EXISTS states (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  code VARCHAR(10) NOT NULL UNIQUE,
  type ENUM('STATE', 'UNION_TERRITORY') NOT NULL DEFAULT 'STATE',
  region ENUM('North', 'South', 'East', 'West', 'Central', 'North-East', 'Islands') NOT NULL,
  capital VARCHAR(100) NOT NULL,
  description TEXT NULL,
  image_url VARCHAR(600) NULL,
  best_season VARCHAR(120) NULL,
  is_published TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_states_type (type),
  INDEX idx_states_region (region),
  INDEX idx_states_published (is_published)
) ENGINE=InnoDB;

-- 4. districts
CREATE TABLE IF NOT EXISTS districts (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  state_id INT UNSIGNED NOT NULL,
  name VARCHAR(120) NOT NULL,
  description VARCHAR(400) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_district_state (state_id, name),
  CONSTRAINT fk_districts_state FOREIGN KEY (state_id) REFERENCES states(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 5. destinations
CREATE TABLE IF NOT EXISTS destinations (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  state_id INT UNSIGNED NOT NULL,
  district_id INT UNSIGNED NULL,
  name VARCHAR(160) NOT NULL,
  slug VARCHAR(190) NOT NULL UNIQUE,
  category VARCHAR(80) NOT NULL DEFAULT 'Heritage',
  description TEXT NOT NULL,
  image_url VARCHAR(600) NULL,
  latitude DECIMAL(10, 7) NOT NULL,
  longitude DECIMAL(10, 7) NOT NULL,
  opening_hours VARCHAR(160) NULL,
  entry_fee DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  entry_fee_label VARCHAR(120) NULL,
  best_season VARCHAR(120) NULL,
  nearby_attractions TEXT NULL,
  rating_avg DECIMAL(3, 2) NOT NULL DEFAULT 4.50,
  review_count INT UNSIGNED NOT NULL DEFAULT 0,
  is_featured TINYINT(1) NOT NULL DEFAULT 0,
  is_published TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_dest_state (state_id),
  INDEX idx_dest_category (category),
  INDEX idx_dest_featured (is_featured),
  INDEX idx_dest_published (is_published),
  CONSTRAINT fk_dest_state FOREIGN KEY (state_id) REFERENCES states(id) ON DELETE CASCADE,
  CONSTRAINT fk_dest_district FOREIGN KEY (district_id) REFERENCES districts(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 6. destination_images
CREATE TABLE IF NOT EXISTS destination_images (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  destination_id INT UNSIGNED NOT NULL,
  image_url VARCHAR(600) NOT NULL,
  caption VARCHAR(240) NULL,
  sort_order INT UNSIGNED NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_dest_img_dest FOREIGN KEY (destination_id) REFERENCES destinations(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 7. bike_trips
CREATE TABLE IF NOT EXISTS bike_trips (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  title VARCHAR(180) NOT NULL,
  start_location VARCHAR(200) NOT NULL,
  start_lat DECIMAL(10, 7) NULL,
  start_lng DECIMAL(10, 7) NULL,
  destination VARCHAR(200) NOT NULL,
  dest_lat DECIMAL(10, 7) NULL,
  dest_lng DECIMAL(10, 7) NULL,
  bike_model VARCHAR(140) NOT NULL,
  mileage_kmpl DECIMAL(6, 2) NOT NULL,
  fuel_price DECIMAL(8, 2) NOT NULL,
  distance_km DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  estimated_duration_min INT UNSIGNED NOT NULL DEFAULT 0,
  fuel_cost DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  other_cost DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  total_cost DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  notes TEXT NULL,
  status ENUM('PLANNED', 'COMPLETED', 'CANCELLED') NOT NULL DEFAULT 'PLANNED',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_bike_user (user_id),
  INDEX idx_bike_status (status),
  CONSTRAINT fk_bike_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 8. car_trips
CREATE TABLE IF NOT EXISTS car_trips (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  title VARCHAR(180) NOT NULL,
  start_location VARCHAR(200) NOT NULL,
  start_lat DECIMAL(10, 7) NULL,
  start_lng DECIMAL(10, 7) NULL,
  destination VARCHAR(200) NOT NULL,
  dest_lat DECIMAL(10, 7) NULL,
  dest_lng DECIMAL(10, 7) NULL,
  car_model VARCHAR(140) NOT NULL,
  fuel_type ENUM('PETROL', 'DIESEL', 'CNG', 'ELECTRIC') NOT NULL DEFAULT 'PETROL',
  mileage_kmpl DECIMAL(6, 2) NOT NULL,
  fuel_price DECIMAL(8, 2) NOT NULL,
  distance_km DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  estimated_duration_min INT UNSIGNED NOT NULL DEFAULT 0,
  fuel_cost DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  toll_cost DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  other_cost DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  total_cost DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  notes TEXT NULL,
  status ENUM('PLANNED', 'COMPLETED', 'CANCELLED') NOT NULL DEFAULT 'PLANNED',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_car_user (user_id),
  INDEX idx_car_status (status),
  CONSTRAINT fk_car_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 9. trip_stops
CREATE TABLE IF NOT EXISTS trip_stops (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  trip_type ENUM('BIKE', 'CAR') NOT NULL,
  trip_id INT UNSIGNED NOT NULL,
  stop_order INT UNSIGNED NOT NULL DEFAULT 1,
  location_name VARCHAR(200) NOT NULL,
  latitude DECIMAL(10, 7) NULL,
  longitude DECIMAL(10, 7) NULL,
  notes VARCHAR(300) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_stops_lookup (trip_type, trip_id, stop_order)
) ENGINE=InnoDB;

-- 10. hotels
CREATE TABLE IF NOT EXISTS hotels (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  state_id INT UNSIGNED NOT NULL,
  destination_id INT UNSIGNED NULL,
  name VARCHAR(180) NOT NULL,
  address VARCHAR(320) NOT NULL,
  city VARCHAR(120) NOT NULL,
  latitude DECIMAL(10, 7) NULL,
  longitude DECIMAL(10, 7) NULL,
  description TEXT NULL,
  image_url VARCHAR(600) NULL,
  facilities JSON NULL,
  contact_phone VARCHAR(30) NULL,
  contact_email VARCHAR(160) NULL,
  rating DECIMAL(3, 2) NOT NULL DEFAULT 4.40,
  price_min DECIMAL(10, 2) NOT NULL DEFAULT 2500.00,
  is_featured TINYINT(1) NOT NULL DEFAULT 0,
  is_published TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_hotels_state (state_id),
  INDEX idx_hotels_city (city),
  INDEX idx_hotels_price (price_min),
  CONSTRAINT fk_hotels_state FOREIGN KEY (state_id) REFERENCES states(id) ON DELETE CASCADE,
  CONSTRAINT fk_hotels_dest FOREIGN KEY (destination_id) REFERENCES destinations(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 11. rooms
CREATE TABLE IF NOT EXISTS rooms (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  hotel_id INT UNSIGNED NOT NULL,
  room_type VARCHAR(100) NOT NULL,
  title VARCHAR(180) NOT NULL,
  description TEXT NULL,
  image_url VARCHAR(600) NULL,
  price_per_night DECIMAL(10, 2) NOT NULL,
  capacity INT UNSIGNED NOT NULL DEFAULT 2,
  total_units INT UNSIGNED NOT NULL DEFAULT 5,
  amenities JSON NULL,
  is_available TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_rooms_hotel (hotel_id),
  INDEX idx_rooms_price (price_per_night),
  CONSTRAINT fk_rooms_hotel FOREIGN KEY (hotel_id) REFERENCES hotels(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 12. bookings
CREATE TABLE IF NOT EXISTS bookings (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  booking_ref VARCHAR(32) NOT NULL UNIQUE,
  user_id INT UNSIGNED NOT NULL,
  hotel_id INT UNSIGNED NOT NULL,
  room_id INT UNSIGNED NOT NULL,
  check_in DATE NOT NULL,
  check_out DATE NOT NULL,
  nights INT UNSIGNED NOT NULL DEFAULT 1,
  guests INT UNSIGNED NOT NULL DEFAULT 2,
  guest_name VARCHAR(120) NOT NULL,
  guest_email VARCHAR(160) NOT NULL,
  guest_phone VARCHAR(30) NOT NULL,
  room_price_per_night DECIMAL(10, 2) NOT NULL,
  total_amount DECIMAL(12, 2) NOT NULL,
  special_requests VARCHAR(500) NULL,
  status ENUM('PENDING', 'CONFIRMED', 'REJECTED', 'CANCELLED', 'COMPLETED') NOT NULL DEFAULT 'PENDING',
  admin_note VARCHAR(500) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_bookings_user (user_id),
  INDEX idx_bookings_room_dates (room_id, status, check_in, check_out),
  INDEX idx_bookings_status (status),
  INDEX idx_bookings_created (created_at),
  CONSTRAINT fk_bookings_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_bookings_hotel FOREIGN KEY (hotel_id) REFERENCES hotels(id) ON DELETE CASCADE,
  CONSTRAINT fk_bookings_room FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 13. reviews
CREATE TABLE IF NOT EXISTS reviews (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  item_type ENUM('DESTINATION', 'HOTEL') NOT NULL,
  destination_id INT UNSIGNED NULL,
  hotel_id INT UNSIGNED NULL,
  rating TINYINT UNSIGNED NOT NULL,
  title VARCHAR(180) NULL,
  comment TEXT NOT NULL,
  status ENUM('PUBLISHED', 'HIDDEN', 'FLAGGED') NOT NULL DEFAULT 'PUBLISHED',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_reviews_user (user_id),
  INDEX idx_reviews_item (item_type, destination_id, hotel_id),
  INDEX idx_reviews_status (status),
  CONSTRAINT fk_reviews_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_reviews_dest FOREIGN KEY (destination_id) REFERENCES destinations(id) ON DELETE CASCADE,
  CONSTRAINT fk_reviews_hotel FOREIGN KEY (hotel_id) REFERENCES hotels(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 14. wishlist
CREATE TABLE IF NOT EXISTS wishlist (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  item_type ENUM('DESTINATION', 'HOTEL') NOT NULL,
  destination_id INT UNSIGNED NULL,
  hotel_id INT UNSIGNED NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_wish_dest (user_id, item_type, destination_id),
  UNIQUE KEY uq_wish_hotel (user_id, item_type, hotel_id),
  CONSTRAINT fk_wish_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_wish_dest FOREIGN KEY (destination_id) REFERENCES destinations(id) ON DELETE CASCADE,
  CONSTRAINT fk_wish_hotel FOREIGN KEY (hotel_id) REFERENCES hotels(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 15. budgets
CREATE TABLE IF NOT EXISTS budgets (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  title VARCHAR(180) NOT NULL,
  trip_type ENUM('BIKE', 'CAR', 'GENERAL') NOT NULL DEFAULT 'GENERAL',
  trip_ref_id INT UNSIGNED NULL,
  fuel_cost DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  hotel_cost DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  food_cost DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  toll_cost DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  entry_fee_cost DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  other_cost DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  total_cost DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  notes VARCHAR(500) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_budgets_user (user_id),
  CONSTRAINT fk_budgets_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 16. notifications
CREATE TABLE IF NOT EXISTS notifications (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  recipient_type ENUM('USER', 'ADMIN') NOT NULL,
  recipient_id INT UNSIGNED NULL,
  type VARCHAR(60) NOT NULL,
  title VARCHAR(200) NOT NULL,
  message VARCHAR(600) NOT NULL,
  link VARCHAR(255) NULL,
  is_read TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_notif_recipient (recipient_type, recipient_id, is_read),
  INDEX idx_notif_created (created_at)
) ENGINE=InnoDB;

-- 17. travel_packages
CREATE TABLE IF NOT EXISTS travel_packages (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  state_id INT UNSIGNED NULL,
  title VARCHAR(180) NOT NULL,
  duration_days INT UNSIGNED NOT NULL DEFAULT 3,
  price_per_person DECIMAL(10, 2) NOT NULL,
  category VARCHAR(80) NOT NULL DEFAULT 'Adventure',
  description TEXT NULL,
  image_url VARCHAR(600) NULL,
  highlights JSON NULL,
  itinerary TEXT NULL,
  is_featured TINYINT(1) NOT NULL DEFAULT 0,
  is_published TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_packages_state FOREIGN KEY (state_id) REFERENCES states(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 18. gallery
CREATE TABLE IF NOT EXISTS gallery (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  state_id INT UNSIGNED NULL,
  destination_id INT UNSIGNED NULL,
  title VARCHAR(180) NOT NULL,
  category VARCHAR(80) NOT NULL DEFAULT 'Landscapes',
  image_url VARCHAR(600) NOT NULL,
  caption VARCHAR(400) NULL,
  is_published TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_gallery_state FOREIGN KEY (state_id) REFERENCES states(id) ON DELETE SET NULL,
  CONSTRAINT fk_gallery_dest FOREIGN KEY (destination_id) REFERENCES destinations(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 19. activity_logs
CREATE TABLE IF NOT EXISTS activity_logs (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  actor_type ENUM('ADMIN', 'USER') NOT NULL,
  actor_id INT UNSIGNED NULL,
  actor_name VARCHAR(120) NULL,
  action VARCHAR(120) NOT NULL,
  entity_type VARCHAR(80) NOT NULL,
  entity_id INT UNSIGNED NULL,
  details VARCHAR(600) NULL,
  ip_address VARCHAR(64) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_logs_actor (actor_type, actor_id),
  INDEX idx_logs_created (created_at)
) ENGINE=InnoDB;

-- 20. website_settings (Admin-configurable settings)
CREATE TABLE IF NOT EXISTS website_settings (
  setting_key VARCHAR(100) PRIMARY KEY,
  setting_value TEXT NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 21. password_resets
CREATE TABLE IF NOT EXISTS password_resets (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  token_hash VARCHAR(255) NOT NULL,
  expires_at DATETIME NOT NULL,
  used_at DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_resets_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

SET FOREIGN_KEY_CHECKS = 1;
