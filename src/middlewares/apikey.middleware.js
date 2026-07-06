import User from '../models/User.js';

// Verifies the CLI's API key (sent as header 'x-api-key') and attaches req.user
// so downstream code (like ownership.middleware.js) works identically whether
// the caller authenticated via JWT (dashboard) or API key (CLI).
async function apiKeyMiddleware(req, res, next) {
  try {
    const apiKey = req.headers['x-api-key'];
    if (!apiKey) {
      return res.status(401).json({ error: 'unauthorized', message: 'Missing API key' });
    }

    const user = await User.findOne({ apiKey });
    if (!user) {
      return res.status(401).json({ error: 'unauthorized', message: 'Invalid API key' });
    }

    req.user = { id: user._id.toString(), email: user.email };
    next();
  } catch (err) {
    res.status(500).json({ error: 'server_error', message: err.message });
  }
}

export default apiKeyMiddleware;