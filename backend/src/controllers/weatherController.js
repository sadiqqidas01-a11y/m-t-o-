const db = require('../config/database');
const { fetchCurrentWeather, fetchForecast, parseWeatherData } = require('../services/weatherService');

/**
 * Get current weather for all tracked cities.
 * Fetches live data from OpenWeatherMap for each city.
 */
const getCurrentWeather = async (req, res, next) => {
  try {
    const { rows: cities } = await db.query('SELECT * FROM cities ORDER BY name');
    const weatherData = [];

    for (const city of cities) {
      try {
        const rawData = await fetchCurrentWeather(city.latitude, city.longitude);
        const parsed = parseWeatherData(rawData);
        weatherData.push({
          city: {
            id: city.id,
            name: city.name,
            country: city.country,
            latitude: city.latitude,
            longitude: city.longitude,
          },
          weather: parsed,
          fetched_at: new Date().toISOString(),
        });
      } catch (err) {
        weatherData.push({
          city: {
            id: city.id,
            name: city.name,
            country: city.country,
          },
          weather: null,
          error: err.message,
        });
      }
    }

    res.json({ success: true, data: weatherData });
  } catch (err) {
    next(err);
  }
};

/**
 * Get current weather for a single city by ID.
 */
const getCityCurrentWeather = async (req, res, next) => {
  try {
    const { cityId } = req.params;
    const { rows } = await db.query('SELECT * FROM cities WHERE id = $1', [cityId]);

    if (rows.length === 0) {
      return res.status(404).json({ error: { message: 'City not found' } });
    }

    const city = rows[0];
    const rawData = await fetchCurrentWeather(city.latitude, city.longitude);
    const parsed = parseWeatherData(rawData);

    res.json({
      success: true,
      data: {
        city: {
          id: city.id,
          name: city.name,
          country: city.country,
          latitude: city.latitude,
          longitude: city.longitude,
        },
        weather: parsed,
        fetched_at: new Date().toISOString(),
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Get weather history for a city (last 7 days).
 * Returns data from the database, collected by the cron job.
 */
const getWeatherHistory = async (req, res, next) => {
  try {
    const { cityId } = req.params;
    const days = parseInt(req.query.days) || 7;

    // Verify city exists
    const cityResult = await db.query('SELECT * FROM cities WHERE id = $1', [cityId]);
    if (cityResult.rows.length === 0) {
      return res.status(404).json({ error: { message: 'City not found' } });
    }

    const city = cityResult.rows[0];

    // Get historical records
    const { rows: records } = await db.query(
      `SELECT temperature, feels_like, humidity, pressure, wind_speed,
              weather_main, weather_description, weather_icon, recorded_at
       FROM weather_records
       WHERE city_id = $1 AND recorded_at >= NOW() - INTERVAL '1 day' * $2
       ORDER BY recorded_at ASC`,
      [cityId, days],
    );

    // Compute daily aggregates for charts
    const dailyAggregates = await db.query(
      `SELECT 
          DATE(recorded_at) as date,
          ROUND(AVG(temperature)::numeric, 1) as avg_temp,
          ROUND(MIN(temperature)::numeric, 1) as min_temp,
          ROUND(MAX(temperature)::numeric, 1) as max_temp,
          ROUND(AVG(humidity)::numeric, 0) as avg_humidity,
          ROUND(AVG(wind_speed)::numeric, 1) as avg_wind,
          ROUND(AVG(pressure)::numeric, 0) as avg_pressure
       FROM weather_records
       WHERE city_id = $1 AND recorded_at >= NOW() - INTERVAL '1 day' * $2
       GROUP BY DATE(recorded_at)
       ORDER BY date ASC`,
      [cityId, days],
    );

    res.json({
      success: true,
      data: {
        city: {
          id: city.id,
          name: city.name,
          country: city.country,
        },
        records,
        daily: dailyAggregates.rows,
        total_records: records.length,
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Get 5-day forecast for a city from OpenWeatherMap.
 */
const getForecast = async (req, res, next) => {
  try {
    const { cityId } = req.params;
    const { rows } = await db.query('SELECT * FROM cities WHERE id = $1', [cityId]);

    if (rows.length === 0) {
      return res.status(404).json({ error: { message: 'City not found' } });
    }

    const city = rows[0];
    const forecastData = await fetchForecast(city.latitude, city.longitude);

    // Group forecast by day
    const dailyForecast = {};
    forecastData.list.forEach((item) => {
      const date = item.dt_txt.split(' ')[0];
      if (!dailyForecast[date]) {
        dailyForecast[date] = [];
      }
      dailyForecast[date].push({
        time: item.dt_txt,
        temperature: item.main.temp,
        feels_like: item.main.feels_like,
        temp_min: item.main.temp_min,
        temp_max: item.main.temp_max,
        humidity: item.main.humidity,
        weather_main: item.weather[0].main,
        weather_description: item.weather[0].description,
        weather_icon: item.weather[0].icon,
        wind_speed: item.wind.speed,
      });
    });

    res.json({
      success: true,
      data: {
        city: {
          id: city.id,
          name: city.name,
          country: city.country,
        },
        forecast: dailyForecast,
      },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getCurrentWeather,
  getCityCurrentWeather,
  getWeatherHistory,
  getForecast,
};
