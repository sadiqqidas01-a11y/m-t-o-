/**
 * UI Module — DOM manipulation, weather card rendering, modals, and toasts.
 */
const UI = {
  /**
   * Get OpenWeatherMap icon URL.
   */
  getIconUrl(iconCode) {
    return `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
  },

  /**
   * Determine temperature gradient class.
   */
  getTempClass(temp) {
    return temp >= 25 ? 'warm' : '';
  },

  /**
   * Get wind direction from degrees.
   */
  getWindDirection(deg) {
    const directions = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'];
    const index = Math.round(deg / 45) % 8;
    return directions[index];
  },

  /**
   * Format date for display.
   */
  formatDate(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleDateString('fr-FR', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    });
  },

  /**
   * Format time for display.
   */
  formatTime(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit',
    });
  },

  /**
   * Render all weather cards into the grid.
   */
  renderWeatherCards(weatherData) {
    const grid = document.getElementById('weather-grid');
    grid.innerHTML = '';

    if (!weatherData || weatherData.length === 0) {
      grid.innerHTML = `
        <div class="no-data">
          <div class="no-data-icon">🌐</div>
          <p>Aucune ville configurée. Ajoutez une ville pour commencer.</p>
        </div>
      `;
      return;
    }

    weatherData.forEach((item, index) => {
      const card = this.createWeatherCard(item, index);
      grid.appendChild(card);
    });
  },

  /**
   * Create a single weather card element.
   */
  createWeatherCard(item) {
    const card = document.createElement('div');
    card.className = 'weather-card';
    card.id = `weather-card-${item.city.id}`;

    if (!item.weather) {
      card.classList.add('error-card');
      card.innerHTML = `
        <div class="card-header">
          <div class="city-info">
            <h3>${item.city.name}</h3>
            <span class="country">${item.city.country}</span>
          </div>
        </div>
        <div class="card-body">
          <p class="temperature-value">Données indisponibles</p>
          <p class="weather-description">${item.error || 'Erreur de connexion'}</p>
        </div>
        <div class="card-actions">
          <button class="btn-card btn-delete" onclick="App.deleteCity(${item.city.id})" title="Supprimer">
            🗑️ Supprimer
          </button>
        </div>
      `;
      return card;
    }

    const w = item.weather;
    const tempClass = this.getTempClass(w.temperature);
    const windDir = this.getWindDirection(w.wind_deg);

    card.innerHTML = `
      <div class="card-header">
        <div class="city-info">
          <h3>${item.city.name}</h3>
          <span class="country">${item.city.country}</span>
        </div>
        <div class="weather-icon-container">
          <img class="weather-icon" src="${this.getIconUrl(w.weather_icon)}" alt="${w.weather_description}">
        </div>
      </div>
      <div class="card-body">
        <div class="temperature-display">
          <span class="temperature-value ${tempClass}">${Math.round(w.temperature)}</span>
          <span class="temperature-unit">°C</span>
        </div>
        <p class="weather-description">${w.weather_description}</p>
        <div class="weather-details">
          <div class="detail-item">
            <span class="detail-icon">🌡️</span>
            <span>Ressenti</span>
            <span class="detail-value">${Math.round(w.feels_like)}°</span>
          </div>
          <div class="detail-item">
            <span class="detail-icon">💧</span>
            <span>Humidité</span>
            <span class="detail-value">${w.humidity}%</span>
          </div>
          <div class="detail-item">
            <span class="detail-icon">💨</span>
            <span>Vent</span>
            <span class="detail-value">${w.wind_speed} m/s ${windDir}</span>
          </div>
          <div class="detail-item">
            <span class="detail-icon">🔽</span>
            <span>Pression</span>
            <span class="detail-value">${w.pressure} hPa</span>
          </div>
        </div>
      </div>
      <div class="card-actions">
        <button class="btn-card" onclick="App.showHistory(${item.city.id})" title="Voir l'historique">
          📊 Historique
        </button>
        <button class="btn-card" onclick="App.showForecast(${item.city.id})" title="Voir les prévisions">
          📅 Prévisions
        </button>
        <button class="btn-card btn-delete" onclick="App.deleteCity(${item.city.id})" title="Supprimer">
          🗑️
        </button>
      </div>
    `;

    return card;
  },

  /**
   * Render forecast cards.
   */
  renderForecast(forecastData) {
    const container = document.getElementById('forecast-container');
    container.innerHTML = '';

    const { city, forecast } = forecastData;

    // Add city name header
    const header = document.createElement('div');
    header.style.gridColumn = '1 / -1';
    header.style.marginBottom = '0.5rem';
    header.innerHTML = `<h3 style="color: var(--text-secondary); font-weight: 600;">Prévisions pour ${city.name}</h3>`;
    container.appendChild(header);

    const days = Object.keys(forecast);
    days.forEach((date, index) => {
      const dayData = forecast[date];
      // Use midday entry or first available
      const midday = dayData.find(d => d.time.includes('12:00')) || dayData[0];
      const temps = dayData.map(d => d.temperature);
      const minTemp = Math.round(Math.min(...temps));
      const maxTemp = Math.round(Math.max(...temps));

      const card = document.createElement('div');
      card.className = 'forecast-card';
      card.style.animationDelay = `${index * 0.08}s`;

      card.innerHTML = `
        <div class="forecast-date">${this.formatDate(date)}</div>
        <img class="forecast-icon" src="${this.getIconUrl(midday.weather_icon)}" alt="${midday.weather_description}">
        <div class="forecast-temp">${Math.round(midday.temperature)}°C</div>
        <div class="forecast-temp-range">${minTemp}° / ${maxTemp}°</div>
        <div class="forecast-desc">${midday.weather_description}</div>
        <div class="forecast-details">
          <span>💧 ${midday.humidity}%</span>
          <span>💨 ${midday.wind_speed} m/s</span>
        </div>
      `;

      container.appendChild(card);
    });
  },

  /**
   * Populate the city select dropdown for charts.
   */
  populateCitySelect(cities) {
    const select = document.getElementById('chart-city-select');
    const currentValue = select.value;

    // Keep the first placeholder option
    select.innerHTML = '<option value="">Sélectionner une ville</option>';

    cities.forEach(city => {
      const option = document.createElement('option');
      option.value = city.id;
      option.textContent = `${city.name} (${city.country})`;
      select.appendChild(option);
    });

    // Restore previous selection if still available
    if (currentValue) {
      select.value = currentValue;
    }
  },

  /**
   * Show/hide loading overlay.
   */
  setLoading(isLoading) {
    const overlay = document.getElementById('loading-overlay');
    if (isLoading) {
      overlay.classList.remove('hidden');
    } else {
      overlay.classList.add('hidden');
    }
  },

  /**
   * Update the last update timestamp.
   */
  updateTimestamp() {
    const el = document.getElementById('last-update');
    const now = new Date();
    el.textContent = `Dernière mise à jour : ${now.toLocaleTimeString('fr-FR')}`;
  },

  /**
   * Show modal.
   */
  showModal() {
    document.getElementById('modal-overlay').classList.add('active');
    document.getElementById('input-city-name').focus();
  },

  /**
   * Hide modal.
   */
  hideModal() {
    document.getElementById('modal-overlay').classList.remove('active');
    document.getElementById('form-add-city').reset();
  },

  /**
   * Show a toast notification.
   */
  showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const icons = { success: '✅', error: '❌', info: 'ℹ️' };

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<span>${icons[type] || 'ℹ️'}</span><span>${message}</span>`;

    container.appendChild(toast);

    // Auto remove after 4s
    setTimeout(() => {
      toast.style.animation = 'toastOut 0.3s ease-out forwards';
      setTimeout(() => toast.remove(), 300);
    }, 4000);
  },

  /**
   * Set refresh button spinning state.
   */
  setRefreshing(isRefreshing) {
    const btn = document.getElementById('btn-refresh');
    if (isRefreshing) {
      btn.classList.add('spinning');
      btn.disabled = true;
    } else {
      btn.classList.remove('spinning');
      btn.disabled = false;
    }
  },
};
