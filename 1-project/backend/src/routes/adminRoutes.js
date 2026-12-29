const express = require('express');
const { verifyToken, requireAdmin, requireSuperAdmin } = require('../middleware/auth');
const { upload } = require('../middleware/upload');
const admin = require('../controllers/adminController');
const reports = require('../controllers/reportController');

const router = express.Router();
router.use(verifyToken, requireAdmin);

router.get('/dashboard', admin.getDashboardStats);
router.post('/upload', upload.single('image'), admin.handleImageUpload);

// Users
router.get('/users', admin.listUsers);
router.get('/users/:id', admin.getUserDetail);
router.put('/users/:id', admin.updateUser);
router.patch('/users/:id/status', admin.setUserStatus);
router.delete('/users/:id', admin.deleteUser);

// States & Districts
router.get('/states', admin.listAllStates);
router.post('/states', admin.createState);
router.put('/states/:id', admin.updateState);
router.delete('/states/:id', admin.deleteState);
router.get('/states/:stateId/districts', admin.listDistricts);
router.post('/states/:stateId/districts', admin.createDistrict);
router.delete('/districts/:id', admin.deleteDistrict);

// Destinations
router.get('/destinations', admin.listAllDestinations);
router.post('/destinations', admin.createDestination);
router.put('/destinations/:id', admin.updateDestination);
router.delete('/destinations/:id', admin.deleteDestination);

// Trips
router.get('/bike-trips', admin.listAllBikeTrips);
router.delete('/bike-trips/:id', admin.deleteAdminBikeTrip);
router.get('/car-trips', admin.listAllCarTrips);
router.delete('/car-trips/:id', admin.deleteAdminCarTrip);

// Hotels & Rooms
router.get('/hotels', admin.listAllHotels);
router.post('/hotels', admin.createHotel);
router.put('/hotels/:id', admin.updateHotel);
router.delete('/hotels/:id', admin.deleteHotel);
router.get('/rooms', admin.listAllRooms);
router.post('/rooms', admin.createRoom);
router.put('/rooms/:id', admin.updateRoom);
router.delete('/rooms/:id', admin.deleteRoom);

// Bookings
router.get('/bookings', admin.listAllBookings);
router.patch('/bookings/:id/status', admin.updateBookingStatus);

// Packages & Gallery
router.get('/packages', admin.listAllPackages);
router.post('/packages', admin.createPackage);
router.put('/packages/:id', admin.updatePackage);
router.delete('/packages/:id', admin.deletePackage);

router.get('/gallery', admin.listAllGallery);
router.post('/gallery', admin.createGalleryItem);
router.delete('/gallery/:id', admin.deleteGalleryItem);

// Reviews
router.get('/reviews', admin.listAllReviews);
router.patch('/reviews/:id/status', admin.updateReviewStatus);
router.delete('/reviews/:id', admin.deleteAdminReview);

// Notifications
router.get('/notifications', admin.listAdminNotifications);
router.patch('/notifications/:id/read', admin.markAdminNotificationsRead);
router.post('/notifications/broadcast', admin.broadcastNotification);

// Reports
router.get('/reports', reports.getAnalyticsReports);
router.get('/reports/export', reports.exportReportCsv);

// Admins
router.get('/admins', admin.listAdmins);
router.post('/admins', requireSuperAdmin, admin.createAdmin);
router.patch('/admins/:id/status', requireSuperAdmin, admin.updateAdminStatus);

// Settings
router.get('/settings', admin.getSettings);
router.put('/settings', admin.updateSettings);

module.exports = router;
