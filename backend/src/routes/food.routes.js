const express = require('express');
const authMiddleware = require('../middlewares/auth.middleware');
const router = express.Router();
const foodController = require('../controllers/food.controller');
const multer = require('multer');

const upload = multer({ storage: multer.memoryStorage() });

router.get(
    '/',
    authMiddleware.authUserMiddleware,
    foodController.getFoodFeed
);
router.get(
    '/mine',
    authMiddleware.authFoodPartnerMiddleware,
    foodController.getFoodPartnerPosts
);
router.post(
    '/',
    authMiddleware.authFoodPartnerMiddleware,
    upload.single('video'),
    foodController.createFood
);
router.delete('/:id', authMiddleware.authFoodPartnerMiddleware, foodController.deleteFood);

module.exports = router;