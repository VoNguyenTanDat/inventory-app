const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).render('403', {
        title: 'Không có quyền truy cập',
        user: req.user,
      });
    }
    next();
  };
};

module.exports = { requireRole };
