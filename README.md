# 🌤️ Météo Dashboard — Tableau de bord météo en temps réel

[![CI/CD Pipeline](https://github.com/sadiqqidas01-a11y/m-t-o/actions/workflows/ci-cd.yml/badge.svg?branch=main)](https://github.com/sadiqqidas01-a11y/m-t-o/actions/workflows/ci-cd.yml)
[![GHCR Image](https://img.shields.io/badge/GHCR-ghcr.io%2Fsadiqqidas01--a11y%2Fm--t--o-blue?logo=github)](https://github.com/sadiqqidas01-a11y/m-t-o/pkgs/container/m-t-o)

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
- [Auteurs](#-auteurs)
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
- 🔧 **Mode mock** : fonctionne sans clé API (données simulées réalistes)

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
| Registre d'images | GitHub Container Registry (GHCR) |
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
- Une **clé API OpenWeatherMap** gratuite (optionnelle) → [Obtenir une clé](https://openweathermap.org/api)
  > Sans clé API, l'application utilise automatiquement des données mock réalistes.

---

## 🚀 Installation et lancement

### Avec Docker (recommandé) — Une seule commande !

```bash
# 1. Cloner le dépôt
git clone https://github.com/sadiqqidas01-a11y/m-t-o.git
cd m-t-o

# 2. Configurer la clé API (optionnel — mock utilisé si absent)
cp .env.example .env
# Modifier .env et ajouter votre OPENWEATHER_API_KEY si disponible

# 3. Lancer l'application
docker compose up -d

# 4. Ouvrir le dashboard
# → http://localhost:3000
```

### En développement local (sans Docker)

```bash
# 1. Cloner et installer
git clone https://github.com/sadiqqidas01-a11y/m-t-o.git
cd m-t-o/backend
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

| # | Étape | Outil |
|---|-------|-------|
| 1 | 📦 Installation des dépendances | `npm ci` avec cache |
| 2 | 🔍 Analyse statique (Linter) | ESLint |
| 3 | 🧪 Tests unitaires | Jest |
| 4 | 🧪 Tests d'intégration | Jest + Supertest + PostgreSQL service |
| 5 | 🐳 Build de l'image Docker | Docker Buildx |
| 6 | 📤 Publication sur GHCR | GitHub Container Registry (sur `main` uniquement) |

### Secrets GitHub à configurer

| Secret | Description | Obligatoire |
|--------|-------------|-------------|
| `OPENWEATHER_API_KEY` | Clé API OpenWeatherMap | Non (mock utilisé si absent) |

> Le pipeline utilise `GITHUB_TOKEN` (automatique) pour publier sur GHCR — aucun secret supplémentaire requis.

### Dernière exécution réussie

➡️ [Voir les exécutions du pipeline](https://github.com/sadiqqidas01-a11y/m-t-o/actions/workflows/ci-cd.yml)

---

## 🐳 Docker

### Commandes utiles

```bash
# Lancer avec Docker Compose (recommandé)
docker compose up -d

# Voir les logs en temps réel
docker compose logs -f app

# Arrêter
docker compose down

# Arrêter et supprimer les volumes (reset complet)
docker compose down -v
```

### Image publiée sur GHCR

L'image Docker est publiée automatiquement sur GitHub Container Registry à chaque push sur `main` :

```bash
docker pull ghcr.io/sadiqqidas01-a11y/m-t-o:latest
```

🔗 [Voir l'image sur GHCR](https://github.com/sadiqqidas01-a11y/m-t-o/pkgs/container/m-t-o)

### Variables d'environnement

| Variable | Description | Valeur par défaut |
|----------|-------------|-------------------|
| `OPENWEATHER_API_KEY` | Clé API OpenWeatherMap | `your_api_key_here` (mock activé) |
| `DATABASE_URL` | URL de connexion PostgreSQL | `postgresql://meteo:meteo@db:5432/meteo_db` |
| `PORT` | Port du serveur | `3000` |
| `NODE_ENV` | Environnement | `development` |

---

## ☸️ Kubernetes (Bonus)

Des manifestes Kubernetes sont disponibles dans le dossier `k8s/`.

### Déploiement sur Minikube

```bash
# 1. Démarrer Minikube
minikube start

# 2. Appliquer les manifestes dans l'ordre correct
kubectl apply -f k8s/pvc.yml
kubectl apply -f k8s/configmap.yml
kubectl apply -f k8s/init-sql-configmap.yml
kubectl apply -f k8s/secret.yml
kubectl apply -f k8s/deployment.yml
kubectl apply -f k8s/service.yml

# 3. Vérifier le déploiement
kubectl get pods
kubectl get services

# 4. Accéder à l'application
minikube service meteo-dashboard-service --url
```

### Manifestes inclus

| Fichier | Ressource | Description |
|---------|-----------|-------------|
| `pvc.yml` | PersistentVolumeClaim | Stockage persistant PostgreSQL (1Gi) |
| `configmap.yml` | ConfigMap | Variables de configuration non-sensibles |
| `init-sql-configmap.yml` | ConfigMap | Script SQL d'initialisation de la DB |
| `secret.yml` | Secret | Credentials base64 (DB, API key) |
| `deployment.yml` | Deployment | App (2 réplicas) + PostgreSQL |
| `service.yml` | Service | NodePort (app:30080) + ClusterIP (db) |

> ⚠️ Avant de déployer, remplacer la valeur `openweather-api-key` dans `k8s/secret.yml` par votre clé encodée en base64 : `echo -n 'VOTRE_CLE' | base64`

---

## 📁 Structure du projet

```
météo/
├── .github/workflows/ci-cd.yml    # Pipeline CI/CD GitHub Actions
├── backend/
│   ├── src/
│   │   ├── app.js                 # Configuration Express
│   │   ├── server.js              # Point d'entrée
│   │   ├── config/database.js     # Connexion PostgreSQL
│   │   ├── controllers/           # Logique métier (cities, weather)
│   │   ├── routes/                # Définition des routes API
│   │   ├── services/              # Services (weatherService, cronService)
│   │   └── middleware/            # Middleware Express (errorHandler)
│   ├── tests/
│   │   ├── unit/                  # Tests unitaires (Jest)
│   │   └── integration/           # Tests d'intégration (Supertest)
│   ├── Dockerfile                 # Image Docker multi-stage
│   └── package.json
├── frontend/
│   ├── index.html                 # Page principale
│   ├── css/style.css              # Design system dark mode
│   └── js/                        # Modules JavaScript (api, ui, charts, app)
├── database/init.sql              # Schéma SQL + données initiales
├── k8s/                           # Manifestes Kubernetes
├── docker-compose.yml             # Stack complète (app + db)
├── .env.example                   # Template des variables d'environnement
└── README.md                      # Ce fichier
```

---

## 👥 Auteurs

Ce projet a été réalisé dans le cadre du module **DevOps 2025-2026** (Pr. Soufiane HAMIDA).

- **Étudiant 1** — [@sadiqqidas01-a11y](https://github.com/sadiqqidas01-a11y)
- **Étudiant 2** — *(à compléter : prénom NOM / @github_handle)*

---

## 🤝 Contribution

### Workflow Git

1. Créer une branche feature : `git checkout -b feature/ma-fonctionnalite`
2. Committer avec Conventional Commits : `git commit -m "feat: ajouter nouvelle fonctionnalité"`
3. Pousser la branche : `git push origin feature/ma-fonctionnalite`
4. Créer une Pull Request vers `develop`
5. Après revue par l'autre membre, merger dans `develop`
6. Merger `develop` dans `main` pour la release

### Convention de commits

| Préfixe | Usage |
|---------|-------|
| `feat:` | Nouvelle fonctionnalité |
| `fix:` | Correction de bug |
| `docs:` | Documentation |
| `test:` | Tests |
| `ci:` | Pipeline CI/CD |
| `refactor:` | Refactoring |
| `chore:` | Maintenance |

---

## 📄 Licence

MIT — Projet réalisé dans le cadre du module DevOps 2025-2026.

---

*Données météo fournies par [OpenWeatherMap](https://openweathermap.org/).*
