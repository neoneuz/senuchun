require('dotenv').config();

const required = [
  'SESSION_SECRET',
  'MEETING_DATE',
  'TELEGRAM_BOT_TOKEN',
  'TELEGRAM_CHAT_ID',
];

const missing = required.filter((key) => !process.env[key]);

if (missing.length) {
  console.error(
    `\n✖ Missing required environment variable(s): ${missing.join(', ')}\n` +
    `  Copy .env.example to .env and fill in the values before starting the server.\n`
  );
  process.exit(1);
}

module.exports = {
  port: process.env.PORT || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  sessionSecret: process.env.SESSION_SECRET,
  meetingDate: process.env.MEETING_DATE,
  telegram: {
    botToken: process.env.TELEGRAM_BOT_TOKEN,
    chatId: process.env.TELEGRAM_CHAT_ID,
  },
};
