# Design — Projet Météo Dashboard : Complétion 100%

## Vue d'ensemble

Ce document décrit les décisions de design pour chaque correction et ajout nécessaire. Les changements sont organisés par domaine et restent non-destructifs : aucune fonctionnalité existante n'est modifiée, seuls des fichiers de configuration, de documentation et d'infrastructure sont ajustés.

---

## 1. Pipeline CI/CD — Nettoyage (REQ-1)

### Problème actuel
```yaml
env:
  DOCKER_IMAGE: ${{ secrets.DOCKERHUB_USERNAME }}/meteo-dashboard  # ← jamais utilisé
```
Cette variable globale référence un secret Docker Hub qui n'est pas utilisé. Le pipeline publie sur GHCR via `GITHUB_TOKEN` automatique. La variable crée de la confusion et peut faire échouer le pipeline si le secret n'est pas configuré.

### Solution
Supprimer la section `env:` globale du fichier `ci-cd.yml`. Le job `docker` utilise déjà `${{ github.repository }}` pour construire le nom de l'image GHCR dynamiquement via le step `Set up lowercased and sanitized image name`. Aucune autre modification n'est nécessaire.

### Fichier modifié
- `.github/workflows/ci-cd.yml` — suppression des lignes 14-15 (`env: DOCKER_IMAGE`)

---

## 2. Kubernetes — Fichiers manquants et corrections (REQ-2)

### 2.1 ConfigMap `meteo-init-sql` manquant

**Problème :** `deployment.yml` monte un volume `init-sql` depuis un ConfigMap `meteo-init-sql` qui n'existe pas.

**Solution :** Créer `k8s/init-sql-configmap.yml` contenant le SQL d'initialisation. Le contenu de `database/init.sql` est intégré dans le ConfigMap sous la clé `init.sql`. Kubernetes monte ce fichier dans `/docker-entrypoint-initdb.d/` du container PostgreSQL.

```
k8s/init-sql-configmap.yml
  → ConfigMap: meteo-init-sql
  → data.init.sql: <contenu de database/init.sql>
```

### 2.2 PVC dans un fichier dédié

**Problème :** Le `PersistentVolumeClaim` est défini dans `service.yml`, ce qui mélange deux types de ressources.

**Solution :** Créer `k8s/pvc.yml` avec uniquement le PVC `postgres-pvc`, et retirer le PVC de `service.yml`.

### 2.3 Ordre d'application K8s

**Ordre correct pour `kubectl apply` :**
1. `pvc.yml` — stockage d'abord
2. `configmap.yml` — config non-sensible
3. `init-sql-configmap.yml` — script SQL
4. `secret.yml` — données sensibles
5. `deployment.yml` — workloads (dépendent des ConfigMaps et Secrets)
6. `service.yml` — exposition réseau

### Fichiers créés/modifiés
- `k8s/init-sql-configmap.yml` — nouveau fichier
- `k8s/pvc.yml` — nouveau fichier (extrait de service.yml)
- `k8s/service.yml` — suppression du bloc PVC

---

## 3. README — Complétion (REQ-3)

### Placeholders à remplacer

| Placeholder | Valeur cible |
|-------------|-------------|
| `YOUR_USERNAME` | Username GitHub réel (ex: `sadiqqidas01-a11y`) |
| `YOUR_DOCKERHUB/meteo-dashboard` | URL GHCR réelle (ex: `ghcr.io/sadiqqidas01-a11y/m-t-o`) |
| Badge CI/CD URL | URL GitHub Actions réelle |

### Sections à ajouter/modifier

**Section Auteurs** (nouvelle, en bas du README avant Licence) :
```markdown
## 👥 Auteurs
- **Prénom NOM** — [@github_handle](https://github.com/handle)
- **Prénom NOM** — [@github_handle](https://github.com/handle)
```

**Section Image Docker** (mise à jour) :
- Remplacer les références Docker Hub par GHCR
- Ajouter la commande `docker pull ghcr.io/<username>/<repo>:latest`

**Section Secrets GitHub** (mise à jour) :
- Retirer `DOCKERHUB_USERNAME` et `DOCKERHUB_TOKEN` du tableau (non utilisés)
- Garder uniquement `OPENWEATHER_API_KEY` (optionnel, mock utilisé si absent)

**Lien pipeline** :
- Ajouter un lien direct vers une exécution réussie dans la section CI/CD

### Fichier modifié
- `README.md` — remplacement des placeholders + ajout section Auteurs + mise à jour sections Docker et CI/CD

---

## 4. Git — Workflow de branches (REQ-4)

### Stratégie de branches à mettre en place (ou à vérifier)

```
main ←── develop ←── feature/docker-setup
                 ←── feature/ci-cd-pipeline
                 ←── feature/k8s-manifests
                 ←── feature/readme-completion
                 ←── feature/tests
```

### Convention de commits Conventional Commits

Format : `<type>(<scope>): <description>`

Types utilisés dans ce projet :
- `feat:` — nouvelle fonctionnalité
- `fix:` — correction de bug
- `docs:` — documentation (README, rapport)
- `ci:` — pipeline CI/CD
- `test:` — tests
- `chore:` — maintenance (dépendances, config)
- `k8s:` ou `infra:` — manifestes Kubernetes

### Pull Requests

Chaque PR doit avoir :
- Un titre descriptif (ex: "feat: add K8s init-sql ConfigMap")
- Une description expliquant le changement
- Un reviewer assigné (l'autre membre du binôme)
- Les tests passants avant merge

---

## 5. Rapport PDF — Structure détaillée (REQ-5)

### Plan du rapport (15 pages estimées)

```
Page de garde (1 page)
  - Établissement
  - Module : DevOps 2025-2026
  - Titre : Météo Dashboard — Tableau de bord météo en temps réel
  - Noms des deux étudiants
  - Année universitaire 2025-2026

Table des matières (1 page)

1. Introduction (1 page)
   - Présentation du sujet
   - Objectifs DevOps
   - Technologies choisies

2. Architecture de l'application (2 pages)
   - Schéma global (ASCII art ou diagramme)
   - Choix techniques justifiés
   - Modèle de données (tables cities + weather_records)

3. Mise en œuvre (2 pages)
   - Structure du code (MVC)
   - Fonctionnalités principales
   - Données mock vs API réelle

4. Stratégie Git (1-2 pages)
   - Workflow branches (main/develop/feature/*)
   - Convention Conventional Commits
   - Gestion des Pull Requests
   - Justification du choix GitHub

5. Conteneurisation Docker (2 pages)
   - Dockerfile multi-stage expliqué
   - docker-compose.yml expliqué
   - Captures d'écran : docker compose up, dashboard

6. Pipeline CI/CD (2 pages)
   - Description des 5 étapes
   - Captures d'écran : pipeline vert GitHub Actions
   - Lien vers exécution réussie

7. Kubernetes (Bonus) (1-2 pages)
   - Manifestes expliqués (Deployment, Service, ConfigMap, Secret, PVC)
   - Captures d'écran : kubectl get pods, kubectl get services
   - Accès via NodePort

8. Difficultés rencontrées (1 page)
   - Problème 1 + solution
   - Problème 2 + solution

9. Répartition du travail (0.5 page)
   - Tableau : Étudiant 1 / Étudiant 2 / Commun

10. Conclusion et perspectives (0.5 page)

Annexes
   - Extrait Dockerfile commenté
   - Extrait ci-cd.yml commenté
   - Schéma SQL complet
```

### Format et style
- Police : Arial ou Times New Roman, 11pt
- Marges : 2.5cm
- En-tête : titre du projet + noms
- Pied de page : numéro de page
- Code : police monospace (Courier New ou équivalent), fond gris clair
- Schémas : clairs, légendés, en noir et blanc ou couleur sobre

### Captures d'écran obligatoires
1. Dashboard météo en fonctionnement (navigateur)
2. `docker compose up` dans le terminal (services démarrés)
3. Pipeline GitHub Actions vert (vue liste des jobs)
4. Détail d'un job du pipeline (steps verts)
5. `kubectl get pods` (pods Running)
6. `kubectl get services` (services listés)
7. Application accessible via Minikube (`minikube service meteo-dashboard-service --url`)

---

## 6. Livrables finaux (REQ-6)

### Checklist de dépôt sur Google Classroom

| Livrable | Format | Où |
|----------|--------|-----|
| Rapport PDF | `Rapport_DevOps_NomEtudiant1_NomEtudiant2.pdf` | Google Classroom |
| Lien dépôt Git | URL GitHub | Google Classroom (commentaire ou champ dédié) |
| Lien image Docker | `ghcr.io/<username>/<repo>:latest` | Google Classroom |
| Lien pipeline réussi | URL GitHub Actions run | Google Classroom |

---

## 7. Vérifications finales (REQ-7)

### Checklist technique avant soumission

```bash
# 1. Tests locaux
cd backend && npm test          # → 0 failures
cd backend && npm run lint      # → 0 errors

# 2. Docker local
docker compose up -d            # → services démarrés
curl http://localhost:3000/api/health  # → {"status":"ok",...}
docker compose down

# 3. Pipeline
# → Vérifier sur GitHub Actions que le dernier run sur main est vert

# 4. Image GHCR
# → Vérifier sur ghcr.io que l'image est présente et à jour

# 5. README
# → Vérifier que tous les liens sont fonctionnels (badge, image, pipeline)
```

---

## Résumé des fichiers à créer/modifier

| Action | Fichier | Type de changement |
|--------|---------|-------------------|
| Modifier | `.github/workflows/ci-cd.yml` | Supprimer `env: DOCKER_IMAGE` |
| Créer | `k8s/init-sql-configmap.yml` | Nouveau ConfigMap K8s |
| Créer | `k8s/pvc.yml` | Nouveau fichier PVC |
| Modifier | `k8s/service.yml` | Supprimer le bloc PVC |
| Modifier | `README.md` | Placeholders + Auteurs + GHCR + liens |
| Créer | `Rapport_DevOps_*.pdf` | Rapport PDF (hors code) |
| Vérifier | GitHub | Branches, commits, PRs |
| Vérifier | Google Classroom | Dépôt des livrables |
