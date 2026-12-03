// Statistics page (read only, public)
export default [
  {
    path: '/stats',
    name: 'stats',
    component: () => import('../../views/StatsView.vue')
  }
]
