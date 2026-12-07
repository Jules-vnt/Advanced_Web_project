"""Build the three component diagrams (one per member).

The system is cut into VERTICAL components: one component per business
feature (waste types, collections, treatment centers...). Each box is a
group of classes: its Vue pages, its Express controller / logic / repository
and its MySQL table. Shared parts and possible future components are boxes
too. Each member's diagram puts that member's components in green.

Run from the repository root:
    python docs/diagrams/src/make_components.py
then export each HTML file with export_pdf.py.
"""
import json
import textwrap
from pathlib import Path

HERE = Path(__file__).parent

# id: (name, kind, {layer: [classes]}, provided interface or None)
# kind = feature | shared | future
COMPONENTS = {
    'wasteTypes': ('Waste type catalogue', 'feature', {
        'client': ['WasteTypesView', 'WasteTypeView', 'WasteTypeFormView', 'routes/wasteTypes', 'enums/wasteCategories'],
        'server': ['wasteTypeController', 'wasteTypeLogic', 'wasteTypeRepository'],
        'db': ['waste_type']}, ('IWasteTypes', '/api/waste-types')),
    'collections': ('Collection management', 'feature', {
        'client': ['CollectionsView', 'CollectionView', 'CollectionFormView', 'routes/collections', 'enums/collectionStatuses'],
        'server': ['collectionController', 'collectionLogic', 'collectionRepository'],
        'db': ['collection', 'collection_waste']}, ('ICollections', '/api/collections')),
    'round': ('Driver round', 'feature', {
        'client': ['MyRoundView'],
        'server': ['roundLogic', 'PATCH /collections/:id/status', 'collectionRepository.setStatus'],
        'db': ['collection.status', 'problem_note']}, ('IRound', 'PATCH .../status')),
    'centers': ('Treatment centers', 'feature', {
        'client': ['TreatmentCentersView', 'TreatmentCenterView', 'TreatmentCenterFormView', 'routes/treatmentCenters'],
        'server': ['treatmentCenterController', 'treatmentCenterLogic', 'treatmentCenterRepository'],
        'db': ['treatment_center']}, ('ITreatmentCenters', '/api/treatment-centers')),
    'points': ('Collection points', 'feature', {
        'client': ['CollectionPointsView', 'CollectionPointView', 'CollectionPointFormView', 'routes/collectionPoints', 'enums/pointTypes'],
        'server': ['collectionPointController', 'collectionPointLogic', 'collectionPointRepository'],
        'db': ['collection_point']}, ('ICollectionPoints', '/api/collection-points')),
    'stats': ('Statistics', 'feature', {
        'client': ['StatsView', 'routes/stats'],
        'server': ['statsController', 'statsLogic', 'statsRepository'],
        'db': ['v_waste_by_type', 'v_center_load', 'v_recycling_rate', 'v_monthly_collections']}, ('IStats', '/api/stats')),
    'auth': ('Authentication', 'feature', {
        'client': ['LoginView', 'LogoutView', 'services/auth'],
        'server': ['authController', 'utils/passport', 'middleware/auth (requireLogin, requireRole)', 'userRepository', 'bcrypt'],
        'db': ['app_user']}, ('IAuth', '/api/auth + requireRole')),

    'shell': ('Application shell', 'shared', {
        'client': ['main.js', 'App.vue', 'router/index', 'sections.js', 'HomeView', 'AppNavbar', 'AppFooter']}, None),
    'ui': ('Shared UI kit', 'shared', {
        'client': ['EntityForm', 'ItemActions', 'PageHeader']}, None),
    'apiClient': ('API client', 'shared', {
        'client': ['services/api.js (fetch, credentials: include)']}, None),
    'server': ('Express server', 'shared', {
        'server': ['server.js', 'express-session', 'cors', 'express.json', 'passport.session']}, None),
    'data': ('Data access', 'shared', {
        'server': ['utils/db (mysql2 pool)', 'utils/sqlErrors', 'utils/businessError']}, None),
    'mysql': ('MySQL database recycling', 'shared', {
        'db': ['data/recycling.sql', '6 tables', '4 views', 'test data (data/*.json)']}, None),

    'invoicing': ('Invoicing', 'future', {
        'idea': ['bill each collection: quantity_kg × price_per_ton', 'InvoicesView, invoiceController, invoice table']}, None),
    'scale': ('Weighbridge import', 'future', {
        'idea': ['the truck scale sends the weights', 'fills collection_waste.quantity_kg automatically']}, None),
    'routing': ('Route planning and map', 'future', {
        'idea': ['map of the points (latitude, longitude)', 'shortest order of points for a truck']}, None),
    'export': ('Report export', 'future', {
        'idea': ['download the statistics as PDF / CSV', 'monthly report for the city']}, None),
    'notify': ('Notifications', 'future', {
        'idea': ['email / SMS to the driver', 'when a round is planned or changed']}, None),
    'userAdmin': ('User administration', 'future', {
        'idea': ['the manager creates and disables drivers', 'UsersView, userController']}, None),
}

# Links from a component to the interface of another component
FEATURE_LINKS = [
    ('collections', 'wasteTypes'), ('collections', 'points'), ('collections', 'centers'),
    ('points', 'centers'), ('round', 'collections'), ('round', 'auth'),
]

MEMBERS = {
    'jules_venot': {
        'name': 'Jules Venot', 'own': ['wasteTypes', 'collections'],
        'part': 'waste types and collections',
        'future': ['invoicing', 'scale'],
        'future_links': [('invoicing', 'collections'), ('invoicing', 'wasteTypes'), ('scale', 'collections')],
        'text': [
            '<b>Waste type catalogue</b>: 3 Vue pages, a route file and the categories enum on the client; controller → logic → repository on the server; the table waste_type. It offers IWasteTypes to the rest of the system.',
            '<b>Collection management</b>: the biggest component. Its form needs the waste types, the points and the centers, so it requires IWasteTypes, ICollectionPoints and ITreatmentCenters. One collection is saved with its waste lines (collection + collection_waste) in one SQL transaction.',
            '<b>Future</b>: Invoicing would reuse ICollections and IWasteTypes (quantity × price per ton); a weighbridge could fill the quantities through ICollections.',
        ],
    },
    'hadi_daccache': {
        'name': 'Hadi Daccache', 'own': ['centers', 'points', 'stats'],
        'part': 'treatment centers, collection points and statistics',
        'future': ['routing', 'export'],
        'future_links': [('routing', 'points'), ('routing', 'centers'), ('export', 'stats')],
        'text': [
            '<b>Treatment centers</b> and <b>Collection points</b>: each one has its 3 Vue pages, its controller / logic / repository and its table. A point is linked to the center that serves it, so Collection points requires ITreatmentCenters.',
            '<b>Statistics</b>: StatsView reads IStats; on the server statsRepository only reads the 4 SQL views (JOIN + GROUP BY), so it has no table of its own.',
            '<b>Future</b>: Route planning would use the coordinates of the points and centers; Report export would turn IStats into PDF / CSV files.',
        ],
    },
    'amadeo_berthelot': {
        'name': 'Amadéo Berthelot', 'own': ['auth', 'round', 'shell'],
        'part': 'authentication, the driver round and the application shell',
        'future': ['notify', 'userAdmin'],
        'future_links': [('notify', 'round'), ('userAdmin', 'auth')],
        'text': [
            '<b>Authentication</b>: login / logout pages, passport + bcrypt and the session on the server, the app_user table. It offers IAuth: every write route of the business components calls requireRole(\'manager\').',
            '<b>Driver round</b>: MyRoundView shows the collections of the logged driver; roundLogic checks the round belongs to him before the status changes. It requires ICollections and IAuth.',
            '<b>Application shell</b>: main.js, App.vue, the router and the navbar that load every page. <b>Future</b>: notifications to drivers, and a user administration that extends Authentication.',
        ],
    },
}

FEATURES = ['wasteTypes', 'collections', 'round', 'centers', 'points', 'stats']


def wrap_lines(layers, width):
    """One heading line per layer (Vue / Express / MySQL), then its classes."""
    lines = []
    for layer, items in layers.items():
        if layer == 'idea':
            for item in items:
                lines += [['', t] for t in textwrap.wrap(item, width, break_long_words=False)]
            continue
        lines.append([{'client': 'Vue (front end)', 'server': 'Express (back end)', 'db': 'MySQL (database)'}[layer], ''])
        lines += [['', c] for c in textwrap.wrap(', '.join(items), width, break_long_words=False, break_on_hyphens=False)]
    return lines


OWNER = {c: m['name'].split()[0] for m in MEMBERS.values() for c in m['own']}


def diagram(key, m):
    own = set(m['own'])
    feats = sorted(FEATURES, key=lambda f: (f not in own, FEATURES.index(f)))
    boxes = []

    def add(cid, x, y, w):
        name, kind, layers, iface = COMPONENTS[cid]
        role = 'own' if cid in own else kind
        chars = int((w - 30) / 6.9)
        boxes.append({'id': cid, 'x': x, 'y': y, 'w': w, 'name': name, 'kind': kind, 'role': role,
                      'owner': OWNER.get(cid, ''), 'lines': wrap_lines(layers, chars), 'iface': iface})

    # Row A: authentication (when it belongs to another member) + future components
    row_a = (['auth'] if 'auth' not in own else []) + m['future']
    # Row B: the business components, the member's own first
    row_b = feats + (['auth'] if 'auth' in own else [])
    xa = 40
    for cid in row_a:
        w = 360 if cid == 'auth' else 330
        add(cid, xa, 90, w)
        xa += w + 40
    n = len(row_b)
    gap = 18
    w = (1840 - 80 - (n - 1) * gap) // n
    for i, cid in enumerate(row_b):
        add(cid, 40 + i * (w + gap), 480, w)
    # Row C: shared back end (left) and shared front end (right)
    back = ['server', 'data', 'mysql']
    front = ['shell', 'ui', 'apiClient']
    for i, cid in enumerate(back):
        add(cid, 40 + i * 300, 790, 260)
    for i, cid in enumerate(front):
        add(cid, 1800 - (len(front) - i) * 300 + 40, 790, 260)

    links = [l for l in FEATURE_LINKS if l[0] in row_b and l[1] in row_a + row_b]
    links += m['future_links']
    return {
        'title': f'Component diagram — {m["name"]}: {m["part"]}',
        'member': m['name'], 'boxes': boxes, 'links': links, 'text': m['text'],
        'rowB': row_b, 'back': back, 'front': front,
    }


TEMPLATE = (HERE / 'component_template.html').read_text(encoding='utf-8')

for key, m in MEMBERS.items():
    data = diagram(key, m)
    out = HERE / f'component_{key}.html'
    out.write_text(TEMPLATE.replace('__TITLE__', data['title']).replace('__DATA__', json.dumps(data, ensure_ascii=False)),
                   encoding='utf-8')
    print('written', out.name, len(data['boxes']), 'boxes')
