# For You — a private romantic website

A small, self-hosted Node/Express site with:

- a password gate (the password is a date you configure)
- a romantic home page with animated hearts and a photo gallery
- a closing question with a ❤️ Yes / 💔 No choice
- clicking **Yes** sends a message to your own Telegram chat via the Bot API

```
romantic-website/
├── server.js              # Express app entry point
├── config/env.js          # loads & validates .env
├── middleware/
│   ├── auth.js            # password check + session guard
│   └── rateLimiter.js     # brute-force / spam limits
├── routes/
│   ├── auth.js            # GET /, POST /api/login, GET /home
│   └── telegram.js        # POST /api/telegram/notify
├── services/telegramService.js
├── views/
│   ├── gate.html           # password screen
│   └── home.html           # protected home page
└── public/                # css, js, images (publicly served)
```

## 1. Setup

Requires **Node.js 18+** (uses the built-in `fetch`).

```bash
cd romantic-website
npm install
cp .env.example .env
```

Now open `.env` and fill in your own values:

```env
SESSION_SECRET=<a long random string>
MEETING_DATE=2020-05-14
TELEGRAM_BOT_TOKEN=<your bot token>
TELEGRAM_CHAT_ID=<your chat id>
```

Generate a session secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Then run it:

```bash
npm start          # production
npm run dev        # auto-restart on changes (nodemon)
```

Visit **http://localhost:3000**.

> A `.env` with the Telegram credentials you shared earlier in this
> conversation has already been prepared for you in the project. Since
> that token was pasted into a chat, it's worth treating it as
> semi-exposed: if you ever plan to share this conversation, export it,
> or push this repo anywhere, regenerate the bot token first via
> **@BotFather → /revoke** and drop the new one into `.env`. `.env` is
> already in `.gitignore`, so it won't get committed by accident.

## 2. Getting a Telegram bot token & chat ID

1. Message **@BotFather** on Telegram, send `/newbot`, follow the prompts. You'll get a token like `123456:ABC-DEF...`.
2. Send your new bot any message, then visit:
   `https://api.telegram.org/bot<YOUR_TOKEN>/getUpdates`
   and read `message.chat.id` from the JSON — that's your `TELEGRAM_CHAT_ID`.

## 3. Customizing content

- **Password / meeting date** — `MEETING_DATE` in `.env`. Any string works: `2020-05-14`, `14 fevral`, etc. Comparison is case-insensitive and trims whitespace.
- **Love message & headline** — edit the text directly in `views/home.html` (marked with `✏️ EDIT` comments).
- **Photos** — drop image files into `public/images/gallery/` and list them in the `photos` array at the top of `public/js/home.js`. Missing files fall back to a placeholder card automatically, so the page looks finished even before you add real photos.
- **Colors/fonts** — all design tokens live in `public/css/variables.css`.

## 4. How it works

- `GET /` serves the gate page. `POST /api/login` compares the submitted text to `MEETING_DATE` using `crypto.timingSafeEqual` (constant-time comparison) and, if correct, sets `req.session.authenticated = true`.
- `GET /home` is guarded by `requireAuth` middleware — it checks the session, not just the URL, so `/home` can't be reached by guessing the address.
- `POST /api/telegram/notify` is also guarded by `requireAuth`, and calls the Telegram Bot API `sendMessage` endpoint server-side, so the bot token never reaches the browser.

## 5. Security notes (this project doubles as a small case study)

A date is low-entropy — a few thousand guesses covers most plausible values — so the real defense here isn't the password, it's:

- **Rate limiting** (`express-rate-limit`) on both `/api/login` (10 tries / 15 min) and `/api/telegram/notify` (5 / 10 min) per IP.
- **Server-side session gating** — the home page and the notify endpoint both check `req.session.authenticated` on the server, not a client-side redirect that a curious visitor could skip by hitting `/home` directly.
- **httpOnly, sameSite cookies** — the session cookie isn't readable from JS and isn't sent on cross-site requests.
- **Constant-time comparison** for the password check, to avoid leaking how many leading characters were correct via response timing.
- **`helmet`** for baseline security headers (CSP, no-sniff, etc.).
- Secrets live only in `.env`, which is git-ignored; `.env.example` ships with placeholders instead.

Things intentionally out of scope for a project this size, but worth knowing about if you keep exploring: CSRF tokens (this app has no state-changing GET requests and uses `sameSite: lax`, which mitigates most CSRF, but a token would be the fuller fix), a persistent store for rate-limit/session data across restarts (currently in-memory), and HTTPS termination (set `NODE_ENV=production` behind a reverse proxy like Caddy/nginx so the `secure` cookie flag applies).

## 6. Deploying

Any Node host works (Render, Railway, Fly.io, a small VPS). Remember to:

- set `NODE_ENV=production` and put the app behind HTTPS (needed for the `secure` cookie flag to actually protect the session).
- set your real env vars in the host's dashboard rather than uploading `.env`.
