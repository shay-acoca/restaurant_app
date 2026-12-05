/**
 * Public demo accounts.
 *
 * These accounts are shared by every visitor of the live demo, so they are
 * flagged `isDemo`: they cannot change e-mail/password, request a reset or be
 * deleted. There is deliberately no demo administrator.
 * Passwords are random per seed run and never needed: visitors get a session
 * through POST /api/demo/session.
 */
const DEMO_ACCOUNTS = {
  user: {
    name: 'Demo Explorer',
    email: 'explorer@demo.flavors-of-israel.app',
    isBusiness: false,
  },
  business: {
    name: 'Demo Restaurant Owner',
    email: 'owner@demo.flavors-of-israel.app',
    isBusiness: true,
  },
};

const DEMO_TOKEN_TTL = '2h';

module.exports = { DEMO_ACCOUNTS, DEMO_TOKEN_TTL };
