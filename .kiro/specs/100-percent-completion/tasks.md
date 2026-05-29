# Implementation Plan: Météo Dashboard — Complétion 100%

## Overview

Toutes les corrections et ajouts nécessaires pour atteindre 100% de la checklist DevOps 2025-2026. Les tâches 1–4 sont déjà complétées. Les tâches 5–8 couvrent le workflow Git, le rapport PDF, les livrables Classroom, et les vérifications finales.

## Tasks

- [x] 1. Nettoyer le pipeline CI/CD — Supprimer `env: DOCKER_IMAGE` inutilisé dans `.github/workflows/ci-cd.yml`
- [x] 2. Créer le ConfigMap K8s `meteo-init-sql` — Nouveau fichier `k8s/init-sql-configmap.yml` avec le script SQL
- [x] 3. Extraire le PVC dans un fichier dédié — Créer `k8s/pvc.yml`, retirer le PVC de `k8s/service.yml`
- [x] 4. Compléter le README — Remplacer placeholders, ajouter section Auteurs, corriger liens GHCR
- [ ] 5. Mettre en place le workflow Git sur le dépôt distant (branches, commits, PRs)
- [ ] 6. Rédiger et produire le rapport PDF (10–20 pages, toutes sections requises)
- [ ] 7. Déposer les livrables sur Google Classroom
- [ ] 8. Vérifications finales de bout en bout

## Task Dependency Graph

```
1 ──┐
2 ──┤
3 ──┤──▶ 5 ──▶ 8
4 ──┘         ▲
              │
         6 ───┤
         7 ───┘
```

Tasks 1–4 sont indépendantes et déjà complétées.
Task 5 doit être faite avant 8 (commits propres avant vérification finale).
Tasks 6 et 7 sont indépendantes mais 7 dépend de 6 (rapport PDF requis pour Classroom).

## Notes

### Tâches 1–4 (DONE — implémentées automatiquement)
- `.github/workflows/ci-cd.yml` : section `env: DOCKER_IMAGE` supprimée
- `k8s/init-sql-configmap.yml` : créé avec le SQL complet
- `k8s/pvc.yml` : créé, PVC retiré de `service.yml`
- `README.md` : tous les placeholders remplacés, section Auteurs ajoutée, GHCR référencé

### Task 5 — Workflow Git (ACTION MANUELLE sur GitHub)

Commandes à exécuter dans le terminal depuis la racine du projet :

```bash
# S'assurer d'être sur main avec les dernières modifications
git status
git add .github/workflows/ci-cd.yml k8s/init-sql-configmap.yml k8s/pvc.yml k8s/service.yml README.md
git commit -m "ci: remove unused DOCKER_IMAGE env variable"

# Créer la branche develop si elle n'existe pas
git checkout -b develop 2>/dev/null || git checkout develop
git merge main

# Créer une branche feature pour les corrections K8s
git checkout -b feature/fix-k8s-manifests
git add k8s/init-sql-configmap.yml k8s/pvc.yml k8s/service.yml
git commit -m "k8s: add missing init-sql ConfigMap and extract PVC to dedicated file"
git push origin feature/fix-k8s-manifests
# → Créer PR sur GitHub vers develop, assigner l'autre membre comme reviewer, merger

# Créer une branche feature pour le README
git checkout develop
git checkout -b feature/complete-readme
git add README.md
git commit -m "docs: replace placeholders, add authors section, update GHCR links"
git push origin feature/complete-readme
# → Créer PR sur GitHub vers develop, assigner reviewer, merger

# Créer une branche feature pour le pipeline
git checkout develop
git checkout -b feature/fix-pipeline-cleanup
git add .github/workflows/ci-cd.yml
git commit -m "ci: remove unused DOCKER_IMAGE global env variable"
git push origin feature/fix-pipeline-cleanup
# → Créer PR sur GitHub vers develop, assigner reviewer, merger

# Merger develop dans main via PR sur GitHub
git checkout develop
git push origin develop
# → Créer PR develop → main sur GitHub, merger
```

Vérifications après :
- `git log --all --format="%an" | sort | uniq` → doit montrer les deux noms
- Sur GitHub : onglet Pull Requests → au moins 3 PRs fermées avec descriptions
- Sur GitHub : onglet Branches → `develop` visible

### Task 6 — Rapport PDF (ACTION MANUELLE — rédaction)

Nom du fichier : `Rapport_DevOps_NomEtudiant1_NomEtudiant2.pdf`

Plan complet (15 pages estimées) :

**Page de garde**
- Établissement, Module DevOps 2025-2026, Pr. Soufiane HAMIDA
- Titre : Météo Dashboard — Tableau de bord météo en temps réel
- Noms des deux étudiants, Année 2025-2026

**1. Introduction** (~1 page)
- Sujet : application météo avec historique PostgreSQL
- Objectifs DevOps : conteneurisation, CI/CD, orchestration K8s
- Stack : Node.js 20, Express, PostgreSQL 16, Docker, GitHub Actions

**2. Architecture** (~2 pages)
- Schéma : Frontend → Express API → PostgreSQL + Cron → OpenWeatherMap
- Justification Node.js (async, léger), PostgreSQL (relationnel, historique), Alpine (image légère)
- Justification GitHub : GitHub Actions natif, GHCR gratuit, collaboration

**3. Mise en œuvre** (~2 pages)
- Structure MVC : controllers / routes / services / middleware / config
- Modèle de données : tables `cities` et `weather_records` avec FK CASCADE
- Fonctionnalités : météo actuelle, historique 7j (cron 30min), prévisions 5j, CRUD villes
- Mode mock : fonctionne sans clé API réelle

**4. Stratégie Git** (~1-2 pages)
- Workflow : main ← develop ← feature/*
- Conventional Commits : feat, fix, docs, ci, test, chore
- Processus PR : création, review par l'autre membre, merge
- Justification GitHub vs GitLab

**5. Conteneurisation Docker** (~2 pages)
- Dockerfile multi-stage : stage deps (npm ci) + stage production (non-root, healthcheck)
- docker-compose.yml : healthcheck DB, depends_on conditionnel, volumes pgdata
- Captures : `docker compose up`, dashboard sur http://localhost:3000

**6. Pipeline CI/CD** (~2 pages)
- 5 étapes : Install → Lint → Tests unitaires → Tests intégration → Build+Push GHCR
- Service PostgreSQL dans le job CI, GITHUB_TOKEN pour GHCR
- Captures : pipeline vert (vue jobs + détail steps)
- Lien vers exécution réussie

**7. Kubernetes Bonus** (~1-2 pages)
- Manifestes : Deployment (2 réplicas + probes), Service (NodePort 30080), ConfigMap, Secret, PVC
- Captures : `kubectl get pods` (Running), `kubectl get services`, app via Minikube

**8. Difficultés rencontrées** (~1 page)
- Ordre démarrage Docker → solution depends_on service_healthy
- ConfigMap K8s manquant → solution init-sql-configmap.yml
- Tests intégration sans DB → solution mock Jest + service PostgreSQL CI

**9. Répartition du travail** (~0.5 page)
- Tableau : Tâche | Étudiant 1 | Étudiant 2 | Commun

**10. Conclusion** (~0.5 page)
- Compétences DevOps acquises
- Perspectives : Helm, Prometheus/Grafana, CD cluster réel

**Annexes**
- Dockerfile commenté, ci-cd.yml commenté, init.sql complet

Captures d'écran obligatoires (7 minimum) :
1. Dashboard météo dans le navigateur
2. `docker compose up` dans le terminal
3. Pipeline GitHub Actions — vue liste des jobs (verts)
4. Pipeline GitHub Actions — détail d'un job (steps verts)
5. `kubectl get pods` (STATUS: Running)
6. `kubectl get services`
7. Application via `minikube service --url`

### Task 7 — Livrables Google Classroom (ACTION MANUELLE)

Déposer dans la rubrique dédiée sur Google Classroom (pas par e-mail) :

| # | Livrable | Format |
|---|----------|--------|
| 1 | Rapport PDF | `Rapport_DevOps_NomEtudiant1_NomEtudiant2.pdf` |
| 2 | Lien dépôt Git | `https://github.com/sadiqqidas01-a11y/m-t-o` |
| 3 | Lien image Docker | `ghcr.io/sadiqqidas01-a11y/m-t-o:latest` |
| 4 | Lien pipeline réussi | `https://github.com/sadiqqidas01-a11y/m-t-o/actions/runs/<ID>` |

Si le dépôt est privé : donner accès en lecture à l'enseignant avant la date limite.

### Task 8 — Vérifications finales (CHECKLIST TECHNIQUE)

Exécuter dans l'ordre avant soumission :

```bash
# 1. Tests
cd "C:\Users\hp\Desktop\météo\backend"
npm test          # → 0 failures
npm run lint      # → 0 errors

# 2. Docker
cd "C:\Users\hp\Desktop\météo"
docker compose up -d
# Attendre 15s puis :
curl http://localhost:3000/api/health
# → {"status":"ok",...}
docker compose down

# 3. K8s (si Minikube disponible)
minikube start
kubectl apply -f k8s/pvc.yml
kubectl apply -f k8s/configmap.yml
kubectl apply -f k8s/init-sql-configmap.yml
kubectl apply -f k8s/secret.yml
kubectl apply -f k8s/deployment.yml
kubectl apply -f k8s/service.yml
kubectl get pods     # → tous Running
kubectl get services
minikube service meteo-dashboard-service --url
```

Vérifications GitHub :
- Dernière exécution pipeline sur `main` → verte ✅
- Image GHCR → présente et récente
- Badge README → affiche "passing"
- Aucun placeholder restant dans le README
