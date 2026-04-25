const Item = require('../models/Item');
const Category = require('../models/Category');
const Location = require('../models/Location');
const Transaction = require('../models/Transaction');
const itemService = require('../services/item.service');
const transactionService = require('../services/transaction.service');

const index = async (req, res, next) => {
  try {
    const [totalItems, totalCategories, totalLocations, lowStockItems, recentTransactions, stats, categoryStats] =
      await Promise.all([
        Item.countDocuments(),
        Category.countDocuments(),
        Location.countDocuments(),
        itemService.getLowStockItems(),
        transactionService.getTransactions({ limit: 5 }),
        transactionService.getTransactionStats(),
        Item.aggregate([
          { $group: { _id: '$category', count: { $sum: 1 } } },
          { $lookup: { from: 'categories', localField: '_id', foreignField: '_id', as: 'cat' } },
          { $unwind: { path: '$cat', preserveNullAndEmptyArrays: true } },
        ]),
      ]);

    const categoryData = {
      labels: categoryStats.map(c => c.cat ? c.cat.name : 'Chưa phân loại'),
      values: categoryStats.map(c => c.count),
    };

    res.render('dashboard/index', {
      title: 'Tổng quan',
      totalItems,
      totalCategories,
      totalLocations,
      lowStockItems,
      recentTransactions,
      stats: JSON.stringify(stats),
      categoryData: JSON.stringify(categoryData),
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { index };
