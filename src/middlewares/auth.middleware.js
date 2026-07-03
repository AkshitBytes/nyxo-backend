import jwt from 'jsonwebtoken';
import User from '../models/User.js';

async function authMiddleware(req, res, next) {
  try {
    const authHeader = req.headers.authorization; // expects "Bearer <token>"

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'unauthorized', message: 'No token provided' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ error: 'unauthorized', message: 'User no longer exists' });
    }

    req.user = { id: user._id.toString(), email: user.email }; // attach for controllers to use
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'token_expired' });
    }
    return res.status(401).json({ error: 'invalid_token' });
  }
}

export default authMiddleware;
