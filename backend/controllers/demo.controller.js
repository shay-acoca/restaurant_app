const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { DEMO_ACCOUNTS, DEMO_TOKEN_TTL } = require('../config/demo');

/**
 * POST /api/demo/session  { role: 'user' | 'business' }
 *
 * Issues a short-lived token for a shared demo account so a reviewer can try
 * the authenticated features without creating an account.
 * Disabled unless DEMO_MODE=true.
 */
exports.createSession = async (req, res) => {
  try {
    if (process.env.DEMO_MODE !== 'true') {
      return res.status(404).json({ message: 'Demo mode is disabled on this server' });
    }

    const role = req.body?.role === 'business' ? 'business' : 'user';
    const account = DEMO_ACCOUNTS[role];
    const user = await User.findOne({ email: account.email, isDemo: true });

    if (!user) {
      return res.status(503).json({
        message: 'Demo accounts are not seeded yet. Run `npm run seed:demo` on the server.',
      });
    }

    const token = jwt.sign(
      { _id: user._id, isAdmin: false, isBusiness: user.isBusiness, demo: true },
      process.env.JWT_SECRET,
      { expiresIn: DEMO_TOKEN_TTL }
    );

    res.json({
      message: 'Demo session started',
      token,
      expiresIn: DEMO_TOKEN_TTL,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        isBusiness: user.isBusiness,
        isAdmin: false,
        isDemo: true,
        avatar: user.avatar,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Could not start demo session' });
  }
};
