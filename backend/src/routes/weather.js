const express = require('express');
const router = express.Router();
const {
  getCurrentWeather,
  getCityCurrentWeather,
  getWeatherHistory,
  getForecast,
} = require('../controllers/weatherController');

// GET /api/weather/current — Current weather for all cities
router.get('/current', getCurrentWeather);

// GET /api/weather/current/:cityId — Current weather for a specific city
router.get('/current/:cityId', getCityCurrentWeather);

// GET /api/weather/history/:cityId — Weather history (7 days) for a city
router.get('/history/:cityId', getWeatherHistory);

// GET /api/weather/forecast/:cityId — 5-day forecast for a city
router.get('/forecast/:cityId', getForecast);

module.exports = router;
