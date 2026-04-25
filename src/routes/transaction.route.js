const express = require('express');
const router = express.Router();
const transactionController = require('../controllers/transaction.controller');
const { requireAuth } = require('../middlewares/auth.middleware');

router.get('/', requireAuth, transactionController.index);
router.get('/create', requireAuth, transactionController.create);
router.post('/', requireAuth, transactionController.store);

module.exports = router;
