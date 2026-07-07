const rateLimit = require('express-rate-limit');

// The gate "password" is a date — low entropy, guessable in a few
// thousand tries. Rate limiting is the real defense here, not the
// password strength, so keep this tight.
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: "Juda ko'p urinish. Birozdan so'ng qayta urinib ko'ring." },
});

const telegramLimiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 minutes
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests. Please slow down.' },
});

module.exports = { loginLimiter, telegramLimiter };
