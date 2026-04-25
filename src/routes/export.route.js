const express = require('express');
const router = express.Router();
const exportController = require('../controllers/export.controller');
const { requireAuth } = require('../middlewares/auth.middleware');

router.get('/items/excel', requireAuth, exportController.exportItemsExcel);
router.get('/items/pdf', requireAuth, exportController.exportItemsPDF);
router.get('/transactions/excel', requireAuth, exportController.exportTransactionsExcel);

module.exports = router;
