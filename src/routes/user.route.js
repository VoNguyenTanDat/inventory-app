const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const { requireAuth } = require('../middlewares/auth.middleware');
const { requireRole } = require('../middlewares/role.middleware');

router.get('/', requireAuth, requireRole('admin'), userController.index);
router.post('/', requireAuth, requireRole('admin'), userController.store);
router.post('/:id/role', requireAuth, requireRole('admin'), userController.updateRole);
router.post('/:id/delete', requireAuth, requireRole('admin'), userController.destroy);

module.exports = router;
