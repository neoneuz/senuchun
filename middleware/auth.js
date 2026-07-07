const crypto = require('crypto');
const config = require('../config/env');

/**
 * Compares the submitted password to the configured meeting date
 * using a constant-time comparison so response timing can't leak
 * how many characters were correct (a classic timing-attack vector).
 */
function isPasswordCorrect(submitted) {
  if (typeof submitted !== 'string') return false;

  const expected = Buffer.from(config.meetingDate.trim().toLowerCase());
  const given = Buffer.from(submitted.trim().toLowerCase());

  // Buffers must be equal length for timingSafeEqual, so pad the
  // shorter one — this still lets us reject wrong-length input
  // without an early return that would leak length via timing.
  const maxLen = Math.max(expected.length, given.length);
  const a = Buffer.concat([expected], maxLen);
  const b = Buffer.concat([given], maxLen);

  const sameLength = expected.length === given.length;
  const bytesMatch = crypto.timingSafeEqual(a, b);

  return sameLength && bytesMatch;
}

/**
 * Guards routes/pages that should only be reachable after the
 * gate password has been entered correctly.
 */
function requireAuth(req, res, next) {
  if (req.session && req.session.authenticated) {
    return next();
  }

  if (req.accepts('html')) {
    return res.redirect('/');
  }
  return res.status(401).json({ success: false, message: 'Not authenticated.' });
}

module.exports = { isPasswordCorrect, requireAuth };
