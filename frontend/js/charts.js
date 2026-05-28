/**
 * Charts Module — Chart.js rendering for weather history data.
 * Dark theme configuration with gradient fills.
 */
const Charts = {
  instances: {},

  /**
   * Common chart options for dark theme.
   */
  getCommonOptions(title, yLabel, unit = '') {
    return {
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        mode: 'index',
        intersect: false,
      },
      plugins: {
        legend: {
          display: true,
          labels: {
            color: '#94a3b8',
            font: { family: 'Inter', size: 11, weight: '500' },
            usePointStyle: true,
            pointStyleWidth: 10,
            padding: 16,
          },
        },
        tooltip: {
          backgroundColor: 'rgba(17, 24, 39, 0.95)',
          titleColor: '#f1f5f9',
          bodyColor: '#94a3b8',
          borderColor: 'rgba(255, 255, 255, 0.1)',
          borderWidth: 1,
          cornerRadius: 8,
          padding: 12,
          titleFont: { family: 'Inter', weight: '600' },
          bodyFont: { family: 'Inter' },
          callbacks: {
            label: function(context) {
              return `${context.dataset.label}: ${context.parsed.y}${unit}`;
            },
          },
        },
      },
      scales: {
        x: {
          grid: {
            color: 'rgba(255, 255, 255, 0.04)',
            drawBorder: false,
          },
          ticks: {
            color: '#64748b',
            font: { family: 'Inter', size: 10 },
            maxRotation: 0,
          },
        },
        y: {
          grid: {
            color: 'rgba(255, 255, 255, 0.04)',
            drawBorder: false,
          },
          ticks: {
            color: '#64748b',
            font: { family: 'Inter', size: 10 },
            callback: function(value) {
              return `${value}${unit}`;
            },
          },
          title: {
            display: true,
            text: yLabel,
            color: '#64748b',
            font: { family: 'Inter', size: 11 },
          },
        },
      },
      elements: {
        point: {
          radius: 3,
          hoverRadius: 6,
          borderWidth: 2,
          hoverBorderWidth: 3,
        },
        line: {
          tension: 0.35,
          borderWidth: 2.5,
        },
      },
    };
  },

  /**
   * Create gradient for chart fills.
   */
  createGradient(ctx, color1, color2) {
    const gradient = ctx.createLinearGradient(0, 0, 0, 250);
    gradient.addColorStop(0, color1);
    gradient.addColorStop(1, color2);
    return gradient;
  },

  /**
   * Destroy existing chart instance by key.
   */
  destroy(key) {
    if (this.instances[key]) {
      this.instances[key].destroy();
      delete this.instances[key];
    }
  },

  /**
   * Render temperature chart.
   */
  renderTemperature(daily) {
    this.destroy('temperature');
    const canvas = document.getElementById('chart-temperature');
    const ctx = canvas.getContext('2d');

    const labels = daily.map(d => {
      const date = new Date(d.date);
      return date.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric' });
    });

    const gradientAvg = this.createGradient(ctx, 'rgba(59, 130, 246, 0.3)', 'rgba(59, 130, 246, 0.02)');
    const gradientMax = this.createGradient(ctx, 'rgba(245, 158, 11, 0.15)', 'rgba(245, 158, 11, 0.01)');

    this.instances.temperature = new Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'Moy.',
            data: daily.map(d => parseFloat(d.avg_temp)),
            borderColor: '#3b82f6',
            backgroundColor: gradientAvg,
            fill: true,
            pointBackgroundColor: '#3b82f6',
          },
          {
            label: 'Max',
            data: daily.map(d => parseFloat(d.max_temp)),
            borderColor: '#f59e0b',
            backgroundColor: gradientMax,
            fill: true,
            pointBackgroundColor: '#f59e0b',
            borderDash: [5, 3],
          },
          {
            label: 'Min',
            data: daily.map(d => parseFloat(d.min_temp)),
            borderColor: '#06b6d4',
            backgroundColor: 'transparent',
            fill: false,
            pointBackgroundColor: '#06b6d4',
            borderDash: [5, 3],
          },
        ],
      },
      options: this.getCommonOptions('Température', 'Température', '°C'),
    });
  },

  /**
   * Render humidity chart.
   */
  renderHumidity(daily) {
    this.destroy('humidity');
    const canvas = document.getElementById('chart-humidity');
    const ctx = canvas.getContext('2d');

    const labels = daily.map(d => {
      const date = new Date(d.date);
      return date.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric' });
    });

    const gradient = this.createGradient(ctx, 'rgba(6, 182, 212, 0.3)', 'rgba(6, 182, 212, 0.02)');

    this.instances.humidity = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          label: 'Humidité moyenne',
          data: daily.map(d => parseFloat(d.avg_humidity)),
          backgroundColor: gradient,
          borderColor: '#06b6d4',
          borderWidth: 1.5,
          borderRadius: 6,
          borderSkipped: false,
        }],
      },
      options: {
        ...this.getCommonOptions('Humidité', 'Humidité', '%'),
        elements: { point: { radius: 0 } },
      },
    });
  },

  /**
   * Render wind speed chart.
   */
  renderWind(daily) {
    this.destroy('wind');
    const canvas = document.getElementById('chart-wind');
    const ctx = canvas.getContext('2d');

    const labels = daily.map(d => {
      const date = new Date(d.date);
      return date.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric' });
    });

    const gradient = this.createGradient(ctx, 'rgba(139, 92, 246, 0.3)', 'rgba(139, 92, 246, 0.02)');

    this.instances.wind = new Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: [{
          label: 'Vent moyen',
          data: daily.map(d => parseFloat(d.avg_wind)),
          borderColor: '#8b5cf6',
          backgroundColor: gradient,
          fill: true,
          pointBackgroundColor: '#8b5cf6',
        }],
      },
      options: this.getCommonOptions('Vent', 'Vitesse', ' m/s'),
    });
  },

  /**
   * Render pressure chart.
   */
  renderPressure(daily) {
    this.destroy('pressure');
    const canvas = document.getElementById('chart-pressure');
    const ctx = canvas.getContext('2d');

    const labels = daily.map(d => {
      const date = new Date(d.date);
      return date.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric' });
    });

    const gradient = this.createGradient(ctx, 'rgba(34, 197, 94, 0.3)', 'rgba(34, 197, 94, 0.02)');

    this.instances.pressure = new Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: [{
          label: 'Pression moyenne',
          data: daily.map(d => parseFloat(d.avg_pressure)),
          borderColor: '#22c55e',
          backgroundColor: gradient,
          fill: true,
          pointBackgroundColor: '#22c55e',
        }],
      },
      options: this.getCommonOptions('Pression', 'Pression', ' hPa'),
    });
  },

  /**
   * Render all 4 charts from history data.
   */
  renderAll(historyData) {
    const { daily } = historyData;

    if (!daily || daily.length === 0) {
      // Show no-data message
      ['temperature', 'humidity', 'wind', 'pressure'].forEach(key => this.destroy(key));
      return;
    }

    this.renderTemperature(daily);
    this.renderHumidity(daily);
    this.renderWind(daily);
    this.renderPressure(daily);
  },
};
