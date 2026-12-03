import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import { auth, loadUser, isManager } from '../services/auth'

const routes = [
  {
    path: '/',
    name: 'home',
    component: HomeView
  },
  {
    path: '/waste-types',
    name: 'waste-types',
    component: () => import('../views/WasteTypesView.vue')
  },
  {
    path: '/collection-points',
    name: 'collection-points',
    component: () => import('../views/CollectionPointsView.vue')
  },
  {
    path: '/collections',
    name: 'collections',
    component: () => import('../views/CollectionsView.vue')
  },
  {
    path: '/treatment-centers',
    name: 'treatment-centers',
    component: () => import('../views/TreatmentCentersView.vue')
  },
  {
    path: '/my-round',
    name: 'my-round',
    component: () => import('../views/MyRoundView.vue'),
    meta: { requiresLogin: true }
  },
  {
    path: '/login',
    name: 'login',
    component: () => import('../views/LoginView.vue')
  },
  {
    path: '/logout',
    name: 'logout',
    component: () => import('../views/LogoutView.vue')
  }
]

// Datasheet / new / edit routes: one file per entity in ./routes,
// loaded automatically so each entity's routes can be added separately.
const entityRoutes = require.context('./routes', false, /\.js$/)
entityRoutes.keys().forEach((file) => {
  routes.push(...entityRoutes(file).default)
})

const router = createRouter({
  history: createWebHistory(process.env.BASE_URL),
  routes
})

// Create and edit pages (".../new", ".../:id/edit") are for managers only.
// Before each page change: ask the server once who is logged in, then send others to /login.
// (The server checks it again on POST/PUT/DELETE: this guard only avoids showing a useless form.)
router.beforeEach(async (to) => {
  if (!auth.checked) {
    await loadUser()
  }
  const managerOnly = to.path.endsWith('/new') || to.path.endsWith('/edit')
  if (managerOnly && !isManager()) {
    return { path: '/login', query: { redirect: to.fullPath } }
  }
  // Pages for any logged-in user (e.g. /my-round)
  if (to.meta.requiresLogin && !auth.user) {
    return { path: '/login', query: { redirect: to.fullPath } }
  }
})

export default router
