const Transaction = require('../models/Transaction');
const Item = require('../models/Item');

const createTransaction = async ({ itemId, userId, type, quantity, note }) => {
  // Bước 1: Tìm vật dụng trong database xem có tồn tại không
  const item = await Item.findById(itemId);
  if (!item) throw new Error('Vật dụng không tồn tại');

  // Bước 2: Nếu là xuất kho (out) mà số lượng muốn xuất lại lớn hơn số lượng đang có thì báo lỗi
  if (type === 'out' && item.quantity < quantity) {
    throw new Error(`Số lượng xuất (${quantity}) vượt quá tồn kho (${item.quantity})`);
  }

  // Bước 3: Tính toán số lượng tồn kho mới
  const quantityBefore = item.quantity;
  const quantityAfter = type === 'in'
    ? quantityBefore + quantity  // Nhập thì cộng thêm
    : quantityBefore - quantity; // Xuất thì trừ đi

  // Bước 4: Lưu lại số lượng tồn kho mới của vật dụng đó vào Database
  const updatedItem = await Item.findByIdAndUpdate(itemId, { quantity: quantityAfter }, { new: true })
    .populate('category', 'name').populate('location', 'name');

  // Bước 5: Tạo một thẻ ghi nhớ (Lịch sử giao dịch) lưu vào Database để sau này tra cứu
  const transaction = await Transaction.create({
    item: itemId,
    user: userId,
    type,
    quantity,
    note,
    quantityBefore,
    quantityAfter,
  });

  // Gắn thêm thông tin tên vật dụng và tên người tạo để trả về kết quả đầy đủ
  const populated = await transaction.populate([
    { path: 'item', select: 'name unit' },
    { path: 'user', select: 'name' },
  ]);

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

module.exports = { createTransaction, getTransactions };
