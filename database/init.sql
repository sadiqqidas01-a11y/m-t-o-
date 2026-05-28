-- ============================================
-- Tableau de bord météo — Database Schema
-- ============================================

-- Table des villes suivies
CREATE TABLE IF NOT EXISTS cities (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    country VARCHAR(10) NOT NULL,
    latitude DECIMAL(9,6) NOT NULL,
    longitude DECIMAL(9,6) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(name, country)
);

-- Table des relevés météo (historique)
CREATE TABLE IF NOT EXISTS weather_records (
    id SERIAL PRIMARY KEY,
    city_id INTEGER REFERENCES cities(id) ON DELETE CASCADE,
    temperature DECIMAL(5,2),
    feels_like DECIMAL(5,2),
    temp_min DECIMAL(5,2),
    temp_max DECIMAL(5,2),
    humidity INTEGER,
    pressure INTEGER,
    wind_speed DECIMAL(5,2),
    wind_deg INTEGER,
    clouds INTEGER,
    visibility INTEGER,
    weather_main VARCHAR(50),
    weather_description VARCHAR(200),
    weather_icon VARCHAR(10),
    recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Index pour les requêtes par ville et date (performance des graphiques 7 jours)
CREATE INDEX idx_weather_city_date ON weather_records(city_id, recorded_at DESC);

-- ============================================
-- Données initiales : 5 villes par défaut
-- ============================================
INSERT INTO cities (name, country, latitude, longitude) VALUES
    ('Paris', 'FR', 48.8566, 2.3522),
    ('Casablanca', 'MA', 33.5731, -7.5898),
    ('London', 'GB', 51.5074, -0.1278),
    ('New York', 'US', 40.7128, -74.0060),
    ('Tokyo', 'JP', 35.6762, 139.6503),
    ('Fès', 'MA', 34.0181, -5.0078),
    ('Khouribga', 'MA', 32.8808, -6.9063)
ON CONFLICT (name, country) DO NOTHING;
