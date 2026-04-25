const Location = require('../models/Location');
const Joi = require('joi');

const schema = Joi.object({
  name: Joi.string().min(2).max(50).required().messages({
    'string.min': 'Tên vị trí phải có ít nhất 2 ký tự',
    'any.required': 'Vui lòng nhập tên vị trí',
  }),
  description: Joi.string().allow('').max(200),
  icon: Joi.string().allow('').max(10).default('📍'),
});

const index = async (req, res, next) => {
  try {
    const locations = await Location.find().populate('createdBy', 'name').sort({ createdAt: -1 });
    res.render('locations/index', { title: 'Vị trí', locations, error: null, success: req.query.success });
  } catch (err) { next(err); }
};

const store = async (req, res, next) => {
  const { error, value } = schema.validate(req.body, { abortEarly: true });
  if (error) {
    const locations = await Location.find().populate('createdBy', 'name');
    return res.render('locations/index', { title: 'Vị trí', locations, error: error.details[0].message, success: null });
  }
  try {
    await Location.create({ ...value, createdBy: req.user._id });
    res.redirect('/locations?success=1');
  } catch (err) {
    if (err.code === 11000) {
      const locations = await Location.find().populate('createdBy', 'name');
      return res.render('locations/index', { title: 'Vị trí', locations, error: 'Tên vị trí đã tồn tại', success: null });
    }
    next(err);
  }
};

const update = async (req, res, next) => {
  const { error, value } = schema.validate(req.body, { abortEarly: true });
  if (error) return res.redirect('/locations?error=' + encodeURIComponent(error.details[0].message));
  try {
    await Location.findByIdAndUpdate(req.params.id, value, { runValidators: true });
    res.redirect('/locations?success=1');
  } catch (err) { next(err); }
};

const destroy = async (req, res, next) => {
  try {
    await Location.findByIdAndDelete(req.params.id);
    res.redirect('/locations?success=1');
  } catch (err) { next(err); }
};

module.exports = { index, store, update, destroy };
