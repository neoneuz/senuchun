const express = require('express');
const path = require('path');
const { isPasswordCorrect, requireAuth } = require('../middleware/auth');
const { loginLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

// Gate screen
router.get('/', (req, res) => {
  if (req.session && req.session.authenticated) {
    return res.redirect('/home');
  }
  res.sendFile(path.join(__dirname, '..', 'views', 'gate.html'));
});

// Password check
router.post('/api/login', loginLimiter, (req, res) => {
  const { password } = req.body || {};

  if (isPasswordCorrect(password)) {
    req.session.authenticated = true;
    return res.json({ success: true, redirect: '/home' });
  }

  return res.status(401).json({ success: false, message: "Noto'g'ri sana. Qaytadan urinib ko'ring 💭" });
});

// Protected home page
router.get('/home', requireAuth, (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'views', 'home.html'));
});

// Optional: clear the session
router.post('/api/logout', (req, res) => {
  req.session.destroy(() => {
    res.json({ success: true });
  });
});

module.exports = router;
