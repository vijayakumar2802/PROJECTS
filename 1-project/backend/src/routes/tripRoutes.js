const express = require('express');
const { verifyToken, requireUser } = require('../middleware/auth');
const trips = require('../controllers/tripController');

const router = express.Router();
router.use(verifyToken, requireUser);

router.get('/bike', trips.listBikeTrips);
router.post('/bike', trips.createBikeTrip);
router.put('/bike/:id', trips.updateBikeTrip);
router.delete('/bike/:id', trips.deleteBikeTrip);

router.get('/car', trips.listCarTrips);
router.post('/car', trips.createCarTrip);
router.put('/car/:id', trips.updateCarTrip);
router.delete('/car/:id', trips.deleteCarTrip);

module.exports = router;
