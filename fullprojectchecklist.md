# ✅ Checklist Projet DevOps 2025-2026
> Pr. Soufiane HAMIDA — Vérification complète avant dépôt final

---

## 📋 0. Administratif & Organisation

- [ ] Le binôme a été déclaré à l'enseignant **dans la première semaine**
- [ ] Le sujet choisi a été communiqué à l'enseignant **dans la première semaine**
- [ ] Le sujet choisi n'est **pas déjà pris par plus d'un autre binôme** dans la promotion
- [ ] Si sujet hors liste → proposition validée par l'enseignant avant la fin de la 1ère semaine
- [ ] Le dépôt est fait sur **Google Classroom** dans la rubrique dédiée (pas par e-mail)
- [ ] Le dépôt est effectué **dans le délai des 4 semaines** affiché sur Classroom
- [ ] La **dernière exécution du pipeline est verte** ✅ au moment du dépôt

---

## 🖥️ 1. Application

### 1.1 Fonctionnalités
- [ ] Toutes les fonctionnalités décrites dans le sujet choisi sont **opérationnelles**
- [ ] L'application possède une **interface utilisateur** OU une **API REST documentée**
- [ ] Les données **persistent dans une base de données** (relationnelle ou NoSQL)
- [ ] La base de données est bien intégrée et les données ne se perdent pas au redémarrage

### 1.2 Fichiers obligatoires
- [ ] Fichier **`README.md`** présent et clair (voir section Rapport)
- [ ] Fichier de **configuration externe** (`.env`, `config.yml`, etc.) présent
- [ ] Fichier de **déclaration des dépendances** présent selon le langage :
  - [ ] Node.js → `package.json`
  - [ ] Python → `requirements.txt`
  - [ ] Java → `pom.xml` ou `build.gradle`
  - [ ] Autre → équivalent adapté

### 1.3 Tests automatisés
- [ ] Au moins **quelques tests** écrits (unitaires et/ou d'intégration)
- [ ] Les tests sont **exécutables en ligne de commande** (ex: `npm test`, `pytest`, `mvn test`)
- [ ] Les tests **passent** (aucun test en échec)
- [ ] Les tests couvrent au moins les fonctionnalités principales de l'application

### 1.4 Qualité du code
- [ ] Le code est **lisible et structuré** (nommage clair, séparation des responsabilités)
- [ ] Un **linter** est configuré et passe sans erreur (ESLint, Flake8, Checkstyle, etc.)
- [ ] Aucun **secret ou credential** en clair dans le code (utiliser des variables d'environnement)
- [ ] Les deux membres du binôme **comprennent et peuvent expliquer** le code

### 1.5 Sources externes
- [ ] Toute reprise de code externe est **citée** (commentaires ou rapport)
- [ ] Aucun plagiat entre binômes

---

## 🌿 2. Git — Gestion de versions

### 2.1 Dépôt
- [ ] Dépôt Git **public** ou **privé avec accès donné à l'enseignant** en lecture
- [ ] Le dépôt est sur la plateforme choisie (GitHub, GitLab, Bitbucket…)
- [ ] Le choix de la plateforme est **justifié dans le rapport**

### 2.2 Structure des branches
- [ ] Branche **`main`** (production) existe
- [ ] Branche **`develop`** (intégration) existe
- [ ] Des branches de fonctionnalités **`feature/*`** ont été créées et utilisées
- [ ] La branche `main` contient uniquement du code stable/testé
- [ ] Les branches `feature/*` sont supprimées ou archivées après fusion (bonne hygiène)

### 2.3 Pull Requests / Merge Requests
- [ ] Les fonctionnalités ont été intégrées via **Pull Requests / Merge Requests**
- [ ] Chaque PR a été **relue par l'autre membre du binôme** (reviewer assigné)
- [ ] Les PR contiennent des **descriptions explicites** de ce qui a été fait
- [ ] Les conflits ont été **résolus proprement** (pas de marqueurs de conflit `<<<<` dans le code)

### 2.4 Commits
- [ ] **Les deux membres** ont des commits visibles dans l'historique
- [ ] La répartition des commits est **équilibrée** entre les deux étudiants
- [ ] Les messages de commits sont **explicites et lisibles**
- [ ] Le format **Conventional Commits** est utilisé (recommandé) : `feat:`, `fix:`, `chore:`, `docs:`, `test:`, etc.
- [ ] Les commits sont **signés du nom de chaque étudiant** (email Git configuré)
- [ ] Pas de commits "wip", "test", "asdfgh" ou sans signification dans la branche `main`

### 2.5 Fichier `.gitignore`
- [ ] Fichier **`.gitignore`** présent et adapté au langage/framework utilisé
- [ ] Les dossiers `node_modules/`, `__pycache__/`, `.env`, `target/` (selon le langage) sont ignorés
- [ ] Les fichiers sensibles (clés API, mots de passe) ne sont **pas trackés**

---

## 🐳 3. Docker — Conteneurisation

### 3.1 Dockerfile
- [ ] Un **`Dockerfile`** est présent à la racine du projet (ou dans un sous-dossier documenté)
- [ ] L'image est **buildable** sans erreur (`docker build .`)
- [ ] Le **multi-stage build** est utilisé (apprécié, fortement recommandé)
- [ ] L'image de base est **appropriée** (image officielle, version épinglée de préférence)
- [ ] Les couches sont **optimisées** (COPY des dépendances avant le code source)
- [ ] Le **port exposé** est correctement défini (`EXPOSE`)
- [ ] Un utilisateur **non-root** est utilisé dans le container (bonne pratique sécurité)
- [ ] Les variables d'environnement sont passées via `ENV` ou au runtime

### 3.2 Docker Compose
- [ ] Un fichier **`docker-compose.yml`** est présent
- [ ] Le fichier décrit **la stack complète** : application + base de données + services annexes
- [ ] L'application démarre en **une seule commande** : `docker compose up`
- [ ] Les **volumes** sont configurés pour la persistance des données de la base
- [ ] Les **variables d'environnement** sont externalisées (fichier `.env` ou `environment:`)
- [ ] Les services définissent des **`depends_on`** pour respecter l'ordre de démarrage
- [ ] Un **`healthcheck`** est défini sur la base de données (optionnel mais apprécié)
- [ ] Les **ports** sont correctement mappés (hôte:container)

### 3.3 Image publiée sur un registre
- [ ] L'image Docker est **publiée** sur un registre (Docker Hub, GHCR, GitLab Registry…)
- [ ] Le **lien vers l'image** est disponible (à fournir dans les livrables)
- [ ] L'image est **à jour** (correspond au dernier build réussi du pipeline)
- [ ] Le tag de l'image est **significatif** (ex: `latest`, numéro de version, SHA du commit)

---

## ⚙️ 4. Pipeline CI/CD

### 4.1 Déclencheurs
- [ ] Le pipeline se déclenche à chaque **push sur la branche `main`**
- [ ] Le pipeline se déclenche à chaque **pull/merge request**
- [ ] (Optionnel) Le pipeline se déclenche aussi sur `develop`

### 4.2 Étapes du pipeline (ordre recommandé)
- [ ] **Étape 1 : Installation des dépendances** (`npm install`, `pip install`, `mvn install`…)
- [ ] **Étape 2 : Linter** (vérification du style de code)
- [ ] **Étape 3 : Tests automatisés** (unitaires et/ou intégration)
- [ ] **Étape 4 : Build de l'image Docker** (`docker build`)
- [ ] **Étape 5 : Publication de l'image** sur le registre (uniquement sur `main` quand pipeline ✅)
- [ ] Chaque étape échoue le pipeline si elle rencontre une erreur (fail-fast)
- [ ] Les étapes sont **lisibles et nommées** dans la configuration du pipeline

### 4.3 Configuration du pipeline
- [ ] Fichier de configuration CI présent dans le dépôt :
  - [ ] GitHub Actions → `.github/workflows/*.yml`
  - [ ] GitLab CI → `.gitlab-ci.yml`
  - [ ] Jenkins → `Jenkinsfile`
  - [ ] Autre → équivalent documenté
- [ ] Les **secrets** (Docker Hub credentials, token de registre) sont stockés dans les **variables d'environnement CI** (pas en clair dans le fichier)
- [ ] Le pipeline est **correctement configuré** pour l'environnement CI (bonne version de Node/Python/Java…)

### 4.4 Badge de build
- [ ] Le **badge de statut du pipeline** (build badge) est affiché dans le `README.md` du projet
- [ ] Le badge est **fonctionnel** et reflète le statut réel du pipeline
- [ ] Le badge pointe vers la branche `main`

### 4.5 Vérification finale
- [ ] La **dernière exécution du pipeline est verte** ✅
- [ ] Un **lien vers une exécution réussie** est disponible (à fournir dans les livrables)
- [ ] L'image publiée automatiquement correspond bien au dernier build réussi

---

## ☸️ 5. Kubernetes (Optionnel — Bonus)

- [ ] Dossier **`k8s/`** présent dans le dépôt
- [ ] Manifeste **`Deployment`** défini (nombre de réplicas, image, ressources)
- [ ] Manifeste **`Service`** défini (exposition du déploiement)
- [ ] **`ConfigMap`** défini pour les variables de configuration non-sensibles
- [ ] **`Secret`** défini pour les données sensibles (mots de passe, tokens)
- [ ] Le déploiement a été **testé sur Minikube** ou un cluster équivalent
- [ ] Des **captures d'écran ou logs** prouvant le bon fonctionnement sont inclus dans le rapport
- [ ] Les manifestes sont **valides** (`kubectl apply` sans erreur)

---

## 📄 6. README du dépôt Git

- [ ] Le README est **clair et complet**
- [ ] Il contient une **description du projet** (sujet choisi, fonctionnalités)
- [ ] Il décrit le **prérequis** (Docker, Docker Compose, etc.)
- [ ] Il explique comment **lancer l'application localement** (`docker compose up`)
- [ ] Il explique comment **lancer les tests**
- [ ] Il contient le **badge de statut du pipeline** CI/CD
- [ ] Il contient le **lien vers l'image Docker** publiée sur le registre
- [ ] Il documente les **variables d'environnement** nécessaires (sans les valeurs sensibles)
- [ ] Il mentionne les **deux auteurs** du projet

---

## 📝 7. Rapport écrit (PDF, 10–20 pages hors annexes)

### 7.1 Forme
- [ ] Le rapport est au **format PDF**
- [ ] Il fait entre **10 et 20 pages** (hors annexes)
- [ ] Il est **rédigé en français**
- [ ] Le nom du fichier respecte le format : `Rapport_DevOps_NomEtudiant1_NomEtudiant2.pdf`

### 7.2 Structure / Plan
- [ ] **Page de garde** : nom de l'établissement, intitulé du module, titre du projet, noms des étudiants, année universitaire (2025-2026)
- [ ] **Introduction** : présentation du sujet choisi et des objectifs
- [ ] **Architecture de l'application** : schéma global, choix techniques, justifications
- [ ] **Mise en œuvre** : structure du code, modèle de données, principales fonctionnalités
- [ ] **Stratégie Git** : workflow adopté, structure des branches, gestion des conflits
- [ ] **Conteneurisation** : explication du Dockerfile et du docker-compose, captures d'écran de l'exécution
- [ ] **Pipeline CI/CD** : description des étapes, captures du pipeline vert ✅, lien vers les exécutions
- [ ] **Kubernetes** (si applicable) : manifestes, captures de déploiement
- [ ] **Difficultés rencontrées** et solutions apportées
- [ ] **Répartition du travail** entre les deux étudiants
- [ ] **Conclusion et perspectives**
- [ ] **Annexes** : extraits de code remarquables, références

### 7.3 Contenu qualité
- [ ] Les **schémas sont pertinents** et lisibles (architecture, flux CI/CD, modèle de données)
- [ ] La **justification du choix de la plateforme Git/CI** est présente
- [ ] Les **captures d'écran du pipeline vert** sont incluses
- [ ] Les **captures d'écran de l'application en fonctionnement** sont incluses
- [ ] Les **captures d'écran Docker Compose** démarrant sont incluses
- [ ] La rédaction est **claire et professionnelle** (pas de fautes grossières, structure logique)

---

## 📦 8. Livrables finaux (à déposer sur Google Classroom)

- [ ] **Rapport PDF** nommé `Rapport_DevOps_NomEtudiant1_NomEtudiant2.pdf` ✅
- [ ] **Lien vers le dépôt Git** (public ou avec accès donné à l'enseignant) ✅
- [ ] **Lien vers l'image Docker** publiée sur le registre ✅
- [ ] **Lien vers une exécution réussie du pipeline CI/CD** ✅
- [ ] Tout est déposé **sur Google Classroom** (pas par e-mail ni autre plateforme)
- [ ] Le dépôt est effectué **avant la date limite** affichée sur Classroom

---

## 🚦 9. Vérifications finales avant soumission

- [ ] `docker compose up` fonctionne **en local sans erreur** depuis zéro
- [ ] Les tests passent **en local** (`npm test`, `pytest`, etc.)
- [ ] Le linter passe **sans erreur**
- [ ] Le pipeline est **vert** sur la dernière exécution
- [ ] L'image Docker est **à jour** sur le registre
- [ ] L'accès au dépôt (si privé) a été **donné à l'enseignant**
- [ ] Les deux membres du binôme peuvent **expliquer le code et les choix techniques**
- [ ] Aucune information sensible (mot de passe, token) n'est commitée dans le dépôt

---

## 🎯 Récapitulatif des critères d'évaluation (par priorité)

| Priorité | Axe | Points clés |
|----------|-----|-------------|
| ⭐⭐⭐⭐⭐ | **Pipeline CI/CD** | Pipeline vert, étapes complètes, publication automatique de l'image |
| ⭐⭐⭐⭐ | **Maîtrise de Git** | Workflow branches, qualité commits, PR/MR, historique lisible |
| ⭐⭐⭐ | **Docker** | Dockerfile optimisé, docker-compose fonctionnel, image publiée |
| ⭐⭐ | **Application** | Fonctionnalités opérationnelles, code propre, tests, persistance |
| ⭐⭐ | **Rapport & Docs** | Clarté, structure, schémas, README complet |
| ⭐ | **Bonus Kubernetes** | Manifestes K8s fonctionnels, démo, traces dans le rapport |

---

*Checklist générée sur la base du sujet officiel — Examen DevOps 2025-2026, Pr. Soufiane HAMIDA*