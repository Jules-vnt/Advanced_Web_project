# TASKS – Fin du projet (répartition au 3 décembre 2026)

> **À l'agent Claude qui lit ce fichier :** ton humain est l'un des trois membres ci-dessous.
> Demande-lui son prénom s'il ne l'a pas dit, puis travaille **uniquement sur sa section**.
> Lis d'abord les « Règles communes ». Ne touche pas aux tâches des autres : si une tâche
> dépend d'un autre membre, utilise le contrat d'interface décrit ici et passe à la suite.

## Échéances (cours Adv WebProg + OO UML)

| Date | Ce qui est attendu |
|---|---|
| **03/12** (aujourd'hui) | Mail au prof : TODO list par développeur (= ce fichier). Diagramme de composants **par membre** + diagramme de classes (fait). |
| **07/12** lun. | Consultation Teams (si besoin). **Objectif interne : tout le CRUD branché sur la BD.** |
| **09/12** mer. | Démo : « ready as much as possible ». Diagrammes **mis à jour pour coller au code réel**. |
| **14/12** lun. | Consultation Teams. **Objectif interne : auth, autorisation et page stats terminées, mergées sur `main`.** |
| **17/12** jeu. | **Examen** : PDF final avec tous les diagrammes + Gantt réel ; chacun explique ses routes et son code, et doit savoir étendre le projet en direct. |

Pour une bonne note, le prof veut de la **logique métier au-delà du CRUD** (pages avec VIEW / GROUP BY / JOIN) et de l'**authentification et de l'autorisation**.

---

## État actuel (03/12, soir)

- **Tout le code est sur `main`** : CRUD des 4 entités sur MySQL (Hadi : centres + points, Jules : types de déchets + collectes), authentification et rôles, tournée du chauffeur (Amadéo), page Statistiques sur 4 VIEW SQL (Hadi).
- Documentation : diagrammes de composants des 3 membres, diagrammes membres d'Amadéo à jour, Gantt réel, PDF global régénéré (`docs/project_documents.pdf`, 21 pages), README avec toutes les routes et leur rôle.
- **Reste à faire** : les cases non cochées ci-dessous (surtout les diagrammes de Jules et Hadi pour le 09/12 et le diagramme de classes), puis la préparation de l'examen.
- Après un `git pull`, rechargez la base : `mysql -u root -p < data/recycling.sql` (nouvelles collectes d'octobre à décembre + VIEW).

---

## Règles communes (pour tous les agents)

1. **Étape 0 (faite)** : `feature/hadi-crud` est mergé dans `main`. Partez **toujours** du `main` à jour : `git checkout main && git pull`, puis créez votre branche.
2. **Une branche par tâche**, nommée comme indiqué ci-dessous. Faites des petits commits au format `feat: ...` / `fix: ...` / `docs: ...`. Le commit doit être **fait par le membre** (son nom git), pas par « Claude », car la note est individuelle. Fusionnez `main` dans votre branche souvent.
3. **Copiez le modèle existant** (`treatmentCenterRepository.js` + `treatmentCenterController.js` + `sqlErrors.js` de la branche hadi-crud) :
   - `repositories/xxxRepository.js` : uniquement du SQL avec `pool.query` et des requêtes **paramétrées** (`?`), jamais de concaténation de chaînes.
   - `controllers/xxxController.js` : un `express.Router()`, la validation des entrées, les codes HTTP (200/201/204/400/404/409) et `sendDbError` dans les `catch`.
   - Une seule ligne ajoutée dans `server.js` : `app.use('/api/xxx', xxxController)`.
4. **Code simple et commenté en anglais.** Le membre doit pouvoir l'expliquer seul à l'examen. Pas de nouvelle librairie (ORM, Vuex/Pinia, lib de graphes...) sans accord de l'équipe. Après chaque tâche, **explique le code à ton humain** : le parcours d'une requête, de la vue au controller, au repository puis à MySQL.
5. **Fichiers partagés, risque de conflit** : `server.js`, `router/index.js`, `AppNavbar.vue`, `api.js`, `data/recycling.sql`. N'y ajoutez que vos lignes, sans reformater le reste. Seul Hadi modifie `recycling.sql`, et uniquement en ajoutant ses VIEW **à la fin**.
6. **Tester avant de pousser** : `mysql -u root -p < data/recycling.sql`, `npm start` côté serveur, `npm run serve` côté front, puis cliquer sur chaque bouton (liste, détail, création, modification, suppression, y compris la suppression bloquée par une FK).
7. **Contrat d'autorisation** (codé par Amadéo, à utiliser par tous) :
   ```js
   const { requireLogin, requireRole } = require('../middleware/auth')
   router.post('/', requireRole('manager'), ...)      // manager only
   router.patch('/:id/status', requireLogin, ...)     // any logged-in user
   ```
   Règle : **GET public** (les visiteurs n'ont pas de compte), **POST/PUT/DELETE réservés au `manager`**, changement de statut d'une collecte possible pour un `driver` ou un `manager`. `middleware/auth.js` est sur `main` : mettez-le directement sur vos routes d'écriture. Côté front, les boutons New/Edit/Delete et les pages `/new` `/edit` sont déjà réservés aux managers (`ItemActions.vue`, `router/index.js`), et chaque nouveau bouton « New » doit avoir `v-if="canEdit"` comme dans `TreatmentCentersView.vue`.
8. À la fin de chaque tâche, cochez-la dans ce fichier (dans la même PR/branche).

---

## 👤 Jules Venot – CRUD Waste types + Collections (use case UC-A « Plan a collection », manager)

### J1 – API `waste-types` · branche `feature/waste-types-api` · avant le 07/12
- [x] `repositories/wasteTypeRepository.js` : `findAll`, `findById`, `create`, `update`, `remove` sur `waste_type`.
- [x] `controllers/wasteTypeController.js` : `GET /`, `GET /:id`, `POST /`, `PUT /:id`, `DELETE /:id`. Validation : `label` obligatoire, `category` dans l'ENUM (voir `src/enums/wasteCategories.js`), `price_per_ton` ≥ 0, `color_code` au format `#RRGGBB`. Une suppression bloquée par `collection_waste` (RESTRICT) doit renvoyer 409.
- [x] Ligne `app.use('/api/waste-types', ...)` dans `server.js`.
- [x] Front : `WasteTypesView`, `WasteTypeView` et `WasteTypeFormView` utilisent `wasteTypesApi` au lieu du JSON (copier `TreatmentCenter*View.vue`).

### J2 – API `collections` + quantités de déchets · branche `feature/collections-api` · avant le 07/12
- [x] `repositories/collectionRepository.js` :
  - `findAll` avec **JOIN** sur `collection_point` et `treatment_center` pour renvoyer `point_name` et `center_name`, plus le total en kg (`LEFT JOIN collection_waste ... GROUP BY collection_id`).
  - `findById` : la collecte **et** un tableau `wastes` (lignes de `collection_waste` jointes à `waste_type` : `waste_type_id`, `label`, `quantity_kg`, `is_sorted`).
  - `create` / `update` : la collecte et ses lignes `wastes` dans **une transaction** (`pool.getConnection()`, `beginTransaction`, suppression puis réinsertion des lignes de `collection_waste`, `commit` / `rollback`).
  - `remove` : les lignes de `collection_waste` partent en cascade.
- [x] `controllers/collectionController.js` : `GET /`, `GET /:id`, `POST /`, `PUT /:id`, `DELETE /:id`. Validation : `point_id` et `center_id` obligatoires, `collection_date` est une date, `status` dans l'ENUM (`src/enums/collectionStatuses.js`), `quantity_kg` > 0. Une FK inexistante renvoie 400.
- [x] Front : `CollectionsView`, `CollectionView` et `CollectionFormView` utilisent `collectionsApi`. Le formulaire charge les listes déroulantes points / centres / types de déchets depuis l'API et permet d'ajouter ou retirer des lignes de déchets.
- [x] **Ne pas coder** `PATCH /:id/status` : c'est la tâche A3 d'Amadéo, qui l'ajoutera dans ton controller.

### J3 – Diagrammes · branche `docs/diagrams-jules`
- [x] **03/12** : diagramme de composants de Jules (vue `Collection*View` → `api.js` → `collectionController` → `collectionRepository` → MySQL), en PDF dans `docs/diagrams/component_jules_venot.pdf`.
- [ ] **09/12** : mettre à jour ses wireframe / activité / séquence (`docs/diagrams/src/jules_*.mmd`) pour qu'ils collent aux vraies routes et vues. À corriger :
  - `jules_sequence.mmd` appelle `isDriverBooked(driver, date)` et renvoie un **409 « driver already booked »** (flux 5b) : ce n'est pas dans le code. Soit on l'enlève, soit Jules le code.
  - `jules_activity.mmd` a la branche « yes (5b) → driver already booked » : même chose.
  - Ajouter ce que fait vraiment le serveur : validation (`validate` + `validateWastes`), `requireRole('manager')`, transaction `create`/`update` avec les lignes `wastes`.
  - Régénérer `member_jules_venot.pdf` (`docs/diagrams/src/export_pdf.py`).
- [ ] **Avant le 17/12** : relire ce qu'Amadéo a ajouté dans **tes** fichiers, car on peut t'interroger dessus :
  - `wasteTypeController.js` et `collectionController.js` : `requireRole('manager')` sur POST / PUT / DELETE (ta branche partait d'avant `middleware/auth.js`).
  - `collectionController.js` : `validateWastes()` extrait de ton `validate()`, `GET /mine` (placé avant `/:id`), `PATCH /:id/status` avec la table `NEXT_STATUS` des transitions.
  - `collectionRepository.js` : `findByDriver(driverName)` et `setStatus(id, status, wastes)` (statut + lignes de déchets dans une transaction).

---

## 👤 Hadi Daccache – Logique métier : VIEW SQL + page Statistiques

*(Le CRUD treatment centers / collection points est fait et mergé dans `main`.)*

### H1 – VIEW SQL · branche `feature/stats` · avant le 09/12
Ajouter **à la fin** de `data/recycling.sql` (avec `DROP VIEW IF EXISTS` avant chaque `CREATE VIEW`) :
- [x] `v_waste_by_type` : pour chaque type de déchet, le nombre de collectes et le total en kg et en tonnes (JOIN `collection_waste` + `waste_type`, collectes `completed` uniquement, `GROUP BY`).
- [x] `v_center_load` : pour chaque centre, les tonnes reçues, la `capacity_tons` et le % d'utilisation (JOIN `collection` + `collection_waste`, `GROUP BY center_id`).
- [x] `v_recycling_rate` : pour chaque centre (ou ville), le % de kg recyclables et triés par rapport au total (`SUM(CASE WHEN wt.is_recyclable AND cw.is_sorted THEN cw.quantity_kg ELSE 0 END) / SUM(cw.quantity_kg)`).
- [x] `v_monthly_collections` : le nombre de collectes et les kg par mois (`DATE_FORMAT(collection_date,'%Y-%m')`).
- [x] Bonus métier : estimation du revenu par type (`kg/1000 * price_per_ton`).

### H2 – API stats · même branche
- [x] `repositories/statsRepository.js` : un `SELECT * FROM v_...` par vue, avec un filtre optionnel `?city=` ou `?from=&to=` (paramétré).
- [x] `controllers/statsController.js` : `GET /api/stats/waste-by-type`, `/center-load`, `/recycling-rate`, `/monthly`. Lecture seule et publique.
- [x] Ajouter dans `api.js` : `export const statsApi = { wasteByType: () => request('/api/stats/waste-by-type'), ... }`.

### H3 – Page Statistiques (front) · même branche
- [x] `src/views/StatsView.vue` + route `/stats` + lien « Statistics » dans `AppNavbar.vue`.
- [x] Afficher des cartes de chiffres clés (tonnes totales, taux de recyclage global, nombre de collectes), puis un tableau par vue. Barres de progression Bootstrap pour le % d'utilisation des centres (pas de lib de graphes).
- [x] Bonus : dans `TreatmentCenterView`, afficher la charge et le taux de recyclage du centre (`/api/stats/center-load?center_id=`).

### H4 – Diagrammes · branche `docs/diagrams-hadi`
- [ ] Après `git pull`, recharger `data/recycling.sql` : les 14 nouvelles collectes (oct. à déc.) **changent les chiffres** de la page Statistiques et de `TreatmentCenterView`. Vérifier que tout s'affiche bien.
- [ ] **09/12** : ajouter la partie stats au diagramme de composants de Hadi (`StatsView` → `statsApi` → `statsController` → `statsRepository` → les 4 VIEW).
- [ ] **09/12** : mettre à jour ses wireframe / activité / séquence (`hadi_*.mmd`) pour qu'ils collent au code. Par exemple, l'activité vérifie « Chosen center is_active? », alors que `collectionPointController` ne le vérifie pas : soit on l'enlève, soit Hadi le code. Régénérer `member_hadi_daccache.pdf`.
- [ ] **09/12** : refaire le **diagramme de classes** (`class_diagram_recycling.pdf`) selon le découpage réel du code :
  - il n'y a **pas** de `collectionWasteController` : les lignes de déchets passent par `collectionController` / `collectionRepository` ;
  - ajouter `statsController`, `statsRepository` et les 4 VIEW, `authController`, `userRepository`, `utils/passport.js`, `middleware/auth.js` (`requireLogin`, `requireRole`) ;
  - mettre les vraies méthodes des repositories (`findAll`, `findById`, `create`, `update`, `remove`, `findByDriver`, `setStatus`, ...).

---

## 👤 Amadéo Berthelot – Merges, Auth, Autorisation, use case UC-B (driver), documentation finale

### A0 – Aujourd'hui (03/12), avant que les autres commencent
- [x] Merger `origin/feature/hadi-crud` dans `main` (fait le 03/12).
- [x] Merger `origin/docs/project-documents-update` et supprimer le doublon `docs/diagrams/Documents de projet.pdf` (garder `docs/project_documents.pdf`, généré par `docs/build_documents.py`).
- [ ] Envoyer le mail au prof avec la TODO par développeur (ce fichier).
- [ ] Prévenir Jules et Hadi : `git pull`, puis recharger la base (`mysql -u root -p < data/recycling.sql`), puis lire leur section de ce fichier.
- [x] Diagramme de composants d'Amadéo → `docs/diagrams/component_amadeo_berthelot.pdf`.

### A1 – Authentification · branche `feature/auth` · avant le 09/12
- [x] Serveur : `repositories/userRepository.js` (`getByUsername`, `getById`, ne jamais renvoyer `password_hash` au client).
- [x] `utils/passport.js` : `LocalStrategy` avec `bcrypt.compare` et `serializeUser`/`deserializeUser` sur `user_id` ; refuser si `is_active = false`.
- [x] `server.js` : `express-session` (secret dans `.env` → `SESSION_SECRET`, à ajouter à `.env.example`), `passport.initialize()`, `passport.session()`, `cors({ origin: <url du front>, credentials: true })`.
- [x] `controllers/authController.js` : `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` (renvoie `{ user_id, username, full_name, role }` ou 401).
- [x] Front : `credentials: 'include'` dans `request()` de `api.js` ; `src/services/auth.js` avec un état réactif simple (`Vue.reactive` / `ref`) qui contient `user` ; `LoginView` appelle l'API et affiche l'erreur ; `LogoutView` ; nom et rôle de l'utilisateur dans `AppNavbar`.

### A2 – Autorisation · même branche
- [x] `middleware/auth.js` : `requireLogin` (401) et `requireRole(...roles)` (403), selon le contrat des Règles communes.
- [x] Appliqué sur toutes les routes d'écriture (treatment centers, collection points, waste types, collections) ; pour waste types et collections, ajouté par Amadéo au merge, car ces branches partaient d'avant `middleware/auth.js`.
- [x] Front : `router.beforeEach` : toute route qui finit par `/new` ou `/edit` est réservée au manager, qui redirige vers `/login` ; masquer les boutons Edit/Delete/New pour un visiteur ou un driver (`ItemActions.vue`).

### A3 – UC-B « Carry out a collection round » (driver) · branche `feature/driver-round` · après J2
- [x] Serveur : `PATCH /api/collections/:id/status` (`requireLogin`) avec transitions autorisées `planned → in_progress → completed`, et `cancelled` pour un manager seulement (sinon 400/403). `GET /api/collections/mine` : collectes dont `driver_name = full_name` de l'utilisateur connecté, triées par date.
- [x] Front : `MyRoundView.vue` (route `/my-round`, driver) qui liste les collectes du jour avec des boutons « Start » / « Complete » et la saisie des kg par type au moment de terminer. Les lignes s'appellent `wastes`, comme dans l'API de Jules. Données de test : Marc Dupont (`mdupont`) a 2 tournées prévues le 03/12.

### A4 – Documentation finale · branche `docs/final` · avant le 17/12
- [x] **09/12** : mettre à jour ses wireframe / activité / séquence (`amadeo_*.mmd`) pour l'auth et le driver round.
- [x] **Gantt réel** (obligatoire pour l'examen) : basé sur les vraies responsabilités et dates de ce fichier et de `git log`.
- [x] Ajouter tous les nouveaux PDF dans `SECTIONS` de `docs/build_documents.py` (composants ×3, classes, Gantt réel), relancer, vérifier le sommaire.
- [x] README : routes de l'API (tableau méthode / URL / rôle), comptes de test, comment lancer.
- [ ] **Entre le 09/12 et le 17/12**, une fois les diagrammes de Jules et Hadi à jour : relancer `docs/build_documents.py`, relire le PDF final en entier (sommaire, pages coupées) et ajouter les dernières tâches (diagrammes du 09/12, préparation) au Gantt réel (`docs/diagrams/src/gantt_actual.html`, écrit à la main à partir de `git log`).

---

## Avant l'examen (17/12) : tout le monde
- [ ] `main` contient tout ; une install neuve (SQL → serveur → front) fonctionne en suivant le README. *(Vérifié le 03/12 pour le code ; à refaire après les derniers diagrammes.)*
- [ ] Chacun sait expliquer **ses** routes et le parcours d'une requête, et sait ajouter un champ ou une route en direct (s'entraîner : ajouter une colonne à une table et la faire apparaître jusqu'au formulaire).
- [ ] Chacun sait expliquer sa VIEW / JOIN / GROUP BY, la session, le hash bcrypt et la différence entre 401 et 403.
