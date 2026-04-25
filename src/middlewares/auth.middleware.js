const { verifyToken } = require('../helpers/jwt.helper');
const User = require('../models/User');

const requireAuth = async (req, res, next) => {
  try {
    const token = req.cookies.token;
    if (!token) return res.redirect('/auth/login');

    const decoded = verifyToken(token);
    const user = await User.findById(decoded.id);
    if (!user) return res.redirect('/auth/login');

    res.locals.user = user;
    req.user = user;
    next();
  } catch (err) {
    res.clearCookie('token');
    res.redirect('/auth/login');
  }
};

const requireGuest = (req, res, next) => {
  const token = req.cookies.token;
  if (token) return res.redirect('/dashboard');
  next();
};

module.exports = { requireAuth, requireGuest };
