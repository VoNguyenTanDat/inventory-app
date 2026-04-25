const express = require('express');
const router = express.Router();
const itemController = require('../controllers/item.controller');
const { requireAuth } = require('../middlewares/auth.middleware');
const { requireRole } = require('../middlewares/role.middleware');
const upload = require('../helpers/upload.helper');

router.get('/', requireAuth, itemController.index);
router.get('/create', requireAuth, requireRole('admin'), itemController.create);
router.post('/', requireAuth, requireRole('admin'), upload.single('image'), itemController.store);
router.get('/:id', requireAuth, itemController.show);
router.get('/:id/edit', requireAuth, requireRole('admin'), itemController.edit);
router.post('/:id/update', requireAuth, requireRole('admin'), upload.single('image'), itemController.update);
router.post('/:id/delete', requireAuth, requireRole('admin'), itemController.destroy);

module.exports = router;
