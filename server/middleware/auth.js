import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'dyslexia-learn-secret-key-2024';

export function verifyToken(req, res, next) {
  try {
    const authHeader = req.headers['authorization'];
    if (!authHeader) return res.status(401).json({ error: 'Access denied. No token provided.' });

    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer')
      return res.status(401).json({ error: 'Invalid token format. Use: Bearer <token>' });

    const decoded = jwt.verify(parts[1], JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError')  return res.status(403).json({ error: 'Token expired. Please log in again.' });
    if (err.name === 'JsonWebTokenError') return res.status(403).json({ error: 'Invalid token. Please log in again.' });
    return res.status(403).json({ error: 'Token verification failed.' });
  }
}

export { JWT_SECRET };
