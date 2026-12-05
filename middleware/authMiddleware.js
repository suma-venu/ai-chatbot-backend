const jwt = require('jsonwebtoken');
const protect = (req, res, next) => {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) return res.status(401).json({ message: 'Authentication required' });
    const decoded = jwt.verify(header.slice(7), process.env.JWT_SECRET);
    req.userId = decoded.id;
    req.userEmail = decoded.email || '';
    next();
  } catch { return res.status(401).json({ message: 'Invalid or expired token' }); }
};
module.exports = protect;
