const express = require('express');
const { body } = require('express-validator');
const { handleValidation } = require('../validators/validators');
const { verifyToken, requireUser } = require('../middleware/auth');
const bookings = require('../controllers/bookingController');

const router = express.Router();
router.use(verifyToken, requireUser);

router.get('/my', bookings.getMyBookings);
router.post(
  '/',
  [
    body('hotel_id').isInt({ min: 1 }).withMessage('Valid hotel required.'),
    body('room_id').isInt({ min: 1 }).withMessage('Valid room required.'),
    body('check_in').isISO8601().withMessage('Valid check-in date required.'),
    body('check_out').isISO8601().withMessage('Valid check-out date required.'),
  ],
  handleValidation,
  bookings.createBooking
);
router.patch('/:id/cancel', bookings.cancelMyBooking);

module.exports = router;
