const db = require('../config/database');

/**
 * Get all tracked cities.
 */
const getAllCities = async (_req, res, next) => {
  try {
    const { rows } = await db.query('SELECT * FROM cities ORDER BY name');
    res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
};

/**
 * Get a single city by ID.
 */
const getCityById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { rows } = await db.query('SELECT * FROM cities WHERE id = $1', [id]);

    if (rows.length === 0) {
      return res.status(404).json({ error: { message: 'City not found' } });
    }

    res.json({ success: true, data: rows[0] });
  } catch (err) {
    next(err);
  }
};

/**
 * Add a new city to track.
 * Body: { name, country, latitude, longitude }
 */
const addCity = async (req, res, next) => {
  try {
    const { name, country, latitude, longitude } = req.body;

    // Validation
    if (!name || !country || latitude === undefined || longitude === undefined) {
      return res.status(400).json({
        error: { message: 'Missing required fields: name, country, latitude, longitude' },
      });
    }

    // Check for duplicates
    const existing = await db.query(
      'SELECT id FROM cities WHERE name = $1 AND country = $2',
      [name, country],
    );

    if (existing.rows.length > 0) {
      return res.status(409).json({
        error: { message: `City ${name} (${country}) already exists` },
      });
    }

    const { rows } = await db.query(
      'INSERT INTO cities (name, country, latitude, longitude) VALUES ($1, $2, $3, $4) RETURNING *',
      [name, country, latitude, longitude],
    );

    res.status(201).json({ success: true, data: rows[0] });
  } catch (err) {
    next(err);
  }
};

/**
 * Delete a city and all its weather records (CASCADE).
 */
const deleteCity = async (req, res, next) => {
  try {
    const { id } = req.params;

    const { rows } = await db.query('DELETE FROM cities WHERE id = $1 RETURNING *', [id]);

    if (rows.length === 0) {
      return res.status(404).json({ error: { message: 'City not found' } });
    }

    res.json({ success: true, message: `City ${rows[0].name} deleted`, data: rows[0] });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAllCities,
  getCityById,
  addCity,
  deleteCity,
};
