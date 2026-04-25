const User = require('../models/User');
const Joi = require('joi');
const path = require('path');
const fs = require('fs');

const profileSchema = Joi.object({
  name: Joi.string().min(2).max(50).required().messages({
    'string.min': 'Tên phải có ít nhất 2 ký tự',
    'any.required': 'Vui lòng nhập tên',
  }),
  email: Joi.string().email().required().messages({
    'string.email': 'Email không hợp lệ',
    'any.required': 'Vui lòng nhập email',
  }),
});

const passwordSchema = Joi.object({
  currentPassword: Joi.string().required().messages({ 'any.required': 'Nhập mật khẩu hiện tại' }),
  newPassword: Joi.string().min(6).required().messages({
    'string.min': 'Mật khẩu mới phải có ít nhất 6 ký tự',
    'any.required': 'Nhập mật khẩu mới',
  }),
  confirmPassword: Joi.any().valid(Joi.ref('newPassword')).required().messages({
    'any.only': 'Mật khẩu xác nhận không khớp',
  }),
});

const showProfile = (req, res) => {
  res.render('profile/index', {
    title: 'Tài khoản của tôi',
    success: req.query.success || null,
    error: null,
  });
};

const updateProfile = async (req, res) => {
  const { error, value } = profileSchema.validate(req.body, { abortEarly: true });
  if (error) {
    return res.render('profile/index', {
      title: 'Tài khoản của tôi',
      error: error.details[0].message,
      success: null,
    });
  }

  try {
    // Check email taken by another user
    const existing = await User.findOne({ email: value.email, _id: { $ne: req.user._id } });
    if (existing) {
      return res.render('profile/index', {
        title: 'Tài khoản của tôi',
        error: 'Email đã được sử dụng bởi tài khoản khác',
        success: null,
      });
    }

    const data = { name: value.name, email: value.email };

    // Handle avatar upload
    if (req.file) {
      if (req.user.avatar) {
        const oldPath = path.join(__dirname, '../public', req.user.avatar);
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      }
      data.avatar = `/images/uploads/${req.file.filename}`;
    }

    const updated = await User.findByIdAndUpdate(req.user._id, data, { new: true });
    res.locals.user = updated;

    res.redirect('/profile?success=1');
  } catch (err) {
    res.render('profile/index', { title: 'Tài khoản của tôi', error: err.message, success: null });
  }
};

const changePassword = async (req, res) => {
  const { error, value } = passwordSchema.validate(req.body, { abortEarly: true });
  if (error) {
    return res.render('profile/index', {
      title: 'Tài khoản của tôi',
      error: error.details[0].message,
      success: null,
      activeTab: 'password',
    });
  }

  try {
    const user = await User.findById(req.user._id);
    const isMatch = await user.comparePassword(value.currentPassword);
    if (!isMatch) {
      return res.render('profile/index', {
        title: 'Tài khoản của tôi',
        error: 'Mật khẩu hiện tại không đúng',
        success: null,
        activeTab: 'password',
      });
    }

    user.password = value.newPassword;
    await user.save();

    res.redirect('/profile?success=2');
  } catch (err) {
    res.render('profile/index', { title: 'Tài khoản của tôi', error: err.message, success: null });
  }
};

module.exports = { showProfile, updateProfile, changePassword };
