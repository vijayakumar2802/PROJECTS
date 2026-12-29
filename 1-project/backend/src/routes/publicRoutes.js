const express = require('express');
const pub = require('../controllers/publicController');

const router = express.Router();

router.get('/settings', pub.getPublicSettings);
router.get('/home', pub.getHomeData);
router.get('/states', pub.getStates);
router.get('/states/:id', pub.getStateDetail);
router.get('/destinations', pub.getDestinations);
router.get('/destinations/:id', pub.getDestinationDetail);
router.get('/hotels', pub.getHotels);
router.get('/hotels/:id', pub.getHotelDetail);
router.get('/packages', pub.getPackages);
router.get('/gallery', pub.getGallery);
router.get('/map-data', pub.getMapData);
router.post('/route-estimate', pub.estimateRoute);

module.exports = router;
