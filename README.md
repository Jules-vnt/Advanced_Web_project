# Waste & Recycling Management

## Members
- Jules Venot
- Amadeo Berthelot
- Hadi Daccache

## Topic
A database and web application to manage household waste collection and recycling.

## Repository
- `data/` – MySQL script (`recycling.sql`: drop + create + insert), fake JSON data (one file per table) and the ER / table diagrams (`recycling_diagrams.pdf`, a copy of `docs/diagrams/database.pdf`)
- `docs/project_documents.pdf` – all documents in one PDF (use case diagrams, database diagrams, Gantt, member diagrams, component diagrams, class diagram)
- `docs/diagrams/` – each diagram on its own (rebuild the global PDF with `python3 docs/build_documents.py`)
- `webapp_clientside/` – Vue.js frontend (see *Pages* below)
- `webapp_serverside/` – Node.js / Express server (REST API on top of the MySQL database)
  - `server.js` – entry point, mounts the routes
  - `utils/db.js` – MySQL connection pool (`mysql2/promise`), `utils/sqlErrors.js` – MySQL errors → 400 / 409,
    `utils/businessError.js` – `BusinessError` (a broken business rule) and `sendError()` for the controllers
  - `utils/passport.js` – login check (bcrypt), `middleware/auth.js` – `requireLogin` / `requireRole`
  - `repositories/` – SQL queries only, one file per table (+ `statsRepository` on the SQL views)
  - `logic/` – business rules (validation, state of a round, who may do what), no SQL and no HTTP
  - `controllers/` – Express routes only: read the request, call the logic, send the HTTP answer

## Database
```
mysql -u root -p < data/recycling.sql
```
Test accounts (table `app_user`): every account uses the password `password123` (stored as a bcrypt hash).
Managers: `jvenot`, `aberthelot`, `hdaccache` – drivers: `mdupont`, `cvasseur`, `kbenali`, ...
`mdupont` (Marc Dupont) has two planned rounds on 3 December 2026 to try the driver round.
Collections 14 and 19 were cancelled by their driver with a problem note (`collection.problem_note`).

The end of the script creates 4 views used by the Statistics page (JOIN + GROUP BY):
`v_waste_by_type`, `v_center_load`, `v_recycling_rate`, `v_monthly_collections`.

## Run the server
```
cd webapp_serverside
npm install
cp .env.example .env     # then put your MySQL user/password and a SESSION_SECRET in .env
npm start
```
Check: http://localhost:9000/static/ping.txt and http://localhost:9000/api/treatment-centers

REST API (JSON). *Public* = visitors too, *login* = any logged-in user, *manager* = role `manager`:

| Resource | Route | Who |
|---|---|---|
| `/api/auth` | `POST /login` (body `{ username, password }`), `POST /logout`, `GET /me` | public |
| `/api/treatment-centers` | `GET /`, `GET /:id`, `GET /:id/collection-points` | public |
| | `POST /`, `PUT /:id`, `DELETE /:id` | manager |
| `/api/collection-points` | `GET /`, `GET /:id`, `GET /:id/collections` | public |
| | `POST /`, `PUT /:id`, `DELETE /:id` | manager |
| `/api/waste-types` | `GET /`, `GET /:id` | public |
| | `POST /`, `PUT /:id`, `DELETE /:id` | manager |
| `/api/collections` | `GET /`, `GET /:id` (with its waste lines) | public |
| | `POST /`, `PUT /:id`, `DELETE /:id` (collection + waste lines in one transaction) | manager |
| | `GET /mine` – rounds of the logged-in driver | login |
| | `PATCH /:id/status` (body `{ status, wastes?, problem_note? }`) – driver round | login (own rounds; a driver cancels only by reporting a problem) |
| `/api/stats` | `GET /waste-by-type`, `/center-load`, `/recycling-rate`, `/monthly` (optional filters) | public |

Errors come back as `{ "error": "..." }`: 400 invalid data, 401 not logged in, 403 wrong role or not your round,
404 unknown id, 409 delete refused by a foreign key (e.g. a treatment center that still has collections),
409 on `POST /api/collections` when the driver already has a round that day (sent again with `"force": true` to save anyway).
A collection point can only be linked to an existing, active treatment center (400 `Unknown treatment center` /
`This treatment center is closed`); when editing, a point may keep the center it already has even if it closed since.
Same rule for a collection: it is only sent to an existing, active treatment center (400 `Unknown treatment center` /
`This treatment center is closed`); when editing, it may keep its current center even if it closed since.

### Authentication and roles
- Login with Passport (`passport-local`): the password is checked with `bcrypt.compare` against `app_user.password_hash`.
  The session (`express-session`, cookie `connect.sid`, httpOnly) keeps only the `user_id`.
- Authorization (`middleware/auth.js`): every `GET` is public (visitors need no account);
  `POST` / `PUT` / `DELETE` need a **manager** (`requireRole('manager')`).
  Not logged in → **401**, logged in without the right role → **403**.
- Frontend: `services/auth.js` keeps the logged-in user; the navbar shows it, New/Edit/Delete buttons
  are hidden for visitors and drivers, and the router sends `.../new` and `.../edit` pages to `/login`.
- Driver round (rules in `logic/roundLogic.js`): a driver starts a planned round (`planned → in_progress`) and
  completes it with the weighed waste (`→ completed`, confirmation asked when no waste is recorded).
  He can cancel his own round only with "Report a problem" (`problem_note` required); a manager can cancel any round.

## Run the frontend
```
cd webapp_clientside
npm install
cp .env.example .env     # VUE_APP_API_URL = address of the server
npm run serve
```
Every page reads and writes through the server (MySQL); the JSON files of `data/` are no longer used by the app.

## Pages
| Page | Route | Who |
|---|---|---|
| Waste types, collection points, collections, treatment centers | `/waste-types`, `/collection-points`, `/collections`, `/treatment-centers` + `/:id` datasheets | everyone |
| New / edit forms | `.../new`, `.../:id/edit` | manager |
| Statistics (SQL views) | `/stats` | everyone |
| My round (start / complete my collection rounds) | `/my-round` | logged-in driver |
| Login / logout | `/login`, `/logout` | everyone |
