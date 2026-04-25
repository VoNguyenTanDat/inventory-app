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
  const { error, value } = schema.validate(req.body, { abortEarly: true });
  if (error) {
    const items = await Item.find().sort('name');
    return res.render('transactions/create', {
      title: 'Nhập/Xuất kho', items, error: error.details[0].message, prefill: req.body,
    });
  }
  try {
    await transactionService.createTransaction({ ...value, itemId: value.item, userId: req.user._id });
    res.redirect('/transactions');
  } catch (err) {
    const items = await Item.find().sort('name');
    res.render('transactions/create', { title: 'Nhập/Xuất kho', items, error: err.message, prefill: req.body });
  }
};

module.exports = { index, create, store };
