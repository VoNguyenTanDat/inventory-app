const transactionService = require('../services/transaction.service');
const Item = require('../models/Item');
const Joi = require('joi');

const schema = Joi.object({
  item: Joi.string().required().messages({ 'any.required': 'Vui lòng chọn vật dụng' }),
  type: Joi.string().valid('in', 'out').required().messages({ 'any.required': 'Vui lòng chọn loại giao dịch' }),
  quantity: Joi.number().min(1).required().messages({
    'number.min': 'Số lượng phải ít nhất là 1',
    'any.required': 'Vui lòng nhập số lượng',
  }),
  note: Joi.string().allow('').max(300),
});

const index = async (req, res, next) => {
  try {
    const { type, item: itemFilter } = req.query;
    const [transactions, items] = await Promise.all([
      transactionService.getTransactions({ type, item: itemFilter }),
      Item.find().sort('name'),
    ]);
    res.render('transactions/index', { title: 'Lịch sử giao dịch', transactions, items, query: req.query });
  } catch (err) { next(err); }
};

const create = async (req, res, next) => {
  try {
    const items = await Item.find().sort('name');
    res.render('transactions/create', { title: 'Nhập/Xuất kho', items, error: null, prefill: req.query });
  } catch (err) { next(err); }
};

const store = async (req, res, next) => {
  // Bước 1: Dùng Joi để kiểm tra dữ liệu từ form có hợp lệ không (ví dụ số lượng có bị âm không)
  const { error, value } = schema.validate(req.body, { abortEarly: true });
  
  // Bước 2: Nếu dữ liệu sai, lấy lại danh sách vật dụng và báo lỗi ngay trên trang đó
  if (error) {
    const items = await Item.find().sort('name');
    return res.render('transactions/create', {
      title: 'Nhập/Xuất kho', items, error: error.details[0].message, prefill: req.body,
    });
  }

  try {
    // Bước 3: Nếu dữ liệu chuẩn, đẩy sang Service để nó xử lý việc cộng/trừ số lượng trong Database
    await transactionService.createTransaction({ ...value, itemId: value.item, userId: req.user._id });
    
    // Bước 4: Làm xong thì tự động chuyển hướng (redirect) về lại trang danh sách
    res.redirect('/transactions');
  } catch (err) {
    // Bắt lỗi từ Service (ví dụ: muốn xuất 5 cái nhưng kho chỉ còn 2 cái) -> Báo lỗi
    const items = await Item.find().sort('name');
    res.render('transactions/create', { title: 'Nhập/Xuất kho', items, error: err.message, prefill: req.body });
  }
};

module.exports = { index, create, store };
