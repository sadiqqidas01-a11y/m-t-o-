// Integration tests require a running database
// These are designed to run in CI with a PostgreSQL service container

// Mock database for integration tests to avoid requiring actual DB connection
jest.mock('../../src/config/database', () => ({
  query: jest.fn(),
  pool: { end: jest.fn() },
}));

// Mock weatherService to avoid actual API calls
jest.mock('../../src/services/weatherService', () => ({
  fetchCurrentWeather: jest.fn(),
  fetchForecast: jest.fn(),
  parseWeatherData: jest.fn(),
}));

// Mock cronService to prevent cron jobs from starting
jest.mock('../../src/services/cronService', () => ({
  startCronJobs: jest.fn(),
  collectWeatherData: jest.fn(),
}));

const request = require('supertest');
const app = require('../../src/app');
const db = require('../../src/config/database');
const weatherService = require('../../src/services/weatherService');

describe('API Integration Tests', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  // ── Health Check ───────────────────────────
  describe('GET /api/health', () => {
    it('should return health status', async () => {
      const res = await request(app).get('/api/health');

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('status', 'ok');
      expect(res.body).toHaveProperty('timestamp');
      expect(res.body).toHaveProperty('uptime');
    });
  });

  // ── Cities API ─────────────────────────────
  describe('GET /api/cities', () => {
    it('should return list of cities', async () => {
      const mockCities = [
        { id: 1, name: 'Paris', country: 'FR', latitude: 48.8566, longitude: 2.3522 },
      ];
      db.query.mockResolvedValue({ rows: mockCities });

      const res = await request(app).get('/api/cities');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].name).toBe('Paris');
    });
  });

  describe('POST /api/cities', () => {
    it('should add a new city', async () => {
      const newCity = { name: 'Berlin', country: 'DE', latitude: 52.52, longitude: 13.405 };

      db.query
        .mockResolvedValueOnce({ rows: [] }) // No duplicate
        .mockResolvedValueOnce({ rows: [{ id: 6, ...newCity }] }); // Insert result

      const res = await request(app)
        .post('/api/cities')
        .send(newCity);

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.name).toBe('Berlin');
    });

    it('should reject invalid request body', async () => {
      const res = await request(app)
        .post('/api/cities')
        .send({ name: 'Berlin' }); // Missing fields

      expect(res.status).toBe(400);
    });

    it('should reject duplicate city', async () => {
      const city = { name: 'Paris', country: 'FR', latitude: 48.85, longitude: 2.35 };
      db.query.mockResolvedValue({ rows: [{ id: 1 }] });

      const res = await request(app)
        .post('/api/cities')
        .send(city);

      expect(res.status).toBe(409);
    });
  });

  describe('DELETE /api/cities/:id', () => {
    it('should delete an existing city', async () => {
      db.query.mockResolvedValue({
        rows: [{ id: 1, name: 'Paris', country: 'FR' }],
      });

      const res = await request(app).delete('/api/cities/1');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });

    it('should return 404 for non-existent city', async () => {
      db.query.mockResolvedValue({ rows: [] });

      const res = await request(app).delete('/api/cities/999');

      expect(res.status).toBe(404);
    });
  });

  // ── Weather API ────────────────────────────
  describe('GET /api/weather/current', () => {
    it('should return current weather for all cities', async () => {
      const mockCities = [
        { id: 1, name: 'Paris', country: 'FR', latitude: 48.8566, longitude: 2.3522 },
      ];

      const mockWeatherRaw = {
        main: { temp: 20, feels_like: 19, temp_min: 18, temp_max: 22, humidity: 60, pressure: 1015 },
        wind: { speed: 3.0, deg: 90 },
        clouds: { all: 25 },
        visibility: 10000,
        weather: [{ main: 'Clouds', description: 'quelques nuages', icon: '02d' }],
      };

      db.query.mockResolvedValue({ rows: mockCities });
      weatherService.fetchCurrentWeather.mockResolvedValue(mockWeatherRaw);
      weatherService.parseWeatherData.mockReturnValue({
        temperature: 20,
        feels_like: 19,
        humidity: 60,
        pressure: 1015,
        wind_speed: 3.0,
        weather_main: 'Clouds',
        weather_description: 'quelques nuages',
        weather_icon: '02d',
      });

      const res = await request(app).get('/api/weather/current');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].city.name).toBe('Paris');
    });
  });

  describe('GET /api/weather/history/:cityId', () => {
    it('should return weather history for a city', async () => {
      const mockCity = { id: 1, name: 'Paris', country: 'FR' };
      const mockRecords = [
        { temperature: 20, humidity: 60, recorded_at: '2025-01-01T12:00:00Z' },
      ];
      const mockDaily = [
        { date: '2025-01-01', avg_temp: '20.0', min_temp: '18.0', max_temp: '22.0', avg_humidity: '60', avg_wind: '3.0', avg_pressure: '1015' },
      ];

      db.query
        .mockResolvedValueOnce({ rows: [mockCity] }) // City lookup
        .mockResolvedValueOnce({ rows: mockRecords }) // Records
        .mockResolvedValueOnce({ rows: mockDaily }); // Daily aggregates

      const res = await request(app).get('/api/weather/history/1');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.city.name).toBe('Paris');
      expect(res.body.data.records).toHaveLength(1);
      expect(res.body.data.daily).toHaveLength(1);
    });

    it('should return 404 for non-existent city', async () => {
      db.query.mockResolvedValue({ rows: [] });

      const res = await request(app).get('/api/weather/history/999');

      expect(res.status).toBe(404);
    });
  });
});
