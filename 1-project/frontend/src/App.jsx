import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { UserRoute, AdminRoute } from './components/ProtectedRoute';
import { LoadingSpinner } from './components/UI';

import MainLayout from './layouts/MainLayout';
import UserLayout from './layouts/UserLayout';
import AdminLayout from './layouts/AdminLayout';

// Eager load primary entry page for instant first paint
import Home from './pages/Home';

// Lazy-load all secondary, map, user portal, and admin portal pages
const StatesPage = lazy(() => import('./pages/StatesPage'));
const StateDetailPage = lazy(() => import('./pages/StateDetailPage'));
const DestinationsPage = lazy(() => import('./pages/DestinationsPage'));
const DestinationDetailPage = lazy(() => import('./pages/DestinationDetailPage'));
const HotelsPage = lazy(() => import('./pages/HotelsPage'));
const HotelDetailPage = lazy(() => import('./pages/HotelDetailPage'));
const MapExplorerPage = lazy(() => import('./pages/MapExplorerPage'));
const PackagesPage = lazy(() => import('./pages/PackagesPage'));
const GalleryPage = lazy(() => import('./pages/GalleryPage'));
const BudgetCalculatorPage = lazy(() => import('./pages/BudgetCalculatorPage'));
const UserLogin = lazy(() => import('./pages/UserLogin'));
const UserRegister = lazy(() => import('./pages/UserRegister'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const AdminLogin = lazy(() => import('./pages/AdminLogin'));
const NotFound = lazy(() => import('./pages/NotFound'));

// User Portal Pages
const UserDashboard = lazy(() => import('./user/UserDashboard'));
const UserProfile = lazy(() => import('./user/UserProfile'));
const MyTrips = lazy(() => import('./user/MyTrips'));
const BikeTripPlanner = lazy(() => import('./user/BikeTripPlanner'));
const CarTripPlanner = lazy(() => import('./user/CarTripPlanner'));
const MyBookings = lazy(() => import('./user/MyBookings'));
const MyWishlist = lazy(() => import('./user/MyWishlist'));
const MyReviews = lazy(() => import('./user/MyReviews'));
const MyBudgets = lazy(() => import('./user/MyBudgets'));
const UserNotifications = lazy(() => import('./user/UserNotifications'));

// Admin Portal Pages
const AdminDashboard = lazy(() => import('./admin/AdminDashboard'));
const AdminUsers = lazy(() => import('./admin/AdminUsers'));
const AdminStates = lazy(() => import('./admin/AdminStates'));
const AdminDestinations = lazy(() => import('./admin/AdminDestinations'));
const AdminBikeTrips = lazy(() => import('./admin/AdminBikeTrips'));
const AdminCarTrips = lazy(() => import('./admin/AdminCarTrips'));
const AdminHotels = lazy(() => import('./admin/AdminHotels'));
const AdminRooms = lazy(() => import('./admin/AdminRooms'));
const AdminBookings = lazy(() => import('./admin/AdminBookings'));
const AdminRoutes = lazy(() => import('./admin/AdminRoutes'));
const AdminPackages = lazy(() => import('./admin/AdminPackages'));
const AdminGallery = lazy(() => import('./admin/AdminGallery'));
const AdminReviews = lazy(() => import('./admin/AdminReviews'));
const AdminNotifications = lazy(() => import('./admin/AdminNotifications'));
const AdminReports = lazy(() => import('./admin/AdminReports'));
const AdminAdmins = lazy(() => import('./admin/AdminAdmins'));
const AdminSettings = lazy(() => import('./admin/AdminSettings'));

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Suspense fallback={<LoadingSpinner label="Loading page..." />}>
          <Routes>
            {/* Public & Auth */}
            <Route element={<MainLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/states" element={<StatesPage />} />
              <Route path="/states/:id" element={<StateDetailPage />} />
              <Route path="/destinations" element={<DestinationsPage />} />
              <Route path="/destinations/:id" element={<DestinationDetailPage />} />
              <Route path="/hotels" element={<HotelsPage />} />
              <Route path="/hotels/:id" element={<HotelDetailPage />} />
              <Route path="/map" element={<MapExplorerPage />} />
              <Route path="/packages" element={<PackagesPage />} />
              <Route path="/gallery" element={<GalleryPage />} />
              <Route path="/budget-calculator" element={<BudgetCalculatorPage />} />
              <Route path="/login" element={<UserLogin />} />
              <Route path="/register" element={<UserRegister />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
            </Route>

            {/* User Portal (Protected USER role) */}
            <Route
              path="/user"
              element={
                <UserRoute>
                  <UserLayout />
                </UserRoute>
              }
            >
              <Route index element={<Navigate to="/user/dashboard" replace />} />
              <Route path="dashboard" element={<UserDashboard />} />
              <Route path="profile" element={<UserProfile />} />
              <Route path="trips" element={<MyTrips />} />
              <Route path="bike-planner" element={<BikeTripPlanner />} />
              <Route path="car-planner" element={<CarTripPlanner />} />
              <Route path="bookings" element={<MyBookings />} />
              <Route path="wishlist" element={<MyWishlist />} />
              <Route path="reviews" element={<MyReviews />} />
              <Route path="budgets" element={<MyBudgets />} />
              <Route path="notifications" element={<UserNotifications />} />
            </Route>

            {/* Separate Admin Portal Login */}
            <Route path="/admin/login" element={<AdminLogin />} />

            {/* Admin Portal (Protected ADMIN roles) */}
            <Route
              path="/admin"
              element={
                <AdminRoute>
                  <AdminLayout />
                </AdminRoute>
              }
            >
              <Route index element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="users" element={<AdminUsers />} />
              <Route path="states" element={<AdminStates />} />
              <Route path="destinations" element={<AdminDestinations />} />
              <Route path="bike-trips" element={<AdminBikeTrips />} />
              <Route path="car-trips" element={<AdminCarTrips />} />
              <Route path="hotels" element={<AdminHotels />} />
              <Route path="rooms" element={<AdminRooms />} />
              <Route path="bookings" element={<AdminBookings />} />
              <Route path="routes" element={<AdminRoutes />} />
              <Route path="packages" element={<AdminPackages />} />
              <Route path="gallery" element={<AdminGallery />} />
              <Route path="reviews" element={<AdminReviews />} />
              <Route path="notifications" element={<AdminNotifications />} />
              <Route path="reports" element={<AdminReports />} />
              <Route path="admins" element={<AdminAdmins />} />
              <Route path="settings" element={<AdminSettings />} />
            </Route>

            <Route element={<MainLayout />}>
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AuthProvider>
  );
}
