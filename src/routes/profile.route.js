const express = require('express');
const router = express.Router();
const profileController = require('../controllers/profile.controller');
const { requireAuth } = require('../middlewares/auth.middleware');
const upload = require('../helpers/upload.helper');

router.get('/', requireAuth, profileController.showProfile);
router.post('/update', requireAuth, upload.single('avatar'), profileController.updateProfile);
router.post('/change-password', requireAuth, profileController.changePassword);

module.exports = router;
