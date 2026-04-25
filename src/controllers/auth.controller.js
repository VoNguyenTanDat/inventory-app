const authService = require('../services/auth.service');
const Joi = require('joi');

const registerSchema = Joi.object({
  name: Joi.string().min(2).max(50).required().messages({
    'string.min': 'Tên phải có ít nhất 2 ký tự',
    'string.max': 'Tên không quá 50 ký tự',
    'any.required': 'Vui lòng nhập tên',
  }),
  email: Joi.string().email().required().messages({
    'string.email': 'Email không hợp lệ',
    'any.required': 'Vui lòng nhập email',
  }),
  password: Joi.string().min(6).required().messages({
    'string.min': 'Mật khẩu phải có ít nhất 6 ký tự',
    'any.required': 'Vui lòng nhập mật khẩu',
  }),
  confirmPassword: Joi.any().valid(Joi.ref('password')).required().messages({
    'any.only': 'Mật khẩu xác nhận không khớp',
  }),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required().messages({
    'string.email': 'Email không hợp lệ',
    'any.required': 'Vui lòng nhập email',
  }),
  password: Joi.string().required().messages({
    'any.required': 'Vui lòng nhập mật khẩu',
  }),
});

const showLogin = (req, res) => {
  res.render('auth/login', { title: 'Đăng nhập', error: null });
};

const showRegister = (req, res) => {
  res.render('auth/register', { title: 'Đăng ký', error: null });
};

const login = async (req, res) => {
  const { error } = loginSchema.validate(req.body, { abortEarly: true });
  if (error) return res.render('auth/login', { title: 'Đăng nhập', error: error.details[0].message });

  try {
    const { user, token } = await authService.login(req.body);
    res.cookie('token', token, {
      httpOnly: true,
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      secure: process.env.NODE_ENV === 'production',
    });
    res.redirect('/dashboard');
  } catch (err) {
    res.render('auth/login', { title: 'Đăng nhập', error: err.message });
  }
};

const register = async (req, res) => {
  const { error } = registerSchema.validate(req.body, { abortEarly: true });
  if (error) return res.render('auth/register', { title: 'Đăng ký', error: error.details[0].message });

  try {
    const { user, token } = await authService.register(req.body);
    res.cookie('token', token, {
      httpOnly: true,
      maxAge: 7 * 24 * 60 * 60 * 1000,
      secure: process.env.NODE_ENV === 'production',
    });
    res.redirect('/dashboard');
  } catch (err) {
    res.render('auth/register', { title: 'Đăng ký', error: err.message });
  }
};

const logout = (req, res) => {
  res.clearCookie('token');
  res.redirect('/auth/login');
};

module.exports = { showLogin, showRegister, login, register, logout };
