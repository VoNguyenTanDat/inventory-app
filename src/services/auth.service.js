const User = require('../models/User');
const { generateToken } = require('../helpers/jwt.helper');

const register = async ({ name, email, password }) => {
  const existing = await User.findOne({ email });
  if (existing) throw new Error('Email đã được sử dụng');

  // Luôn tạo với role='member' — không cho phép client tự đặt role
  const user = await User.create({ name, email, password, role: 'member' });
  const token = generateToken({ id: user._id, role: user.role });
  return { user, token };
};

const login = async ({ email, password }) => {
  const user = await User.findOne({ email });
  if (!user) throw new Error('Email hoặc mật khẩu không đúng');

  const isMatch = await user.comparePassword(password);
  if (!isMatch) throw new Error('Email hoặc mật khẩu không đúng');

  const token = generateToken({ id: user._id, role: user.role });
  return { user, token };
};

module.exports = { register, login };
