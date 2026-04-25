const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/category.controller');
const { requireAuth } = require('../middlewares/auth.middleware');
const { requireRole } = require('../middlewares/role.middleware');

router.get('/', requireAuth, categoryController.index);
router.post('/', requireAuth, requireRole('admin'), categoryController.store);
router.post('/:id/update', requireAuth, requireRole('admin'), categoryController.update);
router.post('/:id/delete', requireAuth, requireRole('admin'), categoryController.destroy);

module.exports = router;
