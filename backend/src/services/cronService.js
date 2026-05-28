const cron = require('node-cron');
const db = require('../config/database');
const { fetchCurrentWeather, parseWeatherData } = require('./weatherService');

/**
 * Fetch weather data for all cities and store in database.
 * Called by the cron job every 30 minutes to build the 7-day history.
 */
const collectWeatherData = async () => {
  try {
    const { rows: cities } = await db.query('SELECT * FROM cities');

    // eslint-disable-next-line no-console
    console.log(`📡 Collecting weather data for ${cities.length} cities...`);

    for (const city of cities) {
      try {
        const rawData = await fetchCurrentWeather(city.latitude, city.longitude);
        const data = parseWeatherData(rawData);

        await db.query(
          `INSERT INTO weather_records 
            (city_id, temperature, feels_like, temp_min, temp_max, humidity, pressure, 
             wind_speed, wind_deg, clouds, visibility, weather_main, weather_description, weather_icon)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)`,
          [
            city.id, data.temperature, data.feels_like, data.temp_min, data.temp_max,
            data.humidity, data.pressure, data.wind_speed, data.wind_deg,
            data.clouds, data.visibility, data.weather_main, data.weather_description,
            data.weather_icon,
          ],
        );

        // eslint-disable-next-line no-console
        console.log(`  ✅ ${city.name}: ${data.temperature}°C, ${data.weather_description}`);
      } catch (err) {
        // eslint-disable-next-line no-console
        console.error(`  ❌ Error fetching weather for ${city.name}:`, err.message);
      }
    }

    // Clean up records older than 8 days to keep DB manageable
    await db.query(
      'DELETE FROM weather_records WHERE recorded_at < NOW() - INTERVAL \'8 days\'',
    );

    // eslint-disable-next-line no-console
    console.log('📡 Weather data collection complete.');
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('❌ Cron job error:', err.message);
  }
};

/**
 * Start all scheduled cron jobs.
 */
const startCronJobs = () => {
  // Collect weather data every 30 minutes
  cron.schedule('*/30 * * * *', () => {
    // eslint-disable-next-line no-console
    console.log('\n⏰ Cron: Starting weather data collection...');
    collectWeatherData();
  });

  // eslint-disable-next-line no-console
  console.log('⏰ Cron jobs started (weather collection every 30 min)');

  // Collect data immediately on startup
  collectWeatherData();
};

module.exports = { startCronJobs, collectWeatherData };
