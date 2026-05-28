/**
 * App Module — Main application orchestration.
 * Handles initialization, data loading, event binding, and auto-refresh.
 */
const App = {
  cities: [],
  refreshInterval: null,
  REFRESH_MS: 5 * 60 * 1000, // 5 minutes

  /**
   * Initialize the application.
   */
  async init() {
    UI.setLoading(true);

    this.bindEvents();

    try {
      await this.loadAllData();
      UI.showToast('Données météo chargées avec succès.', 'success');
    } catch (err) {
      UI.showToast('Erreur lors du chargement initial.', 'error');
    } finally {
      UI.setLoading(false);
    }

    // Auto-refresh every 5 minutes
    this.refreshInterval = setInterval(() => this.refreshWeather(), this.REFRESH_MS);
  },

  /**
   * Bind all DOM event listeners.
   */
  bindEvents() {
    // Refresh button
    document.getElementById('btn-refresh').addEventListener('click', () => this.refreshWeather());

    // Add city modal
    document.getElementById('btn-add-city').addEventListener('click', () => UI.showModal());
    document.getElementById('btn-close-modal').addEventListener('click', () => UI.hideModal());
    document.getElementById('btn-cancel-modal').addEventListener('click', () => UI.hideModal());

    // Close modal on overlay click
    document.getElementById('modal-overlay').addEventListener('click', (e) => {
      if (e.target === e.currentTarget) UI.hideModal();
    });

    // Close modal on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') UI.hideModal();
    });

    // Add city form submit
    document.getElementById('form-add-city').addEventListener('submit', (e) => {
      e.preventDefault();
      this.addCity();
    });

    // Chart city selector
    document.getElementById('chart-city-select').addEventListener('change', (e) => {
      const cityId = e.target.value;
      if (cityId) {
        this.loadHistory(cityId);
        this.loadForecast(cityId);
      }
    });
  },

  /**
   * Load all data: cities, current weather.
   */
  async loadAllData() {
    // Load cities list
    const citiesRes = await API.getCities();
    this.cities = citiesRes.data;
    UI.populateCitySelect(this.cities);

    // Load current weather
    const weatherRes = await API.getCurrentWeather();
    UI.renderWeatherCards(weatherRes.data);
    UI.updateTimestamp();

    // Auto-select first city for charts if available
    if (this.cities.length > 0) {
      const firstCityId = this.cities[0].id;
      document.getElementById('chart-city-select').value = firstCityId;
      await this.loadHistory(firstCityId);
      await this.loadForecast(firstCityId);
    }
  },

  /**
   * Refresh current weather data.
   */
  async refreshWeather() {
    UI.setRefreshing(true);

    try {
      const weatherRes = await API.getCurrentWeather();
      UI.renderWeatherCards(weatherRes.data);
      UI.updateTimestamp();
      UI.showToast('Données mises à jour.', 'success');
    } catch (err) {
      UI.showToast(`Erreur de rafraîchissement : ${err.message}`, 'error');
    } finally {
      UI.setRefreshing(false);
    }
  },

  /**
   * Load and render weather history for a city.
   */
  async loadHistory(cityId) {
    try {
      const res = await API.getWeatherHistory(cityId);
      Charts.renderAll(res.data);
    } catch (err) {
      UI.showToast(`Erreur de chargement de l'historique : ${err.message}`, 'error');
    }
  },

  /**
   * Load and render forecast for a city.
   */
  async loadForecast(cityId) {
    try {
      const res = await API.getForecast(cityId);
      UI.renderForecast(res.data);
    } catch (err) {
      UI.showToast(`Erreur de chargement des prévisions : ${err.message}`, 'error');
    }
  },

  /**
   * Show history for a specific city (called from card button).
   */
  async showHistory(cityId) {
    document.getElementById('chart-city-select').value = cityId;
    await this.loadHistory(cityId);

    // Smooth scroll to charts section
    document.getElementById('section-history').scrollIntoView({ behavior: 'smooth' });
  },

  /**
   * Show forecast for a specific city (called from card button).
   */
  async showForecast(cityId) {
    document.getElementById('chart-city-select').value = cityId;
    await this.loadForecast(cityId);

    // Smooth scroll to forecast section
    document.getElementById('section-forecast').scrollIntoView({ behavior: 'smooth' });
  },

  /**
   * Add a new city from the modal form.
   */
  async addCity() {
    const name = document.getElementById('input-city-name').value.trim();
    const country = document.getElementById('input-city-country').value.trim().toUpperCase();
    const latitude = parseFloat(document.getElementById('input-city-lat').value);
    const longitude = parseFloat(document.getElementById('input-city-lon').value);

    if (!name || !country || isNaN(latitude) || isNaN(longitude)) {
      UI.showToast('Veuillez remplir tous les champs correctement.', 'error');
      return;
    }

    try {
      await API.addCity({ name, country, latitude, longitude });
      UI.hideModal();
      UI.showToast(`${name} ajoutée avec succès !`, 'success');
      await this.loadAllData();
    } catch (err) {
      UI.showToast(`Erreur : ${err.message}`, 'error');
    }
  },

  /**
   * Delete a city after confirmation.
   */
  async deleteCity(cityId) {
    const city = this.cities.find(c => c.id === cityId);
    const cityName = city ? city.name : 'cette ville';

    if (!confirm(`Supprimer ${cityName} et tout son historique ?`)) {
      return;
    }

    try {
      await API.deleteCity(cityId);
      UI.showToast(`${cityName} supprimée.`, 'success');
      await this.loadAllData();
    } catch (err) {
      UI.showToast(`Erreur : ${err.message}`, 'error');
    }
  },
};

// ── Bootstrap ─────────────────────────────────
document.addEventListener('DOMContentLoaded', () => App.init());
