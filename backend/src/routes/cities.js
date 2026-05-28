const express = require('express');
const router = express.Router();
const {
  getAllCities,
  getCityById,
  addCity,
  deleteCity,
} = require('../controllers/cityController');

// GET /api/cities — List all tracked cities
router.get('/', getAllCities);

// GET /api/cities/:id — Get a specific city
router.get('/:id', getCityById);

// POST /api/cities — Add a new city
router.post('/', addCity);

// DELETE /api/cities/:id — Remove a city
router.delete('/:id', deleteCity);

module.exports = router;
