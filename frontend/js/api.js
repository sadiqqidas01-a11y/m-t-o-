/**
 * API Client — Centralized HTTP functions for the Météo Dashboard API.
 */
const API = {
  BASE_URL: '/api',

  /**
   * Generic fetch wrapper with error handling.
   */
  async request(endpoint, options = {}) {
    try {
      const response = await fetch(`${this.BASE_URL}${endpoint}`, {
        headers: { 'Content-Type': 'application/json' },
        ...options,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error?.message || `HTTP ${response.status}`);
      }

      return data;
    } catch (err) {
      if (err.name === 'TypeError') {
        throw new Error('Impossible de se connecter au serveur.');
      }
      throw err;
    }
  },

  // ── Cities ──────────────────────────────────
  async getCities() {
    return this.request('/cities');
  },

  async addCity(cityData) {
    return this.request('/cities', {
      method: 'POST',
      body: JSON.stringify(cityData),
    });
  },

  async deleteCity(id) {
    return this.request(`/cities/${id}`, { method: 'DELETE' });
  },

  // ── Weather ─────────────────────────────────
  async getCurrentWeather() {
    return this.request('/weather/current');
  },

  async getCityWeather(cityId) {
    return this.request(`/weather/current/${cityId}`);
  },

  async getWeatherHistory(cityId, days = 7) {
    return this.request(`/weather/history/${cityId}?days=${days}`);
  },

  async getForecast(cityId) {
    return this.request(`/weather/forecast/${cityId}`);
  },

  // ── Health ──────────────────────────────────
  async healthCheck() {
    return this.request('/health');
  },
};
