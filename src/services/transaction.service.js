const Transaction = require('../models/Transaction');
const Item = require('../models/Item');
const socketHelper = require('../helpers/socket.helper');

const createTransaction = async ({ itemId, userId, type, quantity, note }) => {
  const item = await Item.findById(itemId);
  if (!item) throw new Error('Vật dụng không tồn tại');

  if (type === 'out' && item.quantity < quantity) {
    throw new Error(`Số lượng xuất (${quantity}) vượt quá tồn kho (${item.quantity})`);
  }

  const quantityBefore = item.quantity;
  const quantityAfter = type === 'in'
    ? quantityBefore + quantity
    : quantityBefore - quantity;

  // Update item quantity
  const updatedItem = await Item.findByIdAndUpdate(itemId, { quantity: quantityAfter }, { new: true })
    .populate('category', 'name').populate('location', 'name');

  // Create transaction record
  const transaction = await Transaction.create({
    item: itemId,
    user: userId,
    type,
    quantity,
    note,
    quantityBefore,
    quantityAfter,
  });

  const populated = await transaction.populate([
    { path: 'item', select: 'name unit' },
    { path: 'user', select: 'name' },
  ]);

  // Emit realtime events
  socketHelper.emitNewTransaction(populated);
  if (quantityAfter <= updatedItem.minQuantity) {
    socketHelper.emitLowStockAlert(updatedItem);
  }

  return populated;
};

const getTransactions = async (filters = {}) => {
  const query = {};
  if (filters.item) query.item = filters.item;
  if (filters.type) query.type = filters.type;

  return Transaction.find(query)
    .populate('item', 'name unit')
    .populate('user', 'name')
    .sort({ createdAt: -1 })
    .limit(filters.limit || 50);
};

const getTransactionStats = async () => {
  const now = new Date();
  const thirtyDaysAgo = new Date(now.setDate(now.getDate() - 30));

  return Transaction.aggregate([
    { $match: { createdAt: { $gte: thirtyDaysAgo } } },
    {
      $group: {
        _id: { type: '$type', day: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } } },
        total: { $sum: '$quantity' },
      },
    },
    { $sort: { '_id.day': 1 } },
  ]);
};

module.exports = { createTransaction, getTransactions, getTransactionStats };
