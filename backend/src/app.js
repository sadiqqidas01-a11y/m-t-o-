const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
const weatherRoutes = require('./routes/weather');
const cityRoutes = require('./routes/cities');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// ── Middleware ───────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// ── Static files (frontend) ────────────────────────────
app.use(express.static(path.join(__dirname, '../../frontend')));

// ── Health check ────────────────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// ── API Routes ──────────────────────────────────────────
app.use('/api/weather', weatherRoutes);
app.use('/api/cities', cityRoutes);

// ── Serve frontend for all other routes (SPA fallback) ──
app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, '../../frontend/index.html'));
});

// ── Error handler ───────────────────────────────────────
app.use(errorHandler);

module.exports = app;
