const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const authMiddleware = require('../middlewares/auth.middleware');

// User routes
router.post('/user/register', authController.registerUser);
router.post('/user/login', authController.loginUser);
router.get('/user/logout', authController.logoutUser);
router.get('/user/session', authMiddleware.authUserMiddleware, authController.getUserSession);

// Food Partner routes
router.post('/foodpartner/register', authController.registerFoodPartner);
router.post('/foodpartner/login', authController.loginFoodPartner);
router.get('/foodpartner/logout', authController.logoutFoodPartner);
router.get('/foodpartner/session', authMiddleware.authFoodPartnerMiddleware, authController.getFoodPartnerSession);

module.exports = router; 