# ROUTEVIBE

**All India Smart Travel, Bike & Car Trip Planning, Hotel Booking & Admin Management System**

> *Explore India. Ride Your Way. Discover More.*

---

## Key Features

- **All 28 Indian States & 8 Union Territories** with capitals, regions, districts, best visiting seasons, and destinations.
- **Public Explorer**: Home showcase, state-wise explorer, destination search/filter/detail pages, hotels & resorts, packages, gallery, interactive India map, and trip budget calculator.
- **Separate User Portal (`/login`, `/register`, `/user/*`)**:
  - Registration automatically assigns `USER` role, stores a bcrypt hash in MySQL, displays the user in Admin User Management immediately, and generates notifications for both user and admin.
  - Personal dashboard, profile editor, **Bike Trip Planner** (multi-stop + mileage + fuel cost + Leaflet/OSRM map), **Car Trip Planner** (Petrol/Diesel/CNG/EV + tolls + total budget + map), hotel booking requests & history, wishlist, reviews, saved budgets, and notifications.
- **Separate Admin Portal (`/admin/login`, `/admin/*`)**:
  - Full 18-item sidebar: Dashboard (14 live stats), User Management (search, filter, sort, pagination, view trips/bookings, edit, block/unblock, delete — passwords never returned), State & District Management, Destination Management (with photo upload or URL), Bike/Car Trip Management, Hotel & Room Management, Booking Management (prevents overlapping confirmed room bookings inside a MySQL transaction), Map & Route Management, Travel Packages, Gallery, Review Moderation, Notifications & Broadcasts, Reports & Analytics (Chart.js + CSV export), Admin Management & Audit Logs, Website Settings, and Logout.
- **Security**: Separate `users` and `admins` tables, JWT with portal/role claims, bcrypt password hashing, active-status verification on every request, booking ownership validation, parameterized MySQL queries, `helmet`, `cors`, rate limiting, and audit logs.

> **Important Disclaimers**
> - Hotel room inventory is **sample data** for demonstration. No live external booking provider or payment gateway is charged.
> - Map route lines and travel durations use **OpenStreetMap / OSRM** public routing and fall back to straight-line road-factor estimates when offline.

---

## Project Structure

```text
e:\SLA\PROJECT\
├── database/
│   ├── schema.sql          # 19 core tables + website_settings + password_resets
│   └── seed.sql            # All 28 States & 8 UTs, districts, destinations, hotels, rooms, packages, gallery
├── backend/
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── config/         # MySQL connection pool
│       ├── controllers/    # Auth, Public, User, Trips, Bookings, Admin, Reports
│       ├── middleware/     # JWT/RBAC auth, error handler, safe multer uploads
│       ├── routes/         # Express REST routers
│       ├── scripts/        # initDb.js (creates schema, seeds data & bcrypt admin/user accounts)
│       ├── utils/          # Activity logger, notifications, route math
│       └── validators/     # express-validator middleware
└── frontend/
    ├── package.json
    ├── vite.config.js      # Proxies /api and /uploads to backend:5000
    └── src/
        ├── assets/data/    # Indian cities, bike/car models, Haversine road estimator
        ├── components/     # Navbar, Footer, RouteMap (Leaflet+OSRM), SafeImage, UI helpers
        ├── context/        # Separate user & admin AuthContext
        ├── hooks/          # useDebounce
        ├── layouts/        # MainLayout, UserLayout, AdminLayout (18 menu items)
        ├── pages/          # Public & auth pages
        ├── user/           # User Dashboard, Bike & Car Planners, Bookings, Wishlist, Reviews, Budgets
        └── admin/          # Complete 17-screen Admin Console + Logout
```

---

## Setup Instructions (Windows / MySQL 8.0)

### 1. Configure Backend Environment

```powershell
cd e:\SLA\PROJECT\backend
copy .env.example .env
```

Edit `backend/.env` and enter your local MySQL password in `DB_PASSWORD=...` (and customize `JWT_SECRET` for production).

### 2. Initialize MySQL Database & Seed Data

Make sure the `MySQL80` Windows service is running, then run:

```powershell
cd e:\SLA\PROJECT\backend
npm run init-db
```

This creates the `routevibe` database, all 21 tables, all **28 States & 8 Union Territories**, sample destinations/hotels/rooms/packages/gallery, and seeds bcrypt-hashed demo accounts:

- **Admin Portal** (`/admin/login`): `admin@routevibe.in` / `Admin@12345`
- **Sample User Accounts** (`/login`):
  - `aarav@example.com` / `User@12345`
  - `priya@example.com` / `User@12345`

### 3. Start the Backend API

```powershell
cd e:\SLA\PROJECT\backend
npm run dev
```

API runs on: `http://localhost:5000` (health check: `http://localhost:5000/api/health`).

### 4. Start the React Frontend

Open a second terminal:

```powershell
cd e:\SLA\PROJECT\frontend
npm run dev
```

Open: `http://localhost:5173`

---

## Production Build

```powershell
cd e:\SLA\PROJECT\frontend
npm run build
```

---

## Main API Endpoints

- **Auth**: `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/admin/login`, `POST /api/auth/forgot-password`, `POST /api/auth/reset-password`, `GET /api/auth/me`
- **Public**: `GET /api/public/home`, `/states`, `/states/:id`, `/destinations`, `/destinations/:id`, `/hotels`, `/hotels/:id`, `/packages`, `/gallery`, `/map-data`, `POST /api/public/route-estimate`
- **User Portal (JWT + USER)**: `/api/user/dashboard`, `/profile`, `/wishlist`, `/reviews`, `/budgets`, `/notifications`, `/api/trips/bike`, `/api/trips/car`, `/api/bookings`
- **Admin Portal (JWT + ADMIN)**: `/api/admin/dashboard`, `/users`, `/states`, `/destinations`, `/bike-trips`, `/car-trips`, `/hotels`, `/rooms`, `/bookings`, `/packages`, `/gallery`, `/reviews`, `/notifications`, `/reports`, `/reports/export`, `/admins`, `/settings`, `/upload`
