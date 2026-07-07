const express = require('express');
const session = require('express-session');
const helmet = require('helmet');
const path = require('path');

const config = require('./config/env');
const authRoutes = require('./routes/auth');
const telegramRoutes = require('./routes/telegram');

const app = express();

// Render / Railway kabi reverse proxy xizmatlari uchun
app.set('trust proxy', 1);

// Security headers
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: [
          "'self'",
          "'unsafe-inline'",
          'https://fonts.googleapis.com',
        ],
        fontSrc: ["'self'", 'https://fonts.gstatic.com'],
        scriptSrc: ["'self'"],
        imgSrc: ["'self'", 'data:'],
      },
    },
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
  session({
    name: 'sid',
    secret: config.sessionSecret,
    resave: false,
    saveUninitialized: false,
    proxy: true,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',

      // HTTPS bo'lsa secure=true, aks holda false
      secure: process.env.NODE_ENV === 'production',

      maxAge: 1000 * 60 * 60 * 4,
    },
  })
);

// Static files
app.use(express.static(path.join(__dirname, 'public')));

// Routes
app.use(authRoutes);
app.use(telegramRoutes);

// 404
app.use((req, res) => {
  res.status(404).send('Sahifa topilmadi.');
});

// Server
app.listen(config.port, () => {
  console.log(`Server ${config.port} portda ishga tushdi`);
});