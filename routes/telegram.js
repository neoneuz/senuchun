const express = require('express');
const { requireAuth } = require('../middleware/auth');
const { telegramLimiter } = require('../middleware/rateLimiter');
const { sendTelegramMessage } = require('../services/telegramService');

const router = express.Router();

router.post('/api/telegram/notify', requireAuth, telegramLimiter, async (req, res) => {
  try {
    await sendTelegramMessage('💌 She said YES — you got back together! 💖');
    res.json({ success: true, message: 'Message sent.' });
  } catch (err) {
    console.error('Telegram send failed:', err.message);
    res.status(502).json({ success: false, message: 'Could not reach Telegram. Please try again.' });
  }
});

module.exports = router;
