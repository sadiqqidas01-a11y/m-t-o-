require('dotenv').config();
const app = require('./app');
const { startCronJobs } = require('./services/cronService');

const PORT = process.env.PORT || 3000;

const server = app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`🌤️  Météo Dashboard API running on port ${PORT}`);
  // eslint-disable-next-line no-console
  console.log(`📊 Dashboard: http://localhost:${PORT}`);

  // Start cron jobs for weather data collection
  if (process.env.NODE_ENV !== 'test') {
    startCronJobs();
  }
});

// Graceful shutdown
const gracefulShutdown = (signal) => {
  // eslint-disable-next-line no-console
  console.log(`\n${signal} received. Shutting down gracefully...`);
  server.close(() => {
    // eslint-disable-next-line no-console
    console.log('Server closed.');
    process.exit(0);
  });
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

module.exports = server;
