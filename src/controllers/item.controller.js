const itemService = require('../services/item.service');
const Category = require('../models/Category');
const Location = require('../models/Location');
const { getTransactions } = require('../services/transaction.service');
const Joi = require('joi');
const fs = require('fs');
const path = require('path');

const itemSchema = Joi.object({
  name: Joi.string().min(2).max(100).required().messages({
    'string.min': 'Tên vật dụng phải có ít nhất 2 ký tự',
    'any.required': 'Vui lòng nhập tên vật dụng',
  }),
  description: Joi.string().allow('').max(500),
  category: Joi.string().required().messages({ 'any.required': 'Vui lòng chọn danh mục' }),
  location: Joi.string().required().messages({ 'any.required': 'Vui lòng chọn vị trí' }),
  quantity: Joi.number().min(0).required().messages({
    'number.min': 'Số lượng không được âm',
    'any.required': 'Vui lòng nhập số lượng',
  }),
  unit: Joi.string().max(20).required().messages({ 'any.required': 'Vui lòng nhập đơn vị' }),
  minQuantity: Joi.number().min(0).default(1),
});

const index = async (req, res, next) => {
  try {
    const { search, category, location, status, sort, page = 1 } = req.query;
    const limit = 10;
    const skip = (parseInt(page) - 1) * limit;

    const [items, totalCount, categories, locations] = await Promise.all([
      itemService.getAllItems({ search, category, location, status, sort, limit, skip }),
      itemService.countItems({ search, category, location, status }),
      Category.find().sort('name'),
      Location.find().sort('name'),
    ]);

    const totalPages = Math.ceil(totalCount / limit);

    // Build pagination base query string (without page)
    const { page: _p, ...restQuery } = req.query;
    const paginationBase = new URLSearchParams(restQuery).toString();

    // Build export query string
    const { page: _p2, ...exportQuery } = req.query;
    const queryString = Object.keys(exportQuery).length
      ? '?' + new URLSearchParams(exportQuery).toString()
      : '';

    res.render('items/index', {
      title: 'Vật dụng', items, categories, locations,
      query: req.query, totalCount, totalPages,
      currentPage: parseInt(page), paginationBase, queryString,
    });
  } catch (err) { next(err); }
};

const create = async (req, res, next) => {
  try {
    const [categories, locations] = await Promise.all([
      Category.find().sort('name'),
      Location.find().sort('name'),
    ]);
    res.render('items/create', { title: 'Thêm vật dụng', categories, locations, error: null });
  } catch (err) { next(err); }
};

const store = async (req, res, next) => {
  const { error, value } = itemSchema.validate(req.body, { abortEarly: true });
  if (error) {
    const [categories, locations] = await Promise.all([Category.find(), Location.find()]);
    return res.render('items/create', {
      title: 'Thêm vật dụng', categories, locations, error: error.details[0].message,
    });
  }
  try {
    const data = { ...value, createdBy: req.user._id };
    if (req.file) data.image = `/images/uploads/${req.file.filename}`;
    await itemService.createItem(data);
    res.redirect('/items');
  } catch (err) { next(err); }
};

const edit = async (req, res, next) => {
  try {
    const [item, categories, locations] = await Promise.all([
      itemService.getItemById(req.params.id),
      Category.find().sort('name'),
      Location.find().sort('name'),
    ]);
    if (!item) return res.redirect('/items');
    res.render('items/edit', { title: 'Chỉnh sửa vật dụng', item, categories, locations, error: null });
  } catch (err) { next(err); }
};

const update = async (req, res, next) => {
  const { error, value } = itemSchema.validate(req.body, { abortEarly: true });
  if (error) {
    const [item, categories, locations] = await Promise.all([
      itemService.getItemById(req.params.id),
      Category.find(), Location.find(),
    ]);
    return res.render('items/edit', {
      title: 'Chỉnh sửa vật dụng', item, categories, locations, error: error.details[0].message,
    });
  }
  try {
    const existing = await itemService.getItemById(req.params.id);
    const data = { ...value };
    if (req.file) {
      // Delete old image
      if (existing.image) {
        const oldPath = path.join(__dirname, '../public', existing.image);
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      }
      data.image = `/images/uploads/${req.file.filename}`;
    }
    await itemService.updateItem(req.params.id, data);
    res.redirect('/items');
  } catch (err) { next(err); }
};

const destroy = async (req, res, next) => {
  try {
    const item = await itemService.getItemById(req.params.id);
    if (item && item.image) {
      const imgPath = path.join(__dirname, '../public', item.image);
      if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
    }
    await itemService.deleteItem(req.params.id);
    res.redirect('/items');
  } catch (err) { next(err); }
};

const show = async (req, res, next) => {
  try {
    const item = await itemService.getItemById(req.params.id);
    if (!item) return res.redirect('/items');
    const transactions = await getTransactions({ item: req.params.id, limit: 20 });
    res.render('items/show', { title: item.name, item, transactions });
  } catch (err) { next(err); }
};

module.exports = { index, create, store, edit, update, destroy, show };
