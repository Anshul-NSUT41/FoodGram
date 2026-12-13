const express = require('express');
const foodModel = require('../models/foodpartner.model');
const authMiddleware = require('../middlewares/auth.middleware');
const router = express.Router();
const  foodController = require('../controllers/food.controller');

// this should be protected  ,
// therefore create a middleware to check if
// the user is authenticated

router.post('/', authMiddleware.authFoodPartnerMiddleware, foodController.createFood);

module.exports = router;