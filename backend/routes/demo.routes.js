const express = require('express');
const rateLimit = require('express-rate-limit');
const demoController = require('../controllers/demo.controller');

const router = express.Router();

const demoLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: 'Too many demo sessions from this network, try again later.' },
});

router.post('/session', demoLimiter, demoController.createSession);

module.exports = router;
