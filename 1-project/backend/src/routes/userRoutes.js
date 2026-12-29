const express = require('express');
const { verifyToken, requireUser } = require('../middleware/auth');
const user = require('../controllers/userController');

const router = express.Router();
router.use(verifyToken, requireUser);

router.get('/dashboard', user.getUserDashboard);
router.get('/profile', user.getProfile);
router.put('/profile', user.updateProfile);

router.get('/wishlist', user.getWishlist);
router.post('/wishlist', user.addWishlist);
router.delete('/wishlist/:id', user.removeWishlist);

router.get('/reviews', user.getMyReviews);
router.post('/reviews', user.createReview);
router.delete('/reviews/:id', user.deleteMyReview);

router.get('/budgets', user.getMyBudgets);
router.post('/budgets', user.createBudget);
router.delete('/budgets/:id', user.deleteBudget);

router.get('/notifications', user.getUserNotifications);
router.patch('/notifications/:id/read', user.markUserNotificationsRead);

module.exports = router;
