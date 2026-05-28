const axios = require('axios');

const API_BASE_URL = 'https://api.openweathermap.org/data/2.5';
const API_KEY = process.env.OPENWEATHER_API_KEY;

/**
 * Generate mock current weather data based on latitude and longitude.
 */
const getMockCurrentWeather = (lat, lon) => {
  let name = "Ville inconnue";
  let temp = 15;
  let weatherMain = "Clear";
  let weatherDesc = "ciel dégagé";
  let icon = "01d";
  let humidity = 60;
  let pressure = 1013;
  let windSpeed = 3.5;

  // Paris
  if (Math.abs(lat - 48.8566) < 0.1) {
    name = "Paris";
    temp = 16.5;
    weatherMain = "Clouds";
    weatherDesc = "nuageux";
    icon = "03d";
    humidity = 65;
  }
  // Casablanca
  else if (Math.abs(lat - 33.5731) < 0.1) {
    name = "Casablanca";
    temp = 24.2;
    weatherMain = "Clear";
    weatherDesc = "ensoleillé";
    icon = "01d";
    humidity = 50;
    windSpeed = 5.1;
  }
  // London
  else if (Math.abs(lat - 51.5074) < 0.1) {
    name = "London";
    temp = 14.1;
    weatherMain = "Rain";
    weatherDesc = "légère pluie";
    icon = "10d";
    humidity = 85;
    windSpeed = 4.6;
  }
  // New York
  else if (Math.abs(lat - 40.7128) < 0.1) {
    name = "New York";
    temp = 19.8;
    weatherMain = "Clear";
    weatherDesc = "ciel dégagé";
    icon = "01d";
    humidity = 55;
  }
  // Tokyo
  else if (Math.abs(lat - 35.6762) < 0.1) {
    name = "Tokyo";
    temp = 21.0;
    weatherMain = "Clouds";
    weatherDesc = "quelques nuages";
    icon = "02d";
    humidity = 70;
  }
  // Fès
  else if (Math.abs(lat - 34.0181) < 0.1) {
    name = "Fès";
    temp = 28.5;
    weatherMain = "Clear";
    weatherDesc = "chaud et ensoleillé";
    icon = "01d";
    humidity = 40;
    windSpeed = 3.0;
  }
  // Khouribga
  else if (Math.abs(lat - 32.8808) < 0.1) {
    name = "Khouribga";
    temp = 27.2;
    weatherMain = "Clear";
    weatherDesc = "ciel dégagé";
    icon = "01d";
    humidity = 38;
    windSpeed = 3.5;
  } else {
    temp = 25 - Math.abs(lat) * 0.3;
    if (temp < 0) {
      weatherMain = "Snow";
      weatherDesc = "chutes de neige";
      icon = "13d";
    } else if (temp > 20) {
      weatherMain = "Clear";
      weatherDesc = "ciel dégagé";
      icon = "01d";
    } else {
      weatherMain = "Clouds";
      weatherDesc = "partiellement nuageux";
      icon = "02d";
    }
  }

  const randomFactor = (Math.random() - 0.5) * 2;
  temp = Math.round((temp + randomFactor) * 10) / 10;
  
  return {
    coord: { lon, lat },
    weather: [
      {
        id: 800,
        main: weatherMain,
        description: weatherDesc,
        icon: icon
      }
    ],
    main: {
      temp: temp,
      feels_like: Math.round((temp - 0.5 + (Math.random() - 0.5)) * 10) / 10,
      temp_min: temp - 2,
      temp_max: temp + 2,
      pressure: pressure,
      humidity: Math.min(100, Math.max(0, Math.round(humidity + (Math.random() - 0.5) * 10))),
    },
    visibility: 10000,
    wind: {
      speed: Math.round((windSpeed + (Math.random() - 0.5) * 2) * 10) / 10,
      deg: Math.floor(Math.random() * 360)
    },
    clouds: {
      all: weatherMain === "Clear" ? 0 : (weatherMain === "Clouds" ? 40 : 90)
    },
    dt: Math.floor(Date.now() / 1000),
    sys: {
      country: "FR",
      sunrise: Math.floor(Date.now() / 1000) - 10000,
      sunset: Math.floor(Date.now() / 1000) + 10000
    },
    timezone: 3600,
    id: 0,
    name: name,
    cod: 200
  };
};

/**
 * Generate mock forecast data based on latitude and longitude.
 */
const getMockForecast = (lat, lon) => {
  const current = getMockCurrentWeather(lat, lon);
  const list = [];
  const start = new Date();
  
  for (let i = 0; i < 40; i++) {
    const dt = new Date(start.getTime() + i * 3 * 60 * 60 * 1000);
    const hour = dt.getHours();
    
    const diurnal = -Math.cos((hour - 4) * Math.PI / 12) * 4; 
    const trend = (i / 8) * (Math.sin(i / 4) * 2);
    const temp = Math.round((current.main.temp + diurnal + trend) * 10) / 10;
    
    let weatherMain = current.weather[0].main;
    let weatherDesc = current.weather[0].description;
    let icon = current.weather[0].icon;
    
    if (i % 5 === 0 && weatherMain === "Rain") {
      weatherMain = "Clouds";
      weatherDesc = "nuageux";
      icon = "03d";
    }
    
    const isNight = hour < 6 || hour > 20;
    const finalIcon = isNight ? icon.replace('d', 'n') : icon.replace('n', 'd');

    list.push({
      dt: Math.floor(dt.getTime() / 1000),
      main: {
        temp: temp,
        feels_like: Math.round((temp - 0.5) * 10) / 10,
        temp_min: temp - 1,
        temp_max: temp + 1,
        pressure: 1013,
        humidity: Math.min(100, Math.max(0, current.main.humidity + (isNight ? 10 : -10))),
      },
      weather: [
        {
          id: 800,
          main: weatherMain,
          description: weatherDesc,
          icon: finalIcon
        }
      ],
      clouds: { all: current.clouds.all },
      wind: {
        speed: current.wind.speed,
        deg: current.wind.deg
      },
      visibility: 10000,
      pop: 0.1,
      dt_txt: dt.toISOString().replace('T', ' ').substring(0, 19)
    });
  }
  
  return {
    cod: "200",
    message: 0,
    cnt: 40,
    list: list,
    city: {
      id: 0,
      name: current.name,
      coord: { lat, lon },
      country: current.sys.country,
      population: 1000000,
      timezone: 3600,
      sunrise: current.sys.sunrise,
      sunset: current.sys.sunset
    }
  };
};

/**
 * Fetch current weather data from OpenWeatherMap API (or return mock data if API key not set).
 * @param {number} lat - Latitude
 * @param {number} lon - Longitude
 * @returns {Promise<object>} Current weather data
 */
const fetchCurrentWeather = async (lat, lon) => {
  if (!API_KEY || API_KEY === 'your_api_key_here') {
    // Return mock data for testing/evaluation
    return getMockCurrentWeather(lat, lon);
  }

  const response = await axios.get(`${API_BASE_URL}/weather`, {
    params: {
      lat,
      lon,
      appid: API_KEY,
      units: 'metric',
      lang: 'fr',
    },
    timeout: 10000,
  });
  return response.data;
};

/**
 * Fetch 5-day / 3-hour forecast from OpenWeatherMap API (or return mock data if API key not set).
 * @param {number} lat - Latitude
 * @param {number} lon - Longitude
 * @returns {Promise<object>} Forecast data
 */
const fetchForecast = async (lat, lon) => {
  if (!API_KEY || API_KEY === 'your_api_key_here') {
    // Return mock data for testing/evaluation
    return getMockForecast(lat, lon);
  }

  const response = await axios.get(`${API_BASE_URL}/forecast`, {
    params: {
      lat,
      lon,
      appid: API_KEY,
      units: 'metric',
      lang: 'fr',
    },
    timeout: 10000,
  });
  return response.data;
};

/**
 * Parse raw OpenWeatherMap response into a clean object for DB storage.
 * @param {object} data - Raw API response
 * @returns {object} Parsed weather data
 */
const parseWeatherData = (data) => ({
  temperature: data.main.temp,
  feels_like: data.main.feels_like,
  temp_min: data.main.temp_min,
  temp_max: data.main.temp_max,
  humidity: data.main.humidity,
  pressure: data.main.pressure,
  wind_speed: data.wind.speed,
  wind_deg: data.wind.deg || 0,
  clouds: data.clouds.all,
  visibility: data.visibility || 10000,
  weather_main: data.weather[0].main,
  weather_description: data.weather[0].description,
  weather_icon: data.weather[0].icon,
});

module.exports = {
  fetchCurrentWeather,
  fetchForecast,
  parseWeatherData,
};
