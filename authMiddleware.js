const jwt = require('jsonwebtoken');

function authMiddleware(req, res, next) {
  // the token usually comes in the request header like: Authorization: Bearer eyJhbGciOi...
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'No token provided, access denied' });
  }

  const token = authHeader.split(' ')[1]; // grabs just the token part, after "Bearer "

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // attach the user's info (id, email) to the request
    next(); // token is valid — let the request continue to the actual route
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

module.exports = authMiddleware;