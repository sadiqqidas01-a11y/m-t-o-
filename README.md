# 🌤️ Météo Dashboard — Tableau de bord météo en temps réel

[![CI/CD Pipeline](https://github.com/YOUR_USERNAME/meteo-dashboard/actions/workflows/ci-cd.yml/badge.svg)](https://github.com/YOUR_USERNAME/meteo-dashboard/actions/workflows/ci-cd.yml)
[![Docker Image](https://img.shields.io/docker/v/YOUR_DOCKERHUB/meteo-dashboard?label=Docker%20Hub&logo=docker)](https://hub.docker.com/r/YOUR_DOCKERHUB/meteo-dashboard)

> Application web qui interroge l'API OpenWeatherMap, affiche les conditions actuelles pour plusieurs villes, et conserve un historique des relevés dans PostgreSQL pour des graphiques sur 7 jours.

![Dashboard Preview](https://img.shields.io/badge/Stack-Node.js%20%7C%20Express%20%7C%20PostgreSQL%20%7C%20Chart.js-blue?style=for-the-badge)

---

## 📋 Table des matières

- [Fonctionnalités](#-fonctionnalités)
- [Stack technique](#-stack-technique)
- [Architecture](#-architecture)
- [Prérequis](#-prérequis)
- [Installation et lancement](#-installation-et-lancement)
- [API REST](#-api-rest)
- [Tests](#-tests)
- [CI/CD Pipeline](#-cicd-pipeline)
- [Docker](#-docker)
- [Kubernetes (Bonus)](#-kubernetes-bonus)
- [Structure du projet](#-structure-du-projet)
- [Contribution](#-contribution)

---

## ✨ Fonctionnalités

- 🌍 **Conditions actuelles** pour plusieurs villes (Paris, Casablanca, Londres, New York, Tokyo)
- 📊 **Graphiques historiques** sur 7 jours (température, humidité, vent, pression)
- 📅 **Prévisions 5 jours** avec détails horaires
- ➕ **Gestion des villes** : ajouter / supprimer des villes à suivre
- 🔄 **Rafraîchissement automatique** toutes les 5 minutes
- 📡 **Collecte automatique** des données toutes les 30 minutes (cron)
- 🌙 **Interface dark mode** avec design glassmorphism

---

## 🛠️ Stack technique

| Couche | Technologie |
|--------|------------|
| Backend | Node.js 20, Express 4 |
| Base de données | PostgreSQL 16 |
| Frontend | HTML5, CSS3 (vanilla), JavaScript ES6+, Chart.js 4 |
| Tests | Jest, Supertest |
| Linter | ESLint |
| Conteneurisation | Docker, Docker Compose |
| CI/CD | GitHub Actions |
| Registre | Docker Hub |
| API externe | OpenWeatherMap |

---

## 🏗️ Architecture

```
┌──────────────┐     ┌─────────────────┐     ┌──────────────────┐
│   Frontend   │────▶│  Backend API    │────▶│  PostgreSQL 16   │
│  HTML/CSS/JS │     │  Express.js     │     │  (historique)    │
│  Chart.js    │     │  + Cron Jobs    │     └──────────────────┘
└──────────────┘     │                 │
                     │                 │────▶ OpenWeatherMap API
                     └─────────────────┘      (données temps réel)
```

---

## 📦 Prérequis

- **Docker** et **Docker Compose** (recommandé)
- OU **Node.js 20+** et **PostgreSQL 16** (développement local)
- Une **clé API OpenWeatherMap** gratuite → [Obtenir une clé](https://openweathermap.org/api)

---

## 🚀 Installation et lancement

### Avec Docker (recommandé) — Une seule commande !

```bash
# 1. Cloner le dépôt
git clone https://github.com/YOUR_USERNAME/meteo-dashboard.git
cd meteo-dashboard

# 2. Configurer la clé API
cp .env.example .env
# Modifier .env et ajouter votre OPENWEATHER_API_KEY

# 3. Lancer l'application
docker compose up -d

# 4. Ouvrir le dashboard
# → http://localhost:3000
```

### En développement local (sans Docker)

```bash
# 1. Cloner et installer
git clone https://github.com/YOUR_USERNAME/meteo-dashboard.git
cd meteo-dashboard/backend
npm install

# 2. Configurer l'environnement
cp ../.env.example .env
# Modifier .env avec vos paramètres

# 3. Initialiser la base de données
psql -U postgres -f ../database/init.sql

# 4. Lancer en mode développement
npm run dev
```

---

## 📡 API REST

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| `GET` | `/api/health` | Health check |
| `GET` | `/api/cities` | Liste des villes suivies |
| `GET` | `/api/cities/:id` | Détails d'une ville |
| `POST` | `/api/cities` | Ajouter une ville |
| `DELETE` | `/api/cities/:id` | Supprimer une ville |
| `GET` | `/api/weather/current` | Météo actuelle (toutes les villes) |
| `GET` | `/api/weather/current/:cityId` | Météo actuelle (une ville) |
| `GET` | `/api/weather/history/:cityId` | Historique 7 jours |
| `GET` | `/api/weather/forecast/:cityId` | Prévisions 5 jours |

### Exemple de requête

```bash
# Ajouter une ville
curl -X POST http://localhost:3000/api/cities \
  -H "Content-Type: application/json" \
  -d '{"name": "Marrakech", "country": "MA", "latitude": 31.6295, "longitude": -7.9811}'
```

---

## 🧪 Tests

```bash
cd backend

# Tous les tests avec couverture
npm test

# Tests unitaires uniquement
npm run test:unit

# Tests d'intégration uniquement
npm run test:integration

# Linter
npm run lint
```

---

## 🔄 CI/CD Pipeline

Le pipeline GitHub Actions s'exécute automatiquement à chaque :
- **Push** sur `main` ou `develop`
- **Pull Request** vers `main` ou `develop`

### Étapes du pipeline

1. 📦 Installation des dépendances (avec cache npm)
2. 🔍 ESLint (analyse statique du code)
3. 🧪 Tests unitaires
4. 🧪 Tests d'intégration (avec service PostgreSQL)
5. 🐳 Build de l'image Docker (uniquement sur `main`)
6. 📤 Publication sur Docker Hub (uniquement sur `main`)

### Secrets GitHub à configurer

| Secret | Description |
|--------|-------------|
| `DOCKERHUB_USERNAME` | Nom d'utilisateur Docker Hub |
| `DOCKERHUB_TOKEN` | Token d'accès Docker Hub |
| `OPENWEATHER_API_KEY` | Clé API OpenWeatherMap |

---

## 🐳 Docker

### Image Docker

```bash
# Construire l'image
docker build -t meteo-dashboard ./backend

# Lancer avec Docker Compose
docker compose up -d

# Voir les logs
docker compose logs -f app

# Arrêter
docker compose down
```

### Image publiée

L'image est disponible sur Docker Hub : `YOUR_DOCKERHUB/meteo-dashboard`

```bash
docker pull YOUR_DOCKERHUB/meteo-dashboard:latest
```

---

## ☸️ Kubernetes (Bonus)

Des manifestes Kubernetes sont disponibles dans le dossier `k8s/`.

```bash
# Déployer sur Minikube
minikube start
kubectl apply -f k8s/

# Vérifier le déploiement
kubectl get pods
kubectl get services
```

---

## 📁 Structure du projet

```
météo/
├── .github/workflows/ci-cd.yml    # Pipeline CI/CD
├── backend/
│   ├── src/
│   │   ├── app.js                 # Configuration Express
│   │   ├── server.js              # Point d'entrée
│   │   ├── config/database.js     # Connexion PostgreSQL
│   │   ├── controllers/           # Logique métier
│   │   ├── routes/                # Définition des routes
│   │   ├── services/              # Services (API, cron)
│   │   └── middleware/            # Middleware Express
│   ├── tests/                     # Tests Jest + Supertest
│   ├── Dockerfile                 # Image Docker (multi-stage)
│   └── package.json
├── frontend/
│   ├── index.html                 # Page principale
│   ├── css/style.css              # Design system dark mode
│   └── js/                        # Modules JavaScript
├── database/init.sql              # Schéma SQL
├── k8s/                           # Manifestes Kubernetes
├── docker-compose.yml             # Stack complète
├── .env.example                   # Template d'environnement
└── README.md                      # Ce fichier
```

---

## 🤝 Contribution

### Workflow Git

1. Créer une branche feature : `git checkout -b feature/ma-fonctionnalite`
2. Committer avec Conventional Commits : `git commit -m "feat: ajouter nouvelle fonctionnalité"`
3. Pousser la branche : `git push origin feature/ma-fonctionnalite`
4. Créer une Pull Request vers `develop`
5. Après revue, merger dans `develop`
6. Merger `develop` dans `main` pour la release

### Convention de commits

- `feat:` — Nouvelle fonctionnalité
- `fix:` — Correction de bug
- `docs:` — Documentation
- `test:` — Tests
- `ci:` — CI/CD
- `refactor:` — Refactoring
- `style:` — Formatage

---

## 📄 Licence

MIT — Projet réalisé dans le cadre du module DevOps.

---

*Données météo fournies par [OpenWeatherMap](https://openweathermap.org/).*
