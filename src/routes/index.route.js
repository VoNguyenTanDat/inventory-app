const express = require('express');
const router = express.Router();

// Public routes
router.use('/auth', require('./auth.route'));

// Protected routes
router.use('/', require('./dashboard.route'));
router.use('/items', require('./item.route'));
router.use('/categories', require('./category.route'));
router.use('/locations', require('./location.route'));
router.use('/transactions', require('./transaction.route'));
router.use('/users', require('./user.route'));
router.use('/profile', require('./profile.route'));
router.use('/export', require('./export.route'));

module.exports = router;
