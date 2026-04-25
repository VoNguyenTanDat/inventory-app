const itemService = require('../services/item.service');
const transactionService = require('../services/transaction.service');
const exportService = require('../services/export.service');

const exportItemsExcel = async (req, res, next) => {
  try {
    const items = await itemService.getAllItems(req.query);
    const workbook = await exportService.exportItemsToExcel(items);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=inventory-items-${Date.now()}.xlsx`);
    await workbook.xlsx.write(res);
    res.end();
  } catch (err) { next(err); }
};

const exportTransactionsExcel = async (req, res, next) => {
  try {
    const transactions = await transactionService.getTransactions({ limit: 1000 });
    const workbook = await exportService.exportTransactionsToExcel(transactions);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=inventory-transactions-${Date.now()}.xlsx`);
    await workbook.xlsx.write(res);
    res.end();
  } catch (err) { next(err); }
};

const exportItemsPDF = async (req, res, next) => {
  try {
    const items = await itemService.getAllItems(req.query);
    exportService.exportItemsToPDF(items, res);
  } catch (err) { next(err); }
};

module.exports = { exportItemsExcel, exportTransactionsExcel, exportItemsPDF };
