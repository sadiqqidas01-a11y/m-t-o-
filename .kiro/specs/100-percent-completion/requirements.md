# Requirements — Projet Météo Dashboard : Complétion 100%

## Introduction

Le projet Météo Dashboard est techniquement solide (code, Docker, tests, pipeline CI/CD de base), mais plusieurs livrables obligatoires sont manquants ou incomplets selon la checklist officielle DevOps 2025-2026 du Pr. Soufiane HAMIDA. Ce spec couvre l'ensemble des corrections et ajouts nécessaires pour atteindre 100% de la checklist.

Les gaps identifiés se répartissent en 5 domaines :
1. Corrections de code/config (pipeline, K8s, README)
2. Complétion du README
3. Création du rapport PDF (structure + contenu)
4. Vérifications Git (branches, commits, PRs)
5. Livrables finaux (Classroom, liens)

---

## Requirements

### REQ-1 — Nettoyage et cohérence du pipeline CI/CD

**User story :** En tant qu'évaluateur, je veux que le pipeline soit propre, sans variables inutilisées, et cohérent avec le registre d'images réellement utilisé.

**Acceptance criteria :**

1. La variable globale `DOCKER_IMAGE` référençant `secrets.DOCKERHUB_USERNAME` est supprimée du fichier `.github/workflows/ci-cd.yml` car elle n'est jamais utilisée (le pipeline publie sur GHCR avec `GITHUB_TOKEN`).
2. Le pipeline ne référence aucun secret inexistant ou inutilisé.
3. Le pipeline reste fonctionnel : lint → tests unitaires → tests intégration → build Docker → push GHCR sur `main`.
4. Chaque job et chaque step conserve son nom lisible.
5. Le pipeline se déclenche sur push `main`/`develop` et sur pull_request vers `main`/`develop`.

---

### REQ-2 — Correction des manifestes Kubernetes

**User story :** En tant qu'évaluateur, je veux pouvoir exécuter `kubectl apply -f k8s/` sans erreur sur un cluster Minikube.

**Acceptance criteria :**

1. Un fichier `k8s/init-sql-configmap.yml` est créé contenant le contenu de `database/init.sql` dans un ConfigMap nommé `meteo-init-sql`, résolvant la référence manquante dans `deployment.yml`.
2. Le fichier `k8s/secret.yml` contient un commentaire clair indiquant que `openweather-api-key` doit être remplacé par une vraie valeur base64 avant déploiement (la valeur placeholder actuelle `YOUR_API_KEY_HERE` est documentée comme telle).
3. Le PVC (`postgres-pvc`) est déplacé dans un fichier dédié `k8s/pvc.yml` et retiré de `k8s/service.yml`.
4. Le README contient une section K8s mise à jour avec l'ordre correct d'application : `kubectl apply -f k8s/pvc.yml -f k8s/configmap.yml -f k8s/init-sql-configmap.yml -f k8s/secret.yml -f k8s/deployment.yml -f k8s/service.yml`.
5. L'image dans `deployment.yml` correspond bien à l'image publiée par le pipeline CI/CD (même registry GHCR, même nom de dépôt).

---

### REQ-3 — Complétion du README

**User story :** En tant qu'évaluateur, je veux un README complet avec des liens fonctionnels, les noms des auteurs, et un badge CI/CD qui affiche le vrai statut du pipeline.

**Acceptance criteria :**

1. Le badge CI/CD dans le README pointe vers le vrai dépôt GitHub (pas `YOUR_USERNAME`) et est fonctionnel.
2. Le lien vers l'image Docker dans le README pointe vers GHCR (cohérent avec le pipeline) avec l'URL réelle.
3. Une section **Auteurs** est ajoutée au README mentionnant les deux membres du binôme (noms complets et/ou GitHub handles).
4. Le README contient un lien vers une exécution réussie du pipeline CI/CD (URL GitHub Actions).
5. La section Docker du README est mise à jour pour mentionner GHCR au lieu de Docker Hub.
6. Le tableau des secrets GitHub dans le README est mis à jour : `DOCKERHUB_USERNAME` et `DOCKERHUB_TOKEN` sont retirés (non utilisés), seul `OPENWEATHER_API_KEY` reste optionnel.

---

### REQ-4 — Vérifications Git (branches, commits, PRs)

**User story :** En tant qu'évaluateur, je veux voir un historique Git propre avec les deux membres actifs, des branches feature, et des Pull Requests documentées.

**Acceptance criteria :**

1. La branche `develop` existe sur le dépôt distant.
2. Au moins 3 branches `feature/*` ont été créées, utilisées, et fusionnées via Pull Request (ex: `feature/docker-setup`, `feature/ci-cd-pipeline`, `feature/k8s-manifests`).
3. Les deux membres du binôme ont des commits visibles dans l'historique (`git log --all --oneline` montre les deux auteurs).
4. Les messages de commits suivent le format Conventional Commits (`feat:`, `fix:`, `docs:`, `ci:`, `test:`, `chore:`).
5. Aucun commit avec message "wip", "test", "asdfgh" ou vide n'est présent sur `main`.
6. Au moins 2 Pull Requests sont visibles sur GitHub avec des descriptions explicites et un reviewer assigné.

---

### REQ-5 — Rapport écrit PDF (10–20 pages)

**User story :** En tant qu'évaluateur, je veux recevoir un rapport PDF structuré de 10 à 20 pages documentant toutes les décisions techniques du projet.

**Acceptance criteria :**

1. Le rapport est au format PDF, nommé `Rapport_DevOps_NomEtudiant1_NomEtudiant2.pdf`.
2. Il fait entre 10 et 20 pages hors annexes.
3. Il est rédigé en français.
4. Il contient une **page de garde** avec : nom de l'établissement, intitulé du module (DevOps), titre du projet (Météo Dashboard), noms des deux étudiants, année universitaire 2025-2026.
5. Il contient une **introduction** présentant le sujet (tableau de bord météo) et les objectifs DevOps.
6. Il contient une section **Architecture** avec un schéma global (Frontend → Backend → PostgreSQL → OpenWeatherMap API) et les justifications des choix techniques (Node.js, PostgreSQL, Express).
7. Il contient une section **Mise en œuvre** décrivant la structure du code (MVC), le modèle de données (tables `cities` et `weather_records`), et les fonctionnalités principales.
8. Il contient une section **Stratégie Git** décrivant le workflow (main/develop/feature), les conventions de commits, et la gestion des PRs.
9. Il contient une section **Conteneurisation** expliquant le Dockerfile (multi-stage, non-root, healthcheck) et le docker-compose, avec captures d'écran de `docker compose up`.
10. Il contient une section **Pipeline CI/CD** décrivant les 5 étapes (install → lint → test → build → push), avec captures d'écran d'une exécution verte sur GitHub Actions.
11. Il contient une section **Kubernetes** décrivant les manifestes (Deployment, Service, ConfigMap, Secret, PVC) avec captures d'écran de `kubectl get pods` et `kubectl get services` sur Minikube.
12. Il contient une section **Difficultés rencontrées** avec au moins 2 problèmes réels rencontrés et leurs solutions.
13. Il contient une section **Répartition du travail** indiquant clairement qui a fait quoi.
14. Il contient une **conclusion** et des perspectives d'amélioration.
15. Il contient des **annexes** avec des extraits de code remarquables (Dockerfile, pipeline YAML, schéma SQL).
16. La justification du choix de GitHub comme plateforme Git est présente.
17. Les captures d'écran de l'application en fonctionnement (dashboard météo) sont incluses.

---

### REQ-6 — Livrables finaux sur Google Classroom

**User story :** En tant qu'évaluateur, je veux trouver tous les livrables sur Google Classroom avant la date limite.

**Acceptance criteria :**

1. Le rapport PDF est déposé sur Google Classroom dans la rubrique dédiée.
2. Le lien vers le dépôt Git public (ou avec accès enseignant) est fourni.
3. Le lien vers l'image Docker sur GHCR est fourni (format : `ghcr.io/<username>/<repo>:latest`).
4. Le lien vers une exécution réussie du pipeline CI/CD est fourni (URL GitHub Actions).
5. Le dépôt est accessible en lecture par l'enseignant.
6. Tout est déposé avant la date limite affichée sur Classroom.

---

### REQ-7 — Vérifications finales de fonctionnement

**User story :** En tant qu'évaluateur, je veux pouvoir lancer le projet depuis zéro et tout fonctionne.

**Acceptance criteria :**

1. `docker compose up` depuis la racine du projet démarre l'application sans erreur.
2. `npm test` depuis `backend/` exécute tous les tests et ils passent (0 échec).
3. `npm run lint` depuis `backend/` passe sans erreur.
4. Le pipeline GitHub Actions est vert sur la dernière exécution de `main`.
5. L'image GHCR est à jour et correspond au dernier commit de `main`.
6. Le dashboard est accessible sur `http://localhost:3000` après `docker compose up`.
