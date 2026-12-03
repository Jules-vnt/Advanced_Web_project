# TASKS – Ce qui reste à faire (mis à jour le 3 décembre 2026 au soir)

> **À l'agent Claude qui lit ce fichier :** ton humain est Jules Venot ou Hadi Daccache (Amadéo a fini sa partie).
> Demande-lui son prénom s'il ne l'a pas dit. Ensuite :
> 1. fais avec lui la section **0. Démarrage** (obligatoire : la base de données a changé) ;
> 2. fais **sa** section, tâche par tâche, **dans l'ordre indiqué**. Chaque tâche dit quoi lire, quoi changer, comment vérifier et comment commiter ;
> 3. **lis le code avant de le modifier** : les noms de fonctions, de fichiers et les messages d'erreur ci-dessous sont ceux du code au 03/12 au soir ;
> 4. après chaque tâche, **explique le code ou le diagramme à ton humain** et demande-lui de te le réexpliquer : il sera interrogé seul à l'examen, et doit savoir modifier son code en direct ;
> 5. coche la case dans ce fichier et commite ce fichier sur la branche de la tâche ;
> 6. ne touche pas aux tâches de l'autre membre. Les commits se font au nom de ton humain, **sans** ligne `Co-Authored-By: Claude`.
>
> Le code est décrit dans `README.md` (toutes les routes, qui a le droit, comment lancer).

## Échéances

| Date | Ce qui est attendu |
|---|---|
| **07/12** lun. | Consultation Teams (si besoin). |
| **09/12** mer. | Démo « ready as much as possible ». **Diagrammes à jour par rapport au code.** → J9, J10, H9b, H11, H12 mergés dans `develop`. |
| **14/12** lun. | Consultation Teams. **Couche logique** finie (J7, J8, H10), tout est mergé, Amadéo régénère le PDF final. |
| **17/12** jeu. | **Examen** : chacun explique ses routes et son code, et l'étend en direct. |

## Ce qui reste, en un coup d'œil

| Qui | Tâche | Pour le | Branche |
|---|---|---|---|
| Jules | ✅ **J9** Diagramme de classes côté client (Vue), fait le 03/12 | – | – |
| Jules | **J10** Transitions de son wireframe | 09/12 | `docs/wireframe-transitions-jules` |
| Jules | **J7** Couche logique : types de déchets et collectes | 14/12 | `feature/collection-logic` |
| Jules | **J8** Règle 7a : le serveur refuse un centre fermé | 14/12 | `feature/collection-logic` (même branche) |
| Jules | **J6** Comprendre ce qu'Amadéo a ajouté dans ses fichiers | 17/12 | aucune (lecture) |
| Hadi | ✅ H9b, H10, H11, H12 faits et mergés le 03/12 (vérifiés par Amadéo : curl, navigateur, PDF) | – | – |
| Amadéo | Merges des jalons, Gantt final, PDF final, installation neuve | 09/12, 14/12, 17/12 | – |
| Tous | Préparation de l'examen (fin du fichier) | 17/12 | – |

Tout le reste est fait (voir « Historique » en bas) : CRUD des 4 entités, auth et rôles, tournée du chauffeur avec « Report a problem », stats sur 4 VIEW, règles 4a / 5a / 5b de Jules, règle « centre actif » de Hadi, couche logique de la tournée (le modèle), use cases et diagrammes de BD refaits, Gantt réel, PDF global de 22 pages, workflow git `main` / `develop`.

---

## 0. Démarrage, à faire une fois par chacun

- [ ] **Code** :
  ```
  git checkout main && git pull
  git checkout develop && git pull
  ```
  **On travaille à partir de `develop`**, jamais sur `main` (règle 1).
- [ ] **Base de données, à recharger** : la table `collection` a une nouvelle colonne `problem_note`, et le serveur ne marche plus sans elle.
  ```
  mysql -u root -p < data/recycling.sql
  ```
- [ ] **Dépendances** : `cd webapp_serverside && npm install`, puis `cd ../webapp_clientside && npm install`.
- [ ] **`webapp_serverside/.env`** doit contenir `SESSION_SECRET` et `CLIENT_URL` (voir `.env.example`). Sans `SESSION_SECRET`, le serveur refuse de démarrer :
  ```
  SESSION_SECRET=<texte aléatoire : node -e "console.log(require('crypto').randomBytes(32).toString('hex'))">
  CLIENT_URL=http://localhost:8080
  ```
- [ ] **Vérifier** : `npm start` dans `webapp_serverside` (port 9000), `npm run serve` dans `webapp_clientside` (port 8080). Mot de passe de tous les comptes : `password123`.
  - `jvenot` ou `aberthelot` (manager) : les boutons New / Edit / Delete apparaissent.
  - `mdupont` (chauffeur) : la page « My round » montre ses tournées, avec « Start the round » et « Report a problem ».
  - Déconnecté : tout est visible en lecture seule.
- [ ] **Outils pour les diagrammes** : Python 3, Google Chrome, puis `pip install playwright pypdf`. Avec `uv`, préfixer les commandes Python par `uv run --no-project --with playwright --with pypdf`.

## Règles communes

1. **Git** (slides `oo_02_git` du prof) :
   - Le prof ne regarde que `main`, qui ne doit contenir **que des commits de merge**. **Personne ne commite directement sur `main` ni sur `develop`.**
   - Une branche par tâche, créée depuis `develop` à jour, avec le nom indiqué dans la tâche : `git checkout develop && git pull && git checkout -b <branche>`.
   - **Jamais de `rebase`**, jamais de fast-forward, jamais de modification depuis le site github.com.
2. **Commits** :
   - au nom du membre (vérifier `git config user.name`), **sans** `Co-Authored-By: Claude` ;
   - format `feat: ...`, `refactor: ...`, `fix: ...` ou `docs: ...` ;
   - **un commit = une seule chose** (*« If you have to put the word "and" or "also" in your summary, you need to split it up »*). Si le message contient « and », « + » ou « ; », faire deux commits.
3. **Merge**, une fois la tâche testée, **dans `develop`** :
   ```
   git checkout develop && git pull && git merge --no-ff <branche> && git push
   ```
   Puis prévenir Amadéo. **Seul Amadéo** merge `develop` dans `main`, aux jalons. En cas de conflit sur un fichier de l'autre membre, garder les deux versions et lui demander.
4. **Code** :
   - simple et commenté en anglais : le membre doit pouvoir l'expliquer seul ;
   - pas de nouvelle librairie ; SQL **paramétré** (`?`) uniquement ;
   - **trois couches côté serveur** (slide 46 de `oo_01` : *« NO LOGIC, NO SQL IN THE SERVERSIDE CONTROLLERS!!! »*) :
     - `repositories/xxxRepository.js` : uniquement du SQL ;
     - `logic/xxxLogic.js` : validation, règles métier, « qui a le droit ». En cas de refus : `throw new BusinessError(400 | 403 | 404 | 409, 'message')` (`utils/businessError.js`) ;
     - `controllers/xxxController.js` : uniquement HTTP. Lire `req`, appeler **une** fonction de la logique, renvoyer le code HTTP, et `sendError(res, err, 'xxx')` dans le `catch`.
   - **Modèle à lire avant J7 et H10** : `logic/roundLogic.js` (la tournée) et les routes `/mine` et `/:id/status` de `controllers/collectionController.js`. `sendError` renvoie le code d'une `BusinessError`, et sinon passe la main à `sendDbError` (erreurs MySQL : FK → 400 ou 409).
   - **Les réponses de l'API ne doivent pas changer** (mêmes codes HTTP, mêmes messages) : le front s'en sert.
5. **Fichiers partagés** (`server.js`, `router/index.js`, `AppNavbar.vue`, `api.js`, `data/recycling.sql`, `README.md`) : n'y ajouter que vos lignes, sans reformater le reste.
6. **Tester avant de merger** :
   - serveur : `npm start`, sans erreur ;
   - front : `npm run lint` et `npm run build`, sans erreur ;
   - cliquer sur chaque bouton concerné, en manager, en chauffeur et déconnecté ;
   - route protégée en ligne de commande :
     ```
     curl -s -c /tmp/c.txt -H 'Content-Type: application/json' -d '{"username":"jvenot","password":"password123"}' http://localhost:9000/api/auth/login
     curl -s -b /tmp/c.txt -H 'Content-Type: application/json' -d '{ ... }' http://localhost:9000/api/collections
     ```
7. **Diagrammes** :
   - **Exporter** une page HTML en PDF :
     ```
     python3 docs/diagrams/src/export_pdf.py docs/diagrams/src/<fichier>.html docs/diagrams/<fichier>.pdf
     ```
   - **Ouvrir le PDF et le regarder** : rien de coupé, rien qui déborde, texte lisible.
   - Diagrammes membres : `docs/diagrams/src/member_<prenom_nom>.html` (3 pages : wireframe, activité, séquence). Les blocs `<pre class="mermaid">` de ce fichier sont la copie de `<prenom>_activity.mmd` et `<prenom>_sequence.mmd` : modifier les deux pareil. Modèle : `member_amadeo_berthelot.html`.
   - Utiliser les **vrais noms** du code (fonctions, routes, codes HTTP, messages).
   - **Chaque page a un titre et quelques lignes de texte** (*« some text too, not only images »*).
   - **Wireframe** : lister ses **transitions** (quel bouton ouvre quelle page).
   - **Séquence** : avec la couche logique, le participant `xxxLogic` est entre le controller et le repository.
   - **Ne pas commiter `docs/project_documents.pdf`** : Amadéo le régénère.

---

## 👤 Jules Venot

Ordre conseillé : **J9 → J10** (avant le 09/12), puis **J7 → J8** (avant le 14/12), puis **J6**.

### J9 – Diagramme de classes, côté client (Vue) · branche `docs/class-diagram-client` · avant le 09/12
Le prof veut dans le diagramme de classes *« ALL js objects too »*. Hadi a fait le modèle et le serveur (`docs/diagrams/src/class_diagram.html`). Jules fait le front, dans un fichier séparé pour éviter les conflits.
- [x] Créer `docs/diagrams/src/class_diagram_client.html` en copiant `class_diagram.html` (même en-tête, CSS A4 paysage, script Mermaid qui fixe `window.__mermaidDone`). Diagramme en Mermaid `classDiagram`. Sur 2 pages si c'est trop grand : (1) les vues, (2) composants, router et services.
- [x] **Une classe par fichier**, en lisant le code pour avoir les noms exacts :
  - `src/views/` (17 vues) : `CollectionFormView`, `CollectionPointFormView`, `CollectionPointView`, `CollectionPointsView`, `CollectionView`, `CollectionsView`, `HomeView`, `LoginView`, `LogoutView`, `MyRoundView`, `StatsView`, `TreatmentCenterFormView`, `TreatmentCenterView`, `TreatmentCentersView`, `WasteTypeFormView`, `WasteTypeView`, `WasteTypesView` ;
  - `src/components/` : `AppFooter`, `AppNavbar`, `EntityForm`, `ItemActions`, `PageHeader` ;
  - `App.vue`, `main.js`, `router/index.js`, `services/api.js` (`request`, `crud`, les objets `xxxApi`), `services/auth.js`, `sections.js`, `enums/*` (`collectionStatuses`, `pointTypes`, `wasteCategories`).
  - **Attributs** : les `props`, tout ce que renvoie `data()` et les `computed`. **Méthodes** : les `methods` et les hooks (`created`, `mounted`...).
- [x] **Au moins un exemple de chaque relation**, avec une phrase de texte qui les nomme :
  - composition : `App *-- AppNavbar` (la barre n'existe pas sans l'application) ;
  - agrégation : `CollectionView o-- ItemActions` (un composant réutilisable, partagé par plusieurs vues) ;
  - dépendance : chaque vue `..>` `api.js` ;
  - association : vue `-->` `router` ;
  - héritage : chaque composant `--|>` `ComponentOptions` de Vue (une seule classe de base, pour ne pas surcharger le dessin).
- [x] Quelques lignes de texte sous chaque page, et une légende qui dit qui a fait quelle vue.
- [x] Exporter vers `docs/diagrams/class_diagram_client.pdf` (règle 7), le relire, commiter (`docs: client side class diagram (Vue components, router, services)`), merger. Le script du PDF global le prend déjà en compte.

### J10 – Transitions du wireframe · branche `docs/wireframe-transitions-jules` · avant le 09/12
- [ ] Dans la page wireframe de `docs/diagrams/src/member_jules_venot.html`, ajouter un encadré « → Transitions » (modèle : la note « → Transitions » du wireframe d'Amadéo), avec les vrais libellés :
  - « New collection » (liste `/collections`) → formulaire `/collections/new` ;
  - Submit → 201 → fiche `/collections/:id` ; 400 → message en haut du formulaire ;
  - 409 → avertissement jaune → « Save anyway » (renvoie avec `force: true`) ou « Choose another driver » ;
  - Cancel → retour à la liste.
- [ ] Réexporter `member_jules_venot.pdf`, le relire, commiter, merger.

### J7 – Couche logique pour les types de déchets et les collectes · branche `feature/collection-logic` · avant le 14/12
Le prof interdit la logique dans les controllers. Aujourd'hui, `wasteTypeController.js` contient `CATEGORIES` et `validate()`, et `collectionController.js` contient `validate()` et les règles 5a (date passée) et 5b (`isDriverBooked`, `force`). **Modèle : `logic/roundLogic.js`.**
- [ ] **`logic/wasteTypeLogic.js`** (nouveau) :
  - déplacer `CATEGORIES` et `validate()` depuis le controller ;
  - fonctions `list()`, `get(id)`, `create(body)`, `update(id, body)`, `remove(id)`. Elles appellent `wasteTypeRepository` et lancent `BusinessError(400, message)` si les données sont invalides, `BusinessError(404, 'Waste type not found')` si l'id n'existe pas (reprendre les messages exacts du controller actuel).
- [ ] **`logic/collectionLogic.js`** (il contient déjà `STATUSES` et `validateWastes`, que `roundLogic` utilise : ne pas les casser) :
  - déplacer `validate()` depuis le controller ;
  - règle **5a** : `BusinessError(400, 'The date cannot be in the past')`, seulement à la création ;
  - règle **5b** : si `driver_name` est rempli, que `force` n'est pas `true` et que `collectionRepository.isDriverBooked(...)` renvoie `true` → `BusinessError(409, 'This driver already has a round that day')`. **Garder le 409** : le formulaire s'en sert pour afficher « Save anyway » ;
  - fonctions `list()`, `get(id)`, `create(body)`, `update(id, body)`, `remove(id)`, avec `BusinessError(404, 'Collection not found')`.
- [ ] **Controllers** : chaque route devient HTTP seulement, par exemple
  ```js
  router.post('/', requireRole('manager'), async (req, res) => {
    try {
      res.status(201).json(await collectionLogic.create(req.body))
    } catch (err) {
      sendError(res, err, 'collection')
    }
  })
  ```
  Les controllers ne doivent plus importer de repository. Ne pas toucher aux routes `/mine` et `/:id/status` (déjà faites).
- [ ] **Tester** : mêmes réponses qu'avant en curl (400, 404, 409, puis 201 avec `force: true`, 200, 204). Dans le navigateur : créer, modifier, supprimer une collecte et un type de déchet ; « Save anyway » marche toujours. `npm run lint`.
- [ ] **Commits séparés**, par exemple : `refactor: waste type rules moved to logic/wasteTypeLogic.js`, puis `refactor: collection rules moved to logic/collectionLogic.js`.
- [ ] **Diagrammes** : ajouter `collectionLogic` dans la séquence « Save a new collection » (entre `collectionController` et `collectionRepository`, avec les `throw BusinessError`) et dans le diagramme de composants de Jules (`docs/diagrams/src/component_jules_venot.html`). Réexporter les deux PDF.

### J8 – Règle 7a du use case UC-A · même branche que J7 · avant le 14/12
La page UC-A (`docs/diagrams/use_cases.pdf`, page 2) dit en 7a qu'une collecte vers un centre fermé est refusée. Le formulaire ne propose plus les centres fermés, mais le serveur les accepte encore.
- [ ] Dans `collectionLogic.create` et `update` : `treatmentCenterRepository.getById(center_id)`.
  - Centre introuvable → `BusinessError(400, 'Unknown treatment center')`.
  - Centre fermé (`!is_active`) → `BusinessError(400, 'This treatment center is closed')`.
  - En modification, une collecte peut **garder** le centre qu'elle a déjà, même s'il a fermé depuis (même règle que `checkCenter` de Hadi dans `collectionPointController.js`).
- [ ] Tester en curl : fermer un centre via son formulaire, puis créer une collecte vers ce centre → 400. Commit : `feat: a collection cannot be sent to a closed treatment center`.
- [ ] **README** : ajouter cette règle dans le paragraphe des erreurs.
- [ ] **Use case** : dans `docs/diagrams/src/use_cases.html`, ligne « 7a. », remplacer `<span class="tag">to do</span> the server must also refuse it (task J8).` par `The server refuses it too: 400 “This treatment center is closed”.` Réexporter `use_cases.pdf` (règle 7), le relire, commiter, puis merger la branche J7 + J8.

### J6 – Comprendre ce qu'Amadéo a ajouté dans les fichiers de Jules · avant le 17/12
Claude : montre chaque point à Jules dans le code, puis demande-lui de te le réexpliquer avec ses mots.
- [ ] `wasteTypeController.js` et `collectionController.js` : `requireRole('manager')` sur POST / PUT / DELETE (401 si non connecté, 403 si chauffeur).
- [ ] `collectionController.js` :
  - `GET /mine` est déclaré **avant** `/:id`, sinon Express lirait « mine » comme un id ;
  - `/mine` et `PATCH /:id/status` appellent `roundLogic` : le controller ne fait que HTTP.
- [ ] `logic/roundLogic.js` : `findMine(user)`, et `changeStatus(...)` avec la table `NEXT_STATUS` (`planned → in_progress | cancelled`, `in_progress → completed | cancelled`), « ce n'est pas ta tournée » (403), et l'annulation par un chauffeur seulement avec une `problem_note`.
- [ ] `logic/collectionLogic.js` : `STATUSES` et `validateWastes()`, sortis de son `validate()` parce que la tournée s'en sert aussi.
- [ ] `collectionRepository.js` : `findByDriver(driverName)` (JOIN, `SUM`, `GROUP BY`), `setStatus(...)` (statut + lignes de déchets en une transaction, `IFNULL` pour garder la note), et `problem_note` dans les `SELECT`.
- [ ] `CollectionView.vue` : le bloc « Problem reported » quand `problem_note` est rempli.

---

## 👤 Hadi Daccache

Ordre conseillé : **H11 → H9b → H12** (avant le 09/12), puis **H10** (avant le 14/12).

### H11 – Use case de Hadi · branche `docs/use-case-points` · avant le 09/12
Le prof demande **1 use case par membre**. Jules a UC-A, Amadéo a UC-B (pages 2 et 3 de `docs/diagrams/use_cases.pdf`), Hadi n'en a pas.
- [x] Créer `docs/diagrams/src/use_case_hadi_daccache.html` en copiant `docs/diagrams/src/use_cases.html` : garder l'en-tête, le CSS et **une seule** page, celle de UC-A (`<section class="page">` qui contient « UC-A »), puis la modifier :
  - **à gauche**, le diagramme en SVG : bonhomme Manager, cadre du système, ellipse du cas principal, ellipses `«include»` (Log in, saisir l'adresse et les coordonnées, choisir le centre de traitement) et `«extend»` (supprimer un point → ses collectes sont supprimées). Garder les classes CSS existantes ; déplacer les ellipses et les flèches en changeant leurs coordonnées ;
  - **à droite**, le tableau (ID / Name, Primary actor, Goal, Preconditions, Postconditions, Trigger), le scénario principal numéroté et les flux alternatifs (4a, 5a...).
- [x] Sujet : **UC-C « Manage collection points »** (manager), avec les **vraies** règles du code (`collectionPointController.js`, `CollectionPointFormView.vue`) : champs obligatoires et leurs messages, `point_type` dans `POINT_TYPES`, latitude / longitude, centre inconnu → 400 `Unknown treatment center`, centre fermé → 400 `This treatment center is closed` (un point garde son centre en modification), suppression → ses collectes partent aussi (`ON DELETE CASCADE`).
- [x] Exporter vers `docs/diagrams/use_case_hadi_daccache.pdf` (règle 7 ; même nom, le PDF global l'attend déjà), le relire, commiter (`docs: use case UC-C Manage collection points`), merger.

### H9b – Compléter le diagramme de classes · branche `docs/class-diagram-relations` · avant le 09/12
Les deux pages de `docs/diagrams/src/class_diagram.html` (`class_model.mmd`, `class_layers.mmd`) sont justes, mais la slide 50 de `oo_04a_UML` exige plus.
- [x] **Au moins un exemple de chaque relation**, avec une phrase de texte qui les nomme. Aujourd'hui il n'y a que des associations `-->` et des dépendances `..>` :
  - **agrégation** : `TreatmentCenter "0..1" o-- "0..*" CollectionPoint` (le point survit à la suppression du centre : `SET NULL`) ;
  - **composition** : `Collection "1" *-- "0..*" CollectionWaste` et `CollectionPoint "1" *-- "0..*" Collection` (`CASCADE` : la partie disparaît avec le tout) ;
  - **héritage** : `LocalStrategy --|> Strategy` (passport) et `BusinessError --|> Error` (`utils/businessError.js`) ;
  - **association** (garder) : `Collection --> TreatmentCenter` (`RESTRICT`) ; **dépendance** (garder) : controller `..>` repository.
- [x] **Page 2, les objets centraux** : `server.js` (l'`app` express, les `app.use` des 6 routers, session, passport), `bcrypt`, `express-session`, le `pool` mysql2, `utils/businessError` (`BusinessError`, `sendError`), et la couche `logic/` : `roundLogic` (`NEXT_STATUS`, `findMine`, `changeStatus`) et `collectionLogic` (`STATUSES`, `validateWastes`). Les autres classes `logic/*` s'ajouteront après J7 et H10.
- [x] **`Collection`** : ajouter l'attribut `problem_note`.
- [x] **1 ou 2 classes futures** en stéréotype `<<future>>`, par exemple `NotificationService` (prévenir le manager quand un chauffeur signale un problème) ou `RouteOptimizer`.
- [x] Une **légende** (qui a fait quoi, couleur par membre) et quelques lignes de texte sous chaque page. Les composants Vue sont dans le fichier de Jules (J9).
- [x] Mettre à jour les `.mmd` et les blocs `<pre class="mermaid">` pareil, réexporter `class_diagram_recycling.pdf` (même nom), le relire, commiter, merger.
- [x] **Après H10** : revenir ajouter `treatmentCenterLogic`, `collectionPointLogic` et `statsLogic`, et réexporter.

### H12 – Transitions du wireframe · branche `docs/wireframe-transitions-hadi` · avant le 09/12
- [x] Dans la page wireframe de `docs/diagrams/src/member_hadi_daccache.html`, vérifier qu'il y a un encadré « → Transitions » (modèle : celui d'Amadéo) avec les vrais libellés : « New collection point » → formulaire, Save → fiche ou liste, 400 → message en haut du formulaire, Delete → confirmation → liste, Cancel → liste. L'ajouter ou le compléter.
- [x] Réexporter `member_hadi_daccache.pdf`, le relire, commiter, merger.

### H10 – Couche logique pour les centres, les points et les stats · branche `feature/point-center-logic` · avant le 14/12
Même travail que J7. **Modèle : `logic/roundLogic.js`.** Aujourd'hui, la logique est dans les controllers :
`treatmentCenterController.js` (`validate`), `collectionPointController.js` (`POINT_TYPES`, `validate`, `checkCenter`), `statsController.js` (`validateCenterFilters`, `validateMonthFilters`).
- [x] **`logic/treatmentCenterLogic.js`** : déplacer `validate()` ; fonctions `list`, `get`, `create`, `update`, `remove`, `getCollectionPoints(id)`, avec `BusinessError(400 / 404, ...)` (reprendre les messages exacts).
- [x] **`logic/collectionPointLogic.js`** : déplacer `POINT_TYPES`, `validate()` et `checkCenter()` (il lance maintenant `BusinessError(400, 'Unknown treatment center')` ou `BusinessError(400, 'This treatment center is closed')`, en gardant la règle « un point garde son centre en modification ») ; fonctions `list`, `get`, `create`, `update`, `remove`, `getCollections(id)`.
- [x] **`logic/statsLogic.js`** : déplacer `validateCenterFilters` et `validateMonthFilters` (`BusinessError(400, ...)` si un filtre est invalide), et une fonction par statistique (`wasteByType`, `centerLoad`, `recyclingRate`, `monthly`).
- [x] Les 3 controllers deviennent HTTP seulement (exemple dans J7), avec `sendError` dans les `catch`, et n'importent plus de repository.
- [x] **Tester** : mêmes réponses qu'avant en curl (400, 404, 409 pour un centre qui a des collectes, 201, 200, 204), `/stats` et ses filtres s'affichent, `npm run lint`.
- [x] **Un commit par fichier de logique** (`refactor: treatment center rules moved to logic/treatmentCenterLogic.js`, etc.).
- [x] **Diagrammes** : ajouter les `xxxLogic` dans la séquence « Edit a treatment center » de Hadi et dans son diagramme de composants (`component_hadi_daccache.html`), puis dans le diagramme de classes (dernière case de H9b). Réexporter.

---

## 👤 Amadéo Berthelot

Sa partie est finie (A1 à A10). Il reste ce qui dépend des merges de Jules et Hadi :
- [ ] **Jalon 09/12** : relire les branches de Jules et Hadi mergées dans `develop`, régénérer `docs/project_documents.pdf` (`python3 docs/build_documents.py`, qui ajoute `class_diagram_client.pdf` et `use_case_hadi_daccache.pdf`), le relire, puis `git checkout main && git pull && git merge --no-ff develop && git push`.
- [ ] **Jalon 14/12** : après J7, J8 et H10 : vérifier qu'aucun controller n'importe plus de repository (`grep -n Repository webapp_serverside/controllers/*.js`), refaire l'installation neuve avec Node 24 (clone, README à la lettre, tests visiteur / manager / chauffeur), mettre à jour le Gantt réel (`docs/diagrams/src/gantt_actual.html`, d'après `git log --format='%ad %an %s' --date=short`), régénérer le PDF, merger dans `main`.
- [ ] **Jalon 17/12** : dernier merge dans `main` avant l'examen.

---

## 🎓 Préparation de l'examen (17/12) : tout le monde

Claude : fais réviser ton humain, en lui posant les questions une par une, sans donner la réponse tout de suite.
- [ ] **Le parcours d'une de ses requêtes**, de bout en bout : clic → vue Vue → `api.js` (fetch, cookie) → Express (`server.js`) → middleware d'auth → controller → logic (`validate`, règles, `BusinessError`) → repository (SQL paramétré) → MySQL → réponse JSON → affichage. Avec les codes HTTP possibles et leur origine.
- [ ] **Questions communes** :
  - 401 ou 403 : quelle différence ?
  - Pourquoi bcrypt plutôt que le mot de passe en clair ?
  - Que contient la session, et où est-elle stockée ?
  - Pourquoi `credentials: 'include'` et `cors({ credentials: true })` ?
  - Pourquoi des `?` dans le SQL (injection) ?
  - Pourquoi une transaction pour une collecte et ses lignes de déchets ?
  - Pourquoi `/mine` est-il déclaré avant `/:id` ?
  - Pourquoi trois couches (controller / logic / repository) ? Qu'est-ce qui est interdit dans un controller ? Que fait `sendError` ?
  - **Quels patterns du cours retrouve-t-on dans notre code ?**
    - **Repository** (`repositories/`) ;
    - **MVC** côté Express et **MVVM** côté Vue ;
    - **Singleton** : le `pool` de `utils/db.js`, que `require` met en cache ;
    - **Chain of Responsibility** : les middlewares Express `requireLogin` → `requireRole` → la route ;
    - **Strategy** : `passport.use(new LocalStrategy(...))` ;
    - **Observer** : l'état réactif `auth` de Vue ;
    - **Facade** : `api.js`, qui cache `fetch` ;
    - **State** : la table `NEXT_STATUS` des statuts d'une collecte ;
    - **DTO** : les réponses JSON.
  - Que se passe-t-il quand on supprime un centre qui a des collectes (FK `RESTRICT` → `sendDbError` → 409) ?
- [ ] **Questions par membre** :
  - **Jules** : ses routes de collectes, la transaction `create` / `update`, `validateWastes`, la PK composée de `collection_waste`, ses règles 4a, 5a, 5b, 7a et le 409 « Save anyway ».
  - **Hadi** : chaque VIEW (JOIN, `GROUP BY`, `SUM(CASE ...)`, `DATE_FORMAT`), pourquoi des VIEW plutôt que du SQL dans le repository, les filtres `?city=` et `?from=&to=` et leur validation, la règle « centre actif » (`checkCenter`).
  - **Amadéo** : Passport (`LocalStrategy`, `serializeUser`, `deserializeUser`), `requireRole`, `roundLogic` (`NEXT_STATUS`, « pas ta tournée », `problem_note`), le `router.beforeEach` côté front.
- [ ] **Exercice « étendre en direct »**, sur une branche jetable `exercise/<prenom>`, **jamais poussée**. Ajouter un champ à une de ses entités et le faire apparaître partout. Exemple : `phone` sur `treatment_center`.
  1. Ajouter la colonne dans le `CREATE TABLE` et dans les `INSERT` de `recycling.sql`, puis recharger la base.
  2. Repository : ajouter la colonne dans les `INSERT` / `UPDATE`.
  3. Logic : ajouter la validation.
  4. Formulaire : ajouter un champ (`v-model`).
  5. Fiche et liste : afficher la valeur.

  Refaire l'exercice jusqu'à le faire seul en moins de 15 minutes. Ensuite, s'entraîner à ajouter une route, par exemple `GET /api/waste-types/:id/collections`.

---

## Conformité aux consignes du prof (au 03/12 au soir)

Sources : planning `ESSCA_EFREI_Budapest_SzaboZs_2026Fall-v6.pdf`, slides `oo_04a_UML`, `oo_01_solid_layering_orm`, `oo_02_git`.

| Exigence du prof | État | Reste |
|---|---|---|
| SQL complet + JSON, au moins 10 lignes par table importante | ✅ | – |
| Au moins 5 champs non-clé par table importante | ✅ (`problem_note` ajouté à `collection`) | – |
| `.gitignore`, README, au moins 2 commits par membre, plusieurs branches | ✅ | – |
| Front et back connectés, CRUD complet, authentification (bcrypt) et autorisation | ✅ | – |
| Logique métier au-delà du CRUD | ✅ stats (Hadi), tournée (Amadéo), règles 4a / 5a / 5b (Jules) | – |
| *« NO LOGIC, NO SQL IN THE SERVERSIDE CONTROLLERS »* | ⚠️ fait pour la tournée, les centres, les points et les stats ; restent les types de déchets et les collectes | J7 |
| Git : `main` ne contient que des merges `--no-ff`, `main` + `develop` | ✅ depuis le 03/12 | règles 1 à 3 |
| 1 use case par membre | ✅ UC-A (Jules), UC-B (Amadéo), UC-C (Hadi) | – |
| Wireframe, activité, séquence, composants par membre | ✅ | – |
| Wireframes avec leurs transitions | ⚠️ Amadéo et Hadi ✅ ; Jules à compléter | J10 |
| Diagramme de classes : tous les objets JS, classes futures, chaque type de relation | ✅ modèle, serveur, objets centraux, les 5 relations et les classes futures (Hadi, 3 pages) ; front en 3 pages (Jules, `class_diagram_client.pdf`) | – |
| Diagrammes à jour par rapport au code (09/12) | ✅ use cases, BD, diagrammes membres, couche logique de Hadi et d'Amadéo ; ⚠️ 7a côté serveur, couche logique de Jules | J8, J7 |
| PDF unique avec du texte | ✅ 27 pages, régénéré le 03/12 avec le travail de Hadi et le diagramme de classes client de Jules ; à régénérer après J7, J8, J10 | Amadéo |
| Gantt réel | ✅ à jour au 03/12 ; à compléter avant l'examen | Amadéo |

---

## Historique : déjà fait

- **03/12, Amadéo** :
  - authentification et autorisation (Passport, bcrypt, session, `requireRole`) ;
  - tournée du chauffeur (`GET /api/collections/mine`, `PATCH /api/collections/:id/status`, `MyRoundView.vue`, 14 collectes de test) ;
  - couche logique modèle : `utils/businessError.js` (`BusinessError`, `sendError`), `logic/roundLogic.js`, `logic/collectionLogic.js` (`STATUSES`, `validateWastes`) ;
  - « Report a problem » : colonne `collection.problem_note` (5e champ non-clé), un chauffeur annule sa tournée seulement avec une note, affichage dans « My round » et sur la fiche ; confirmation quand aucun déchet n'est saisi ;
  - use cases (vue d'ensemble, UC-A, UC-B) et diagrammes de BD (vue conceptuelle, structure des tables) refaits avec une source dans le dépôt ;
  - diagrammes membres et de composants d'Amadéo à jour, Gantt réel, PDF global de 22 pages, README ;
  - branche `develop` créée, merges `--no-ff` dans `main` ; installation neuve testée avec Node 24.
- **03/12, Jules** :
  - API et pages des types de déchets et des collectes (lignes `wastes` en transaction) ;
  - règles du formulaire de collecte : 4a (centre pris du point), 5a (pas de date passée), 5b (chauffeur déjà pris → 409 → « Save anyway ») ;
  - diagramme de composants et diagrammes membres à jour.
- **03/12, Hadi** :
  - les 4 VIEW, l'API `/api/stats` avec filtres, la page `/stats` et l'encadré charge / recyclage d'un centre ;
  - règle « centre actif » pour les points de collecte (`checkCenter`, liste des centres actifs dans le formulaire) ;
  - diagrammes membres, diagramme de composants et diagramme de classes refaits d'après le code.
- **03/12 au soir, Hadi** : couche logique (`treatmentCenterLogic`, `collectionPointLogic`, `statsLogic`), use case UC-C « Manage collection points », transitions de son wireframe, diagramme de classes complété (5 relations, objets centraux, classes futures, 3 pages).
- **26/11, Hadi** : CRUD des centres de traitement et des points de collecte, sur lequel le reste du code a été calqué.
