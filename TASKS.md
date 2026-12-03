# TASKS – Fin du projet (mis à jour le 3 décembre 2026 au soir)

> **À l'agent Claude qui lit ce fichier :** ton humain est l'un des trois membres ci-dessous.
> Demande-lui son prénom s'il ne l'a pas dit. Ensuite :
> 1. fais avec lui la section **0. Démarrage** si ce n'est pas déjà fait ;
> 2. fais **sa** section, tâche par tâche et dans l'ordre. Chaque tâche dit quoi lire, quoi changer, comment vérifier et comment commiter ;
> 3. quand une tâche contient une **Décision**, pose la question une seule fois à ton humain et propose l'option recommandée ;
> 4. après chaque tâche, **explique le code ou le diagramme à ton humain** (il sera interrogé seul à l'examen), coche la case dans ce fichier et commite ce fichier avec la tâche ;
> 5. ne touche pas aux tâches des autres membres.
>
> Le code est décrit dans `README.md` (toutes les routes, qui a le droit, comment lancer).

## Échéances

| Date | Ce qui est attendu |
|---|---|
| ~~03/12~~ | Mail au prof avec la TODO par développeur ; diagramme de composants par membre ; diagramme de classes. |
| **07/12** lun. | Consultation Teams (si besoin). |
| **09/12** mer. | Démo « ready as much as possible ». **Diagrammes mis à jour pour coller au code réel.** |
| **14/12** lun. | Consultation Teams. Objectif interne : tout est mergé sur `main`, PDF final régénéré. |
| **17/12** jeu. | **Examen** : PDF final avec tous les diagrammes et le Gantt réel. Chacun explique ses routes et son code, et doit savoir étendre le projet en direct. |

Le prof veut de la **logique métier au-delà du CRUD** et de l'**authentification avec autorisation**.

## État au 03/12 au soir

- **Tout le code est sur `main` et testé** :
  - CRUD des 4 entités sur MySQL : Hadi (centres de traitement et points de collecte), Jules (types de déchets et collectes, avec les lignes de déchets en transaction) ;
  - authentification et rôles, tournée du chauffeur `/my-round` (Amadéo) ;
  - page Statistiques sur 4 VIEW SQL (Hadi).
- **Documentation** :
  - diagrammes de composants des 3 membres ;
  - diagrammes membres des 3 membres à jour, diagramme de classes refait par Hadi ;
  - Gantt réel ;
  - PDF global `docs/project_documents.pdf` (21 pages) ;
  - README complet.
- **Reste à faire** : voir le tableau de conformité ci-dessous et les cases non cochées de chaque membre.
- **Mise à jour du 03/12, 16 h** :
  - Jules a fait J4 et J5 ; Hadi a fait H5 à H9.
  - Le projet a ensuite été comparé aux supports du prof (planning v6, slides UML, layering et git). Les écarts sont dans le tableau ci-dessous et dans les nouvelles tâches J7 à J10, H9b à H12, A7 à A10.

## Conformité aux consignes du prof (vérifiée le 03/12)

Sources : planning `ESSCA_EFREI_Budapest_SzaboZs_2026Fall-v6.pdf`, slides `oo_04a_UML` (diagrammes), `oo_01_solid_layering_orm` (couches), `oo_02_git` (git).

| Exigence du prof | État | Tâche |
|---|---|---|
| SQL complet (drop, create, insert) + JSON factices, au moins 10 lignes par table importante | ✅ | – |
| Au moins **5 champs non-clé** par table importante | ❌ `collection` n'en a que 4 (`collection_date`, `vehicle_plate`, `driver_name`, `status`) | A9 |
| `.gitignore`, README (membres, sujet), au moins 2 commits par membre, plusieurs branches | ✅ | – |
| Front et back connectés, CRUD complet, authentification (bcrypt) et autorisation | ✅ | – |
| Logique métier au-delà du CRUD (pages avec VIEW / GROUP BY / JOIN) | ✅ stats (Hadi), tournée (Amadéo), règles 4a / 5a / 5b (Jules) | – |
| *« NO LOGIC, NO SQL IN THE SERVERSIDE CONTROLLERS »* : repository = SQL, **logic** = règles métier et autorisation, controller = HTTP | ⚠️ pas de SQL dans les controllers, mais toute la validation et les règles métier y sont | A8, J7, H10 |
| Git : `main` ne contient **que des merges** `--no-ff`, au minimum `main` + `develop`, pas de rebase, pas de github.com, branches par fonctionnalité, un commit = une seule chose | ❌ 31 commits directs sur `main`, pas de `develop`, 6 commits faits sur github.com en septembre | règles 1 à 3, A7 |
| 1 **use case par membre** | ⚠️ UC-A (Jules) et UC-B (Amadéo) existent, rien pour Hadi | H11 |
| Wireframe, activité, séquence et composants par membre | ✅ les 3 membres sont à jour avec le code | – |
| Wireframes : **transitions** entre écrans (quel bouton ouvre quelle page) | ⚠️ partiel | règle 8 |
| Diagramme de classes : **toutes** les classes, y compris **tous les objets JS** (chaque composant Vue avec ses données et méthodes, router, App, utils, controllers, `server.js`, bcrypt...), des classes futures, et **au moins un exemple de chaque relation** (dépendance, association, agrégation, composition, héritage) | ⚠️ refait par Hadi (modèle, VIEW, serveur, `api.js` et `auth.js`), mais il manque les composants Vue, `server.js`, les objets centraux, les classes futures, et l'agrégation, la composition et l'héritage | H9b, J9 |
| Diagrammes mis à jour selon le code réel (09/12) | ✅ use case global, UC-A, UC-B, structure des tables et vue ER refaits d'après le code (A10). ⚠️ 7a côté serveur (J8), diagrammes de Jules et Hadi après J7 / H10 | J8, J10, H12 |
| PDF unique avec **du texte, pas seulement des images** | ✅ use cases et BD avec du texte (A10). ⚠️ `project_documents.pdf` à régénérer après les derniers merges de Jules et Hadi | règle 8, A6 |
| Gantt réel (*« who worked where »*) | ✅ à jour au 03/12, à compléter en fin de projet | A6 |

---

## 0. Démarrage, à faire une fois par chacun après ce `git pull`

- [ ] **Code** : `git checkout main && git pull`, puis `git checkout develop && git pull`. **On travaille maintenant à partir de `develop`** (voir la règle 1).
- [ ] **Dépendances serveur** : `cd webapp_serverside && npm install`. L'auth utilise `passport-local`, `express-session` et `bcrypt` : elles sont dans `package.json` depuis le début, mais peut-être pas encore installées chez toi.
- [ ] **`webapp_serverside/.env`** : ajouter deux lignes. Sans `SESSION_SECRET`, le serveur refuse de démarrer. Voir `.env.example`.
  ```
  SESSION_SECRET=<texte aléatoire : node -e "console.log(require('crypto').randomBytes(32).toString('hex'))">
  CLIENT_URL=http://localhost:8080
  ```
- [ ] **Front** : `cd webapp_clientside && npm install`.
- [ ] **Base** : recharger avec `mysql -u root -p < data/recycling.sql`. Le script contient 14 nouvelles collectes d'octobre à décembre, les comptes utilisateurs et les 4 VIEW.
- [ ] **Vérifier** : `npm start` (serveur, port 9000), `npm run serve` (front, port 8080). Le mot de passe de tous les comptes est `password123`.
  - En `jvenot` (manager) : les boutons New/Edit/Delete apparaissent.
  - En `mdupont` (chauffeur) : la page « My round » montre 2 tournées prévues le 03/12.
  - Déconnecté : tout est visible en lecture seule.
- [ ] **Outils pour les diagrammes** : Python 3, Google Chrome, puis `pip install playwright pypdf`. Si `uv` est installé, on peut aussi préfixer les commandes par `uv run --no-project --with playwright --with pypdf`.

## Règles communes (pour tous les agents)

1. **Branches** (règles du prof, slides `oo_02_git`) :
   - Le prof ne regarde que `main`, qui ne doit contenir **que des commits de merge** (*« it should have NO non-merge commits »*). **Personne ne commite directement sur `main` ni sur `develop`.**
   - Une branche par tâche, créée depuis `develop` à jour, et nommée **par fonctionnalité**, pas par personne : le nom indiqué dans la tâche (`feature/...`, `docs/...`).
   - **Jamais de `rebase`**, jamais de fast-forward, jamais de modification depuis le site github.com.
   - Les erreurs passées (31 commits directs sur `main`, 6 commits faits sur github.com) ne peuvent pas être corrigées sans réécrire l'historique, ce qui est interdit : on applique les règles à partir de maintenant.
2. **Commits** :
   - Faits **au nom du membre** : vérifier avec `git config user.name`.
   - **Sans** ligne `Co-Authored-By: Claude`, et jamais au nom de Claude ou d'un autre membre. C'est une décision d'équipe, car la note est individuelle.
   - Format : `feat: ...`, `fix: ...` ou `docs: ...`.
   - **Un commit = une seule chose** (*« If you have to put the word "and" or "also" in your summary, you need to split it up »*). Si le message contient « and », « + » ou « ; », faire deux commits.
3. **Merge**, une fois la tâche testée, **dans `develop`** :
   ```
   git checkout develop && git pull && git merge --no-ff <branche> && git push
   ```
   - En cas de conflit sur un fichier d'un autre membre, garder les deux versions et lui demander.
   - **Seul Amadéo** merge `develop` dans `main`, à chaque jalon (09/12, 14/12, 17/12) : `git checkout main && git pull && git merge --no-ff develop && git push`.
4. **Code** :
   - Simple et commenté en anglais : le membre doit pouvoir l'expliquer seul.
   - Pas de nouvelle librairie.
   - Requêtes SQL **paramétrées** (`?`) uniquement.
   - **Trois couches côté serveur** (slide 46 de `oo_01` : *« NO LOGIC, NO SQL IN THE SERVERSIDE CONTROLLERS!!! »*) :
     - `repositories/xxxRepository.js` : uniquement du SQL ;
     - `logic/xxxLogic.js` : la validation, les règles métier et les vérifications du type « c'est bien ta tournée ». En cas de refus, on lance `throw new BusinessError(400 | 403 | 404 | 409, 'message')` (`utils/businessError.js`, voir A8) ;
     - `controllers/xxxController.js` : uniquement HTTP. Lire `req`, appeler **une** fonction de la logique, renvoyer le code HTTP, et `sendError(res, err, 'xxx')` dans le `catch`.

     Tant qu'une entité n'est pas passée à `logic/` (J7, H10), on garde l'ancien style.
   - Vue : `data` / `methods` / `created`, erreurs dans `<div class="alert alert-danger">`.
5. **Fichiers partagés** (`server.js`, `router/index.js`, `AppNavbar.vue`, `api.js`, `data/recycling.sql`, `ItemActions.vue`) : n'y ajouter que vos lignes, sans reformater le reste.
6. **Autorisation** (`middleware/auth.js`) :
   - toute nouvelle route d'écriture prend `requireRole('manager')` ;
   - non connecté → 401, mauvais rôle → 403 ;
   - côté front, tout nouveau bouton d'écriture a `v-if="canEdit"`.
7. **Tester avant de merger** :
   - serveur : `npm start`, sans erreur ;
   - front : `npm run lint` et `npm run build`, sans erreur ;
   - cliquer sur chaque bouton concerné ;
   - pour une route protégée, en ligne de commande :
     ```
     curl -s -c /tmp/c.txt -H 'Content-Type: application/json' -d '{"username":"jvenot","password":"password123"}' http://localhost:9000/api/auth/login
     curl -s -b /tmp/c.txt -H 'Content-Type: application/json' -d '{ ... }' http://localhost:9000/api/collections
     ```
8. **Diagrammes membres** :
   - **Fichiers** :
     - `docs/diagrams/src/member_<prenom_nom>.html` contient 3 pages : le wireframe (HTML), puis l'activité et la séquence (Mermaid). **Le PDF est généré à partir des blocs `<pre class="mermaid">` de ce fichier.**
     - `docs/diagrams/src/<prenom>_activity.mmd` et `<prenom>_sequence.mmd` sont les sources lisibles. Y appliquer les mêmes changements, pour que les deux restent identiques.
   - **Modèle à copier** : ceux d'Amadéo (`member_amadeo_berthelot.html`, `amadeo_*.mmd`), déjà alignés sur le code.
   - **Exporter** :
     ```
     python3 docs/diagrams/src/export_pdf.py docs/diagrams/src/member_<prenom_nom>.html docs/diagrams/member_<prenom_nom>.pdf
     ```
   - **Ouvrir le PDF et le regarder** : pas de texte coupé ni de page qui déborde. Si un libellé est coupé, le raccourcir ou ajouter un `<br/>`.
   - **Ne pas commiter `docs/project_documents.pdf`** : Amadéo le régénère à la fin. Sinon, conflits binaires garantis.
   - Un diagramme doit utiliser les **vrais noms** du code : fonctions, routes, codes HTTP, messages d'erreur.
   - **Chaque page a un titre et quelques lignes de texte** qui expliquent ce qu'elle montre : le prof veut *« some text too, not only images »*.
   - **Wireframe** : il doit être rattaché à un processus (use case ou activité) et lister ses **transitions**, c'est-à-dire quel bouton ou lien ouvre quelle page. Exemple : « Save → retour à la liste », « Delete → confirmation puis liste ».
   - **Séquence** : une fois la couche `logic/` en place (A8, J7, H10), ajouter le participant `xxxLogic` entre le controller et le repository.

---

## 👤 Jules Venot

### J4 – Règles métier du formulaire de collecte · branche `feature/collection-rules` · avant le 09/12
Les diagrammes de Jules (UC-A « Plan a collection ») décrivent 3 règles que le code ne fait pas encore :
- **4a** : le centre est pré-sélectionné à partir du point choisi ; si le point n'a pas de centre, un message s'affiche ;
- **5a** : une date dans le passé est refusée ;
- **5b** : si le chauffeur a déjà une tournée ce jour-là, un avertissement s'affiche et le manager confirme ou change de chauffeur.

- [x] **Décision** (Claude : demande à Jules) : **option A choisie le 03/12**.
  - **A, recommandée** : coder les 3 règles. C'est de la logique métier en plus pour la note de Jules (environ 40 lignes), et ses diagrammes changent peu.
  - **B** : ne rien coder et retirer ces flux des diagrammes en J5. Dans ce cas, cocher J4 avec la mention « option B ».
- [x] *(Option A)* **5b, serveur**, dans `repositories/collectionRepository.js` : ajouter
  ```js
  // true if this driver already has a (not cancelled) round that day
  async isDriverBooked(driverName, date) {
    const [rows] = await pool.query(
      `SELECT COUNT(*) AS n FROM collection
       WHERE driver_name = ? AND collection_date = ? AND status <> 'cancelled'`,
      [driverName, date]
    )
    return rows[0].n > 0
  },
  ```
  Puis dans `controllers/collectionController.js`, route `POST /` uniquement, après `validate()` : si `req.body.driver_name` est rempli, que `req.body.force` n'est pas `true` et que `isDriverBooked` renvoie `true`, répondre `409 { error: 'This driver already has a round that day' }`.
  > Données de test : `mdupont` a 2 tournées le 2026-12-03. C'est le cas « le manager a confirmé », donc c'est normal. Pour tester le 409, créer une collecte `Marc Dupont` le 2026-12-03.
- [x] *(Option A)* **5b, front**, dans `views/CollectionFormView.vue` :
  - Si l'enregistrement renvoie une erreur avec `err.status === 409` (`api.js` met le code HTTP dans `err.status`), afficher à la place de l'erreur un avertissement jaune (`alert alert-warning`) avec deux boutons :
    - « Save anyway » renvoie le même formulaire avec `force: true` ;
    - « Choose another driver » ferme l'avertissement.
  - Le tester dans le navigateur.
- [x] *(Option A)* **5a** :
  - **Serveur** : dans `POST /` uniquement (on peut modifier une ancienne collecte), refuser une date passée avec `400 { error: 'The date cannot be in the past' }`. La comparaison se fait sur les chaînes `YYYY-MM-DD` : `c.collection_date < new Date().toISOString().slice(0, 10)`.
  - **Front** : ajouter `:min="today"` sur le champ date, seulement en création.
- [x] *(Option A)* **4a, front**, dans `views/CollectionFormView.vue` :
  - Quand le point change et que le centre est vide, pré-sélectionner `point.center_id`.
  - Si le point n'a pas de centre, afficher sous le champ « This point has no treatment center: choose one ».
  - La liste des centres n'affiche que les centres actifs (`is_active`), plus le centre déjà choisi en modification.
- [x] *(Option A)* **README** : ajouter le 409 « driver already booked » dans le paragraphe des erreurs.
- [x] *(Option A)* **Tester et merger** :
  - créer une collecte normale ;
  - créer une collecte à une date passée : 400 ;
  - créer une collecte pour un chauffeur déjà pris : 409, puis « Save anyway » : 201 ;
  - choisir un point sans centre : le message s'affiche ;
  - `npm run lint` et `npm run build`, puis merger.

### J5 – Diagrammes membres à jour · branche `docs/diagrams-jules` · **avant le 09/12**
Fichiers : `docs/diagrams/src/member_jules_venot.html`, `jules_activity.mmd`, `jules_sequence.mmd`. Voir la règle 8.

- [x] **Séquence** « Save a new collection ». À corriger :
  - `isDriverBooked(driver, date)` : à garder seulement avec l'option A, au nouvel emplacement ;
  - `insertCollection` → le vrai nom est `create` ;
  - « date ≥ today » : seulement avec l'option A.

  Le vrai parcours à dessiner :
  1. `CollectionFormView` appelle `collectionsApi.create(form)` dans `api.js` (fetch `POST /api/collections`, cookie de session envoyé).
  2. `requireRole('manager')` : 401 si non connecté, 403 si chauffeur.
  3. `collectionController` : `validate()`, qui appelle `validateWastes()`. En cas d'erreur : 400 `{ error }`.
  4. *(Option A)* `isDriverBooked`, puis 409 si `force` n'est pas `true`.
  5. `collectionRepository.create(c)`, en **une transaction** :
     - `pool.getConnection()`, puis `beginTransaction` ;
     - `INSERT INTO collection` ;
     - `insertWastes`, qui insère une ligne `collection_waste` par déchet ;
     - `commit`, ou `rollback` en cas d'erreur.
  6. `findById(id)`, puis `201 Created` avec la collecte et ses `wastes`, puis redirection vers la fiche.
  7. Un point ou un centre inexistant donne une erreur de FK, transformée en 400 par `sendDbError`.
- [x] **Activité** « Plan a collection » :
  - Avec l'option A : garder 4a, 5a et 5b, en vérifiant que les libellés correspondent aux vrais messages.
  - Avec l'option B : retirer 4a, 5a et 5b.
  - Dans les deux cas, ajouter le flux « erreur de validation → message en haut du formulaire ».
- [x] **Wireframe** : le comparer à la vraie page `/collections/new`, avec la section « Waste collected » et ses lignes ajout/retrait, et le corriger.
- [x] **Exporter** `member_jules_venot.pdf`, le relire, commiter `docs: Jules member diagrams updated to the implementation`, merger.

### J6 – Comprendre ce qu'Amadéo a ajouté dans les fichiers de Jules · avant le 17/12
Claude : montre chaque point à Jules, puis demande-lui de te le réexpliquer avec ses mots.
- [ ] `wasteTypeController.js` et `collectionController.js` : `requireRole('manager')` sur POST / PUT / DELETE. La branche de Jules partait d'avant `middleware/auth.js`.
- [ ] `collectionController.js` :
  - `validateWastes()` est extrait de `validate()`, car `PATCH /:id/status` l'utilise aussi ;
  - `GET /mine` est déclaré **avant** `/:id`, sinon Express lirait « mine » comme un id ;
  - `PATCH /:id/status` utilise la table `NEXT_STATUS` des transitions (`planned → in_progress → completed`), et l'annulation est réservée au manager.
- [ ] `collectionRepository.js` :
  - `findByDriver(driverName)` : JOIN point / centre, `SUM` des kg, `GROUP BY` ;
  - `setStatus(id, status, wastes)` : le statut et les lignes de déchets en une transaction.

### J7 – Couche logique pour les types de déchets et les collectes · branche `feature/collection-logic` · après A8, avant le 14/12
Le prof interdit la logique dans les controllers. Modèle à copier : `logic/roundLogic.js` (A8).
- [ ] `logic/wasteTypeLogic.js` : `validate()` (déplacé depuis le controller), puis `list()`, `get(id)`, `create(body)`, `update(id, body)`, `remove(id)`. Chaque fonction appelle `wasteTypeRepository` et lance `BusinessError(400 / 404, ...)` en cas de refus.
- [ ] `logic/collectionLogic.js` (A8 y aura déjà mis `validateWastes`) :
  - déplacer `validate()` et `STATUSES` ;
  - y mettre les règles 5a (date passée → 400) et 5b (`isDriverBooked` → 409 sauf `force`) ;
  - fonctions `list()`, `get(id)`, `create(body)`, `update(id, body)`, `remove(id)`.
- [ ] `controllers/wasteTypeController.js` et `collectionController.js` : chaque route devient de la forme
  ```js
  router.post('/', requireRole('manager'), async (req, res) => {
    try {
      res.status(201).json(await collectionLogic.create(req.body))
    } catch (err) {
      sendError(res, err, 'collection')
    }
  })
  ```
- [ ] **Tester** : mêmes réponses qu'avant (curl : 400, 404, 409, 201, 204), `npm start` sans erreur.
- [ ] **Diagrammes** : ajouter `collectionLogic` dans la séquence (entre le controller et le repository) et dans le diagramme de composants de Jules, puis réexporter les deux PDF.

### J8 – Règle 7a du use case UC-A · même branche que J7
La page UC-A (« Plan a collection ») dit en **7a** : *« The selected center is inactive: the collection is rejected »*. Le front n'affiche plus que les centres actifs (4a), mais le serveur accepte encore un centre inactif.
- [ ] Dans `collectionLogic.create` et `update` : `treatmentCenterRepository.getById(center_id)` ; s'il est inactif, lancer `BusinessError(400, 'This treatment center is closed')`. Tester en curl.

### J9 – Diagramme de classes, côté client (Vue) · branche `docs/class-diagram-client` · avant le 09/12
Le prof veut *« ALL js objects too »*. Hadi fait le modèle et le serveur (H9), Jules fait le front, dans un fichier séparé pour éviter les conflits.
- [ ] `docs/diagrams/src/class_diagram_client.html`, en Mermaid `classDiagram` (même gabarit que H9) → `docs/diagrams/class_diagram_client.pdf`.
- [ ] **Une classe par fichier `.vue`** de `src/views/` et `src/components/`, plus `App.vue`, `main.js`, `router/index.js`, `services/api.js` (`request`, `crud`, `xxxApi`), `services/auth.js`, `sections.js` et `enums/*`.
  - Attributs : `props`, tout ce que renvoie `data()` et les `computed`.
  - Méthodes : `methods` et les hooks utilisés (`created`, `mounted`...).
- [ ] **Relations** :
  - composition : `App` ◆ `AppNavbar` ;
  - dépendance : chaque vue ..> `api.js` ;
  - association : vue → `router` ;
  - pour l'héritage : chaque composant étend `ComponentOptions` de Vue.
- [ ] Quelques lignes de texte et la légende des couleurs par membre. Amadéo ajoute le PDF à `build_documents.py` (A6).

### J10 – Transitions du wireframe · avec J7 ou J9
- [ ] Dans `member_jules_venot.html` (page wireframe), lister les transitions : « New collection » ouvre le formulaire, Submit (201) ouvre la fiche, Cancel ramène à la liste, « Save anyway »... Puis réexporter le PDF.

---

## 👤 Hadi Daccache

### H5 – Vérifier les statistiques avec les nouvelles données · 5 minutes
- [x] Après le démarrage (section 0), ouvrir `/stats` et la fiche d'un centre (`/treatment-centers/1`). Les chiffres ont changé, car il y a 14 collectes de plus. Vérifier que tout s'affiche, sans pourcentage absurde ni ligne vide.

### H6 – Règle « centre actif » pour les points de collecte · branche `feature/point-rules` · avant le 09/12
Le diagramme d'activité de Hadi vérifie « Chosen center is_active? » avant d'enregistrer un point, mais `collectionPointController` ne le vérifie pas.
- [x] **Décision** (Claude : demande à Hadi) :
  - **A, recommandée** : coder la règle (environ 10 lignes, et un peu de logique métier en plus) ;
  - **B** : la retirer du diagramme en H7.
- [x] *(Option A)* **Serveur**, dans `controllers/collectionPointController.js`, routes `POST /` et `PUT /:id` : si `req.body.center_id` est rempli, appeler `treatmentCenterRepository.getById(center_id)`.
  - Centre introuvable : `400 { error: 'Unknown treatment center' }`.
  - Centre trouvé mais `!is_active` : `400 { error: 'This treatment center is closed' }`.
- [x] *(Option A)* **Front**, dans `views/CollectionPointFormView.vue` : la liste déroulante ne montre que les centres actifs, plus le centre déjà choisi en modification.
- [x] *(Option A)* **Tester et merger** :
  - mettre un centre inactif (`is_active = 0` via son formulaire) ;
  - essayer d'y rattacher un point en curl : 400 ;
  - `npm run lint`, puis merger.

### H7 – Diagrammes membres à jour · branche `docs/diagrams-hadi` · **avant le 09/12**
Fichiers : `docs/diagrams/src/member_hadi_daccache.html`, `hadi_activity.mmd`, `hadi_sequence.mmd`. Voir la règle 8.
- [x] **Séquence** « Edit a treatment center ». À corriger :
  - `updateOne` → le vrai nom est `treatmentCenterRepository.update(id, c)` ;
  - ajouter l'étape `requireRole('manager')` (401 / 403) avant le controller ;
  - le 400 renvoie **un seul** message `{ error: 'The name is required' }`, pas une liste. Le front l'affiche dans l'alerte rouge en haut du formulaire, pas sous chaque champ ;
  - le front n'a pas de fonction `validate()` : il n'y a que les attributs `required` du HTML, la vraie validation est faite par le serveur ;
  - après l'UPDATE, le controller rappelle `getById` et renvoie le centre (200).
- [x] **Activité** « Add or edit a collection point » :
  - « Chosen center is_active? » : à garder avec l'option A, à retirer avec l'option B ;
  - les erreurs s'affichent dans l'alerte en haut du formulaire (pas « under the field ») ;
  - la confirmation de suppression affiche le message générique de `ItemActions.vue` : `Delete <name>? This cannot be undone.` La suppression d'un point supprime bien ses collectes (`ON DELETE CASCADE`), mais la boîte de dialogue ne le dit pas ;
  - vérifier aussi les autres libellés.
- [x] **Wireframe** : le comparer aux vraies pages `/collection-points/new` et `/treatment-centers/:id/edit`, et le corriger.
- [x] **Exporter** `member_hadi_daccache.pdf`, le relire, commiter, merger.

### H8 – Diagramme de composants de Hadi, avec les stats · même branche · **avant le 09/12**
Le PDF actuel `docs/diagrams/component_hadi_daccache.pdf` a été fait hors du dépôt : il n'a pas de source.
- [x] Le recréer en `docs/diagrams/src/component_hadi_daccache.html` :
  - **Point de départ** : copier le générateur de Jules, `docs/diagrams/src/component_jules_venot.html`. Ne changer que le titre et les tableaux `PACKAGES`, `BOXES`, `INTERFACES` et `LINKS`.
  - **Exemple de diagramme qui contient l'auth** : celui d'Amadéo (`component_amadeo_berthelot.html`).
  - **Contenu** : celui de l'ancien PDF (ouvre-le d'abord), c'est-à-dire :
    - `TreatmentCenter*View` et `CollectionPoint*View` ;
    - `api.js` (`treatmentCentersApi`, `collectionPointsApi`) ;
    - `treatmentCenterController` et `collectionPointController` ;
    - les repositories correspondants ;
    - MySQL.
  - **Ajouter la partie stats** : `StatsView` et `TreatmentCenterView` (encadré charge / recyclage) → `statsApi` → `statsController` → `statsRepository` → les 4 VIEW (`v_waste_by_type`, `v_center_load`, `v_recycling_rate`, `v_monthly_collections`).
  - **Montrer la protection** : `middleware/auth.js` sur les routes d'écriture.
- [x] L'exporter vers `docs/diagrams/component_hadi_daccache.pdf` (même nom, en remplaçant l'ancien) :
  ```
  python3 docs/diagrams/src/export_pdf.py docs/diagrams/src/component_hadi_daccache.html docs/diagrams/component_hadi_daccache.pdf
  ```
  Puis le relire, commiter et merger.

### H9 – Diagramme de classes du projet · branche `docs/class-diagram` · **avant le 09/12**
Le PDF actuel `docs/diagrams/class_diagram_recycling.pdf` a été fait dans Visual Paradigm, n'a pas de source dans le dépôt et ne correspond plus au code. Par exemple, il prévoit un `collectionWasteController` qui n'existe pas, et il n'a ni les stats ni l'auth.
- [x] **Décision** (Claude : demande à Hadi) :
  - **A, recommandée** : le recréer en Mermaid `classDiagram` dans `docs/diagrams/src/class_diagram.html`. Claude peut le faire, il reste modifiable et il est dans le dépôt.
  - **B** : Hadi le corrige lui-même dans Visual Paradigm avec la liste ci-dessous, puis exporte le PDF.
- [x] *(Option A)* **Page HTML** :
  - Copier l'en-tête, le CSS (A4 paysage) et le `<script type="module">` de `member_amadeo_berthelot.html`. C'est ce script qui fixe `window.__mermaidDone`, dont `export_pdf.py` a besoin.
  - Mettre le diagramme dans un `<pre class="mermaid">`.
  - Si c'est trop grand pour une page, faire 2 pages : (1) le modèle de données, (2) les couches serveur et front.
- [x] **Contenu** : lire le code pour avoir les noms exacts.
  - **Modèle** : une classe par table de `data/recycling.sql`, avec ses colonnes : `TreatmentCenter`, `CollectionPoint`, `WasteType`, `Collection`, `CollectionWaste` (classe d'association, PK `(collection_id, waste_type_id)`), `AppUser`. Associations avec multiplicités, d'après les FK :

    | Association | Multiplicité | Règle de suppression |
    |---|---|---|
    | `CollectionPoint` → `TreatmentCenter` | 0..1 | `ON DELETE SET NULL` |
    | `Collection` → `CollectionPoint` | 1 | `CASCADE` |
    | `Collection` → `TreatmentCenter` | 1 | `RESTRICT`, d'où le 409 |
    | `CollectionWaste` → `Collection` | 1 | `CASCADE` |
    | `CollectionWaste` → `WasteType` | 1 | `RESTRICT` |

    Le lien chauffeur ↔ collecte est `collection.driver_name = app_user.full_name`, sans FK : le mettre en note.
  - **Les 4 VIEW** en classes `<<view>>`, avec leurs colonnes.
  - **Repositories** et leurs vraies méthodes :
    - `treatmentCenterRepository` et `collectionPointRepository` : `getAll`, `getById`, `create`, `update`, `remove`. En plus, `getByCenter` et `getCollections` pour les points ;
    - `wasteTypeRepository` : `findAll`, `findById`, `create`, `update`, `remove` ;
    - `collectionRepository` : les mêmes, plus `findByDriver` et `setStatus` (et `isDriverBooked` si J4 option A) ;
    - `userRepository` : `getByUsername`, `getById` ;
    - `statsRepository` : `wasteByType`, `centerLoad`, `recyclingRate`, `monthly`.
  - **Controllers** (un `express.Router` chacun) avec leurs routes : `authController`, `treatmentCenterController`, `collectionPointController`, `wasteTypeController`, `collectionController`, `statsController`. **Pas** de `collectionWasteController` : les lignes de déchets passent par `collectionController` et `collectionRepository`.
  - **Utilitaires** : `middleware/auth` (`requireLogin`, `requireRole`), `utils/passport` (LocalStrategy, `serializeUser`, `deserializeUser`), `utils/db` (pool), `utils/sqlErrors` (`sendDbError`).
  - **Dépendances** : controller → repository → `db`, controller → `middleware/auth`.
- [x] Exporter vers `docs/diagrams/class_diagram_recycling.pdf`. C'est le même nom : `docs/build_documents.py` l'utilise déjà. Puis relire, commiter et merger.

### H9b – Compléter le diagramme de classes selon les exigences du prof · branche `docs/class-diagram-relations` · avant le 09/12
Les deux pages refaites (`class_model.mmd`, `class_layers.mmd`) sont justes, mais la slide 50 de `oo_04a_UML` exige plus.
- [ ] **Au moins un exemple de chaque relation**, avec du texte qui les nomme. Aujourd'hui il n'y a que des associations `-->` et des dépendances `..>`.
  - **Agrégation** : `TreatmentCenter "0..1" o-- "0..*" CollectionPoint`. Le point survit à la suppression du centre (`SET NULL`), donc les durées de vie sont séparées.
  - **Composition** : `Collection "1" *-- "0..*" CollectionWaste` et `CollectionPoint "1" *-- "0..*" Collection` (`CASCADE` : la partie disparaît avec le tout).
  - **Héritage** : `LocalStrategy --|> Strategy` (passport). Après A8, ajouter aussi `BusinessError --|> Error`.
  - **Association** (garder) : `Collection --> TreatmentCenter` (`RESTRICT`). **Dépendance** (garder) : controller ..> repository.
- [ ] **Les objets centraux** sur la page 2 : `server.js` (express `app`, `app.use` des 6 routers, session, passport), `bcrypt`, `express-session`, le `pool` mysql2. Après A8, J7 et H10, ajouter les classes `logic/*`.
- [ ] **1 ou 2 classes futures** en stéréotype `<<future>>` : par exemple `NotificationService` (prévenir le manager quand un chauffeur signale un problème) ou `RouteOptimizer`.
- [ ] Une **légende** qui dit qui a fait quoi (couleur par membre) et quelques lignes de texte sous chaque page. Les composants Vue sont faits par Jules dans un autre fichier (J9).
- [ ] Réexporter `class_diagram_recycling.pdf`, le relire, commiter, merger dans `develop`.

### H10 – Couche logique pour les centres, les points et les stats · branche `feature/point-center-logic` · après A8, avant le 14/12
Même travail que J7 (modèle : `logic/roundLogic.js`, A8).
- [ ] `logic/treatmentCenterLogic.js` et `logic/collectionPointLogic.js` : déplacer `validate()`, `POINT_TYPES` et `checkCenter()` (la règle « centre actif » de H6), avec les fonctions `list`, `get`, `create`, `update`, `remove` et `getCollectionPoints` / `getCollections`.
- [ ] `logic/statsLogic.js` : déplacer `validateCenterFilters` et `validateMonthFilters`. Lancer `BusinessError(400, ...)` si un filtre est invalide.
- [ ] Les 3 controllers deviennent HTTP seulement (voir l'exemple de J7), avec `sendError` dans les `catch`.
- [ ] **Tester** : mêmes réponses qu'avant (curl), `/stats` s'affiche.
- [ ] **Diagrammes** : ajouter les `xxxLogic` dans la séquence de Hadi et dans son diagramme de composants (H8).

### H11 – Use case de Hadi · branche `docs/use-case-points-stats` · avant le 09/12
Le prof demande **1 use case par membre**. Jules a UC-A, Amadéo a UC-B, Hadi n'en a pas.
- [ ] Créer `docs/diagrams/src/use_case_hadi_daccache.html` → `docs/diagrams/use_case_hadi_daccache.pdf`, **au même format que UC-A et UC-B** (pages 3 et 4 de `docs/project_documents.pdf`) :
  - à gauche, le diagramme : acteur, système, cas principal, `«include»` et `«extend»`. En Mermaid, s'inspirer de l'exemple `flowchart` du prof : les cas en ellipses `(["..."])`, les flèches `-. "includes" .->` ;
  - à droite, le tableau (ID / Name, Primary actor, Goal, Preconditions, Postconditions, Trigger), le scénario principal numéroté et les flux alternatifs (4a, 5a...).
- [ ] Sujet conseillé : **UC-C « Manage collection points »** (manager), avec les vraies règles : champs obligatoires, latitude et longitude, centre actif (H6), suppression en cascade. Autre choix possible : « View recycling statistics » (visiteur).
- [ ] Amadéo l'ajoute à `build_documents.py` (A6).

### H12 – Transitions du wireframe · avec H9b ou H11
- [ ] Vérifier que le wireframe de `member_hadi_daccache.html` liste ses **transitions** (règle 8) : quel bouton ou lien ouvre quelle page. Les ajouter si besoin, puis réexporter le PDF.

---

## 👤 Amadéo Berthelot

### A5 – Communication · 03/12
- [ ] Envoyer le mail au prof avec la TODO par développeur (lien vers ce fichier ou copie). Claude peut le rédiger, mais c'est Amadéo qui l'envoie.
- [ ] Prévenir Jules et Hadi : « faites `git pull` et demandez à votre Claude de lire `TASKS.md` ».

### A7 – Workflow git conforme · 03/12
- [x] Créer `develop` depuis `main` et le pousser (fait le 03/12).
- [ ] À chaque jalon (09/12, 14/12, 17/12) : `git checkout main && git merge --no-ff develop && git push`. **Plus aucun commit direct sur `main`.** Jalon du 03/12 : fait.

### A8 – Couche logique, le modèle pour tous · branche `feature/logic-layer` · **en premier, avant J7 et H10**
- [x] `utils/businessError.js` :
  - `class BusinessError extends Error { constructor(status, message) }` ;
  - `sendError(res, err, what)` : si `err` est une `BusinessError`, renvoyer son `status` avec `{ error: err.message }`, sinon appeler `sendDbError`.
- [x] `logic/roundLogic.js` : déplacer depuis `collectionController` la table `NEXT_STATUS` et toutes les vérifications de `PATCH /:id/status`, dans une fonction `changeStatus(user, id, status, wastes)`. Elle fait : 404 introuvable → 403 « pas ta tournée » → 403 annulation par un chauffeur → 400 transition interdite → `setStatus` → `findById`. Déplacer aussi `findMine(user)` pour `GET /mine`.
- [x] `logic/collectionLogic.js` : y déplacer seulement `validateWastes()` et `STATUSES` (le code de Jules, qui complète le fichier en J7).
- [x] Les routes `/mine` et `/:id/status` de `collectionController` deviennent HTTP seulement.
- [x] Mêmes tests curl qu'avant (401, 403, 400, 200), puis le parcours dans le navigateur avec `mdupont`.
- [x] **Diagrammes** : ajouter `roundLogic` dans la séquence d'Amadéo, dans son diagramme de composants et dans les transitions de son wireframe.

### A9 – UC-B conforme au code, et 5e champ de `collection` · branche `feature/round-problem-report` · avant le 09/12
La page UC-B dit des choses que le code ne fait pas :
- le chauffeur ouvre la page « Collections » (en vrai : « My round », avec toutes ses tournées) ;
- **5a** : il n'y a pas de confirmation quand aucun déchet n'est saisi ;
- **Extension** : « Report a problem → cancelled ». En vrai, un chauffeur reçoit 403 s'il essaie d'annuler.

De plus, `collection` n'a que 4 champs non-clé, alors que le prof en demande au moins 5.
- [x] **Décision** (recommandée, faite le 03/12) : ajouter `problem_note VARCHAR(255) NULL` à `collection`, ce qui donne le 5e champ non-clé. Un chauffeur peut annuler **sa** tournée seulement en signalant un problème (`problem_note` obligatoire). Le manager peut toujours annuler.
  - `recycling.sql` (CREATE + 1 ou 2 collectes annulées avec une note), `collections.json` ;
  - `collectionRepository.setStatus` ;
  - `roundLogic` ;
  - bouton « Report a problem » avec un champ texte dans `MyRoundView` ;
  - affichage de la note dans `CollectionView`. C'est une ligne dans le fichier de Jules : le prévenir.
  > **Jules** : `CollectionView.vue` affiche maintenant « Problem reported » quand `problem_note` est rempli, et `collectionRepository` renvoie `problem_note` dans `findAll`, `findById` et `findByDriver`. `PUT` ne modifie pas la note.
- [x] **5a** : `window.confirm('No waste recorded: complete the round anyway?')` quand aucune ligne de déchet n'est saisie.
- [x] README (routes et règles), puis diagrammes membres d'Amadéo (activité, séquence) mis à jour.

### A10 – Diagrammes communs à refaire avec une source · branche `docs/shared-diagrams` · ✅ fait le 03/12
`docs/diagrams/base_documents.pdf` et `data/recycling_diagrams.pdf` n'avaient pas de source et ne collaient plus au code. Ils sont remplacés par deux pages HTML (SVG écrit à la main, sans Mermaid), modifiables dans le dépôt :
- [x] **Use case global** (`docs/diagrams/src/use_cases.html` → `docs/diagrams/use_cases.pdf`, page 1) :
  - « Manage users » retiré ;
  - les pages publiques (dont les collectes et les stats) n'incluent plus Log in ;
  - acteurs Driver et Manager reliés au Visitor par généralisation ;
  - les cas qui modifient des données `«include» Log in`.
- [x] **UC-A** (page 2) : refaite selon le code, avec 4a, 5a, 5b (« Save anyway ») et 7a.
  > **Jules** : 7a est marqué « to do » dans le PDF tant que J8 n'est pas fait. Après J8, enlever l'étiquette dans `use_cases.html` (ligne « 7a. ») et réexporter.
- [x] **UC-B** (page 3) : page « My round », 2a, 3a, 3b, 5a (confirmation sans déchet) et l'extension Report a problem (`problem_note`).
- [x] **Base de données** (`docs/diagrams/src/database.html` → `docs/diagrams/database.pdf`, copié dans `data/recycling_diagrams.pdf`), avec du texte :
  - **vue conceptuelle** : `AppUser` ajouté, verbes et multiplicités corrigés (`TreatmentCenter` 0..1 — 0..* `CollectionPoint`, `Collection` 0..* — 0..* `WasteType` avec la classe d'association *Collection waste*) ;
  - **structure des tables** : les 6 tables avec types, PK, FK, UK, NOT NULL, règles ON DELETE, `app_user` et `problem_note`.
- [x] `SECTIONS` de `docs/build_documents.py` : `use_cases.pdf` et `database.pdf` à la place des pages 0 à 4 de `base_documents.pdf` (on ne garde que le Gantt prévu, page 5). `use_case_hadi_daccache.pdf` (H11) et `class_diagram_client.pdf` (J9) sont déjà dans la liste : ils seront ajoutés au PDF dès qu'ils existent.

### A6 – PDF final et Gantt · après les merges de Jules et Hadi (entre le 09/12 et le 14/12)
- [ ] **Gantt réel** (mis à jour le 03/12 au soir, à refaire avant l'examen) : dans `docs/diagrams/src/gantt_actual.html`, ajouter les tâches faites après le 03/12, d'après `git log --format='%ad %an %s' --date=short`. Il est écrit à la main, il ne se met pas à jour tout seul. Ensuite :
  ```
  python3 docs/diagrams/src/export_pdf.py docs/diagrams/src/gantt_actual.html docs/diagrams/gantt_actual.pdf
  ```
- [ ] **PDF final** (reconstruit le 03/12 : 22 pages, relu ; à reconstruire après J9 et H11, qui ajoutent `class_diagram_client.pdf` et `use_case_hadi_daccache.pdf`) :
  - Lancer `python3 docs/build_documents.py`.
  - Relire `docs/project_documents.pdf` en entier : le sommaire et les numéros de page, aucune page coupée, les diagrammes de Jules et Hadi à jour, le diagramme de classes refait.
  - Commiter et pousser.
- [x] **`SECTIONS`** de `docs/build_documents.py` : `use_case_hadi_daccache.pdf` (H11), `class_diagram_client.pdf` (J9) et les PDF de A10 ajoutés (fait en A10).
- [x] **Installation neuve** : `git clone` dans un dossier temporaire, puis suivre le README à la lettre (SQL, serveur, front). Tester en manager, en chauffeur et en visiteur, **avec Node 24**, la version du cours (`nvm use 24.20.0`).
  > Fait le 03/12 avec Node 24.23 (`npx -p node@24`) sur `develop` : `npm install`, lint, build, puis les 14 pages en visiteur, le formulaire de collecte en manager et la tournée en chauffeur (`mdupont`), sans erreur dans la console. À refaire avant le 17/12 après les derniers merges.
- [x] Merger `develop` dans `main` (`--no-ff`) pour le jalon du 03/12. Refaire au 09/12 et au 17/12.

---

## 🎓 Préparation de l'examen (17/12) : tout le monde

Claude : fais réviser ton humain, en lui posant les questions une par une, sans donner la réponse tout de suite.
- [ ] **Le parcours d'une de ses requêtes**, de bout en bout : clic → vue Vue → `api.js` (fetch, cookie) → Express (`server.js`) → middleware d'auth → controller (`validate`) → repository (SQL paramétré) → MySQL → réponse JSON → affichage. Avec les codes HTTP possibles et leur origine.
- [ ] **Questions communes** :
  - 401 ou 403 : quelle différence ?
  - Pourquoi bcrypt plutôt que le mot de passe en clair ?
  - Que contient la session, et où est-elle stockée ?
  - Pourquoi `credentials: 'include'` et `cors({ credentials: true })` ?
  - Pourquoi des `?` dans le SQL (injection) ?
  - Pourquoi une transaction pour une collecte et ses lignes de déchets ?
  - Pourquoi `/mine` est-il déclaré avant `/:id` ?
  - Pourquoi trois couches (controller / logic / repository) ? Qu'est-ce qui est interdit dans un controller ?
  - **Quels patterns du cours retrouve-t-on dans notre code ?**
    - **Repository** (`repositories/`) ;
    - **MVC** côté Express et **MVVM** côté Vue, soit le MVVMC des slides ;
    - **Singleton** : le `pool` de `utils/db.js`, que `require` met en cache ;
    - **Chain of Responsibility** : les middlewares Express `requireLogin` → `requireRole` → la route ;
    - **Strategy** : `passport.use(new LocalStrategy(...))` ;
    - **Observer** : l'état réactif `auth` de Vue ;
    - **Facade** : `api.js`, qui cache `fetch` ;
    - **State** : la table `NEXT_STATUS` des statuts d'une collecte ;
    - **DTO** : les réponses JSON.
  - Que se passe-t-il quand on supprime un centre qui a des collectes (FK `RESTRICT` → `sendDbError` → 409) ?
- [ ] **Questions par membre** :
  - **Jules** : ses routes de collectes, la transaction `create` / `update`, `validateWastes`, la PK composée de `collection_waste` (et ses règles 4a, 5a, 5b si J4 option A).
  - **Hadi** : chaque VIEW (JOIN, `GROUP BY`, `SUM(CASE ...)`, `DATE_FORMAT`), pourquoi des VIEW plutôt que du SQL dans le repository, les filtres `?city=` et `?from=&to=` et leur validation.
  - **Amadéo** : Passport (`LocalStrategy`, `serializeUser`, `deserializeUser`), `requireRole`, la machine à états des statuts (`NEXT_STATUS`), le `router.beforeEach` côté front.
- [ ] **Exercice « étendre en direct »**, sur une branche jetable `exercise/<prenom>`, **jamais poussée**. Ajouter un champ à une de ses entités et le faire apparaître partout. Exemple : `phone` sur `treatment_center`.
  1. Ajouter la colonne dans le `CREATE TABLE` et dans les `INSERT` de `recycling.sql`, puis recharger la base.
  2. Repository : ajouter la colonne dans `values()` et dans les `INSERT` / `UPDATE`.
  3. Controller : ajouter la validation.
  4. Formulaire : ajouter un champ (`v-model`).
  5. Fiche et liste : afficher la valeur.

  Refaire l'exercice jusqu'à le faire seul en moins de 15 minutes. Ensuite, s'entraîner à ajouter une route, par exemple `GET /api/waste-types/:id/collections`.

---

## Historique : déjà fait

- **03/12, Amadéo** :
  - merges de `feature/hadi-crud`, de la doc, des branches de Jules (J1, J2, J3) et de Hadi (H1 à H3) ;
  - suppression du doublon `docs/diagrams/Documents de projet.pdf` ;
  - authentification et autorisation (A1, A2), avec `requireRole` ajouté aux routes de Jules au merge ;
  - tournée du chauffeur (A3 : `GET /api/collections/mine`, `PATCH /api/collections/:id/status`, `MyRoundView.vue`, 14 collectes de test) ;
  - documentation (A4 : diagramme de composants, diagrammes membres à jour, Gantt réel, PDF global de 21 pages, README).
- **03/12, Jules** :
  - J1 : API et pages des types de déchets ;
  - J2 : API et pages des collectes, avec les lignes `wastes` en transaction ;
  - J3 : diagramme de composants.
- **03/12, Hadi** :
  - H1 : les 4 VIEW, plus le revenu estimé ;
  - H2 : API `/api/stats` avec filtres ;
  - H3 : page `/stats` et encadré charge / recyclage sur la fiche d'un centre.
- **26/11, Hadi** : CRUD des centres de traitement et des points de collecte, sur lequel le reste du code a été calqué.
