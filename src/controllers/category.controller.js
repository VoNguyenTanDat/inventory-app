const Category = require('../models/Category');
const Joi = require('joi');

const schema = Joi.object({
  name: Joi.string().min(2).max(50).required().messages({
    'string.min': 'Tên danh mục phải có ít nhất 2 ký tự',
    'any.required': 'Vui lòng nhập tên danh mục',
  }),
  description: Joi.string().allow('').max(200),
  icon: Joi.string().allow('').max(10).default('📦'),
});

const index = async (req, res, next) => {
  try {
    const categories = await Category.find().populate('createdBy', 'name').sort({ createdAt: -1 });
    res.render('categories/index', { title: 'Danh mục', categories, error: null, success: req.query.success });
  } catch (err) { next(err); }
};

const store = async (req, res, next) => {
  const { error, value } = schema.validate(req.body, { abortEarly: true });
  if (error) {
    const categories = await Category.find().populate('createdBy', 'name').sort({ createdAt: -1 });
    return res.render('categories/index', { title: 'Danh mục', categories, error: error.details[0].message, success: null });
  }
  try {
    await Category.create({ ...value, createdBy: req.user._id });
    res.redirect('/categories?success=1');
  } catch (err) {
    if (err.code === 11000) {
      const categories = await Category.find().populate('createdBy', 'name');
      return res.render('categories/index', { title: 'Danh mục', categories, error: 'Tên danh mục đã tồn tại', success: null });
    }
    next(err);
  }
};

const update = async (req, res, next) => {
  const { error, value } = schema.validate(req.body, { abortEarly: true });
  if (error) return res.redirect('/categories?error=' + encodeURIComponent(error.details[0].message));
  try {
    await Category.findByIdAndUpdate(req.params.id, value, { runValidators: true });
    res.redirect('/categories?success=1');
  } catch (err) { next(err); }
};

const destroy = async (req, res, next) => {
  try {
    const Item = require('../models/Item');
    const itemCount = await Item.countDocuments({ category: req.params.id });
    if (itemCount > 0) {
      return res.redirect(
        `/categories?error=${encodeURIComponent(`Không thể xóa — có ${itemCount} vật dụng đang dùng danh mục này`)}`
      );
    }
    await Category.findByIdAndDelete(req.params.id);
    res.redirect('/categories?success=1');
  } catch (err) { next(err); }
};

module.exports = { index, store, update, destroy };
