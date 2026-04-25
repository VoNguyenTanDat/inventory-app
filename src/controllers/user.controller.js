const User = require('../models/User');
const Joi = require('joi');

const createSchema = Joi.object({
  name: Joi.string().min(2).max(50).required().messages({ 'any.required': 'Vui lòng nhập tên' }),
  email: Joi.string().email().required().messages({ 'string.email': 'Email không hợp lệ', 'any.required': 'Vui lòng nhập email' }),
  password: Joi.string().min(6).required().messages({ 'string.min': 'Mật khẩu phải có ít nhất 6 ký tự', 'any.required': 'Vui lòng nhập mật khẩu' }),
  role: Joi.string().valid('admin', 'member').default('member'),
});

const index = async (req, res, next) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.render('users/index', {
      title: 'Quản lý người dùng',
      users,
      error: req.query.error || null,
      success: req.query.success || null,
    });
  } catch (err) { next(err); }
};

const store = async (req, res, next) => {
  const { error, value } = createSchema.validate(req.body, { abortEarly: true });
  if (error) {
    const users = await User.find().sort({ createdAt: -1 });
    return res.render('users/index', { title: 'Quản lý người dùng', users, error: error.details[0].message, success: null });
  }
  try {
    const existing = await User.findOne({ email: value.email });
    if (existing) {
      const users = await User.find().sort({ createdAt: -1 });
      return res.render('users/index', { title: 'Quản lý người dùng', users, error: 'Email đã được sử dụng', success: null });
    }
    await User.create(value);
    res.redirect('/users?success=1');
  } catch (err) { next(err); }
};

const updateRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!['admin', 'member'].includes(role)) return res.redirect('/users?error=Role không hợp lệ');
    // Prevent self-demotion
    if (String(req.params.id) === String(req.user._id) && role === 'member') {
      return res.redirect('/users?error=Không thể tự hạ quyền của mình');
    }
    await User.findByIdAndUpdate(req.params.id, { role });
    res.redirect('/users?success=1');
  } catch (err) { next(err); }
};

const destroy = async (req, res, next) => {
  try {
    if (String(req.params.id) === String(req.user._id)) {
      return res.redirect('/users?error=Không thể xóa tài khoản của chính mình');
    }
    await User.findByIdAndDelete(req.params.id);
    res.redirect('/users?success=1');
  } catch (err) { next(err); }
};

module.exports = { index, store, updateRole, destroy };
