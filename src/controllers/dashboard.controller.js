const Item = require('../models/Item');
const Category = require('../models/Category');
const Location = require('../models/Location');
const Transaction = require('../models/Transaction');
const itemService = require('../services/item.service');
const transactionService = require('../services/transaction.service');

const index = async (req, res, next) => {
  try {
    const [totalItems, totalCategories, totalLocations, lowStockItems, recentTransactions] =
      await Promise.all([
        Item.countDocuments(),
        Category.countDocuments(),
        Location.countDocuments(),
        itemService.getLowStockItems(),
        transactionService.getTransactions({ limit: 5 }),
      ]);

    res.render('dashboard/index', {
      title: 'Tổng quan',
      totalItems,
      totalCategories,
      totalLocations,
      lowStockItems,
      recentTransactions,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { index };
