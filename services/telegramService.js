const config = require('../config/env');

/**
 * Sends a text message to the configured Telegram chat via the Bot API.
 * Uses the built-in fetch available in Node 18+.
 */
async function sendTelegramMessage(text) {
  const url = `https://api.telegram.org/bot${config.telegram.botToken}/sendMessage`;

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: config.telegram.chatId,
      text,
      parse_mode: 'HTML',
    }),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok || !data.ok) {
    const reason = data.description || `HTTP ${response.status}`;
    throw new Error(`Telegram API error: ${reason}`);
  }

  return data;
}

module.exports = { sendTelegramMessage };
