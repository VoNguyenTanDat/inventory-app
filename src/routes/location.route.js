const express = require('express');
const router = express.Router();
const locationController = require('../controllers/location.controller');
const { requireAuth } = require('../middlewares/auth.middleware');
const { requireRole } = require('../middlewares/role.middleware');

router.get('/', requireAuth, locationController.index);
router.post('/', requireAuth, requireRole('admin'), locationController.store);
router.post('/:id/update', requireAuth, requireRole('admin'), locationController.update);
router.post('/:id/delete', requireAuth, requireRole('admin'), locationController.destroy);

module.exports = router;
