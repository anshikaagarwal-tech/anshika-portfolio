const rateLimit = require('express-rate-limit');

const windowMin = Number(process.env.CONTACT_RATE_LIMIT_WINDOW_MIN) || 15;
const max = Number(process.env.CONTACT_RATE_LIMIT_MAX) || 5;

const contactLimiter = rateLimit({
  windowMs: windowMin * 60 * 1000,
  max,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: `Too many messages sent. Please try again in ${windowMin} minutes.`,
  },
});

// A looser limiter for the whole API, to blunt generic abuse/scraping.
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
});

module.exports = { contactLimiter, globalLimiter };
