const express = require('express');
const authMiddleware = require('../middlewares/auth.middleware');
const router = express.Router();
const  foodController = require('../controllers/food.controller');
const multer = require('multer');
// this should be protected  ,
// therefore create a middleware to check if
// the user is authenticated

const upload = multer({storage: multer.memoryStorage()}); 

    router.post('/',
        authMiddleware.authFoodPartnerMiddleware,
        upload.single('video'),
        foodController.createFood);

module.exports = router;