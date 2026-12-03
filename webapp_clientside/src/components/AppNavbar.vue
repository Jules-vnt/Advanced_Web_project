<template>
  <nav class="navbar navbar-expand-xl navbar-dark app-nav">
    <div class="container">
      <router-link class="navbar-brand fw-bold" to="/">
        <i class="bi bi-recycle" aria-hidden="true"></i> Waste &amp; Recycling
      </router-link>

      <button
        class="navbar-toggler"
        type="button"
        data-bs-toggle="collapse"
        data-bs-target="#mainMenu"
        aria-controls="mainMenu"
        aria-expanded="false"
        aria-label="Toggle navigation"
      >
        <span class="navbar-toggler-icon"></span>
      </button>

      <div id="mainMenu" class="collapse navbar-collapse">
        <ul class="navbar-nav me-auto">
          <li v-for="item in sections" :key="item.to" class="nav-item">
            <router-link class="nav-link" :to="item.to">{{ item.label }}</router-link>
          </li>
          <li class="nav-item">
            <router-link class="nav-link" to="/stats">Statistics</router-link>
          </li>
        </ul>
        <ul class="navbar-nav">
          <template v-if="auth.user">
            <li v-if="auth.user.role === 'driver'" class="nav-item">
              <router-link class="nav-link" to="/my-round">
                <i class="bi bi-truck" aria-hidden="true"></i> My round
              </router-link>
            </li>
            <li class="nav-item">
              <span class="navbar-text me-2">
                <i class="bi bi-person-circle" aria-hidden="true"></i>
                {{ auth.user.full_name }} <span class="badge text-bg-secondary">{{ auth.user.role }}</span>
              </span>
            </li>
            <li class="nav-item">
              <router-link class="nav-link" to="/logout">Logout</router-link>
            </li>
          </template>
          <li v-else class="nav-item">
            <router-link class="nav-link" to="/login">Login</router-link>
          </li>
        </ul>
      </div>
    </div>
  </nav>
</template>

<script>
import sections from '@/sections'
import { auth } from '@/services/auth'

export default {
  name: 'AppNavbar',
  data() {
    return { sections, auth }
  }
}
</script>

<style scoped>
.app-nav {
  background: var(--ink);
}

/* Keep every link on one line (the menu collapses below 1200px) */
.nav-link,
.navbar-text {
  white-space: nowrap;
}

.nav-link.router-link-active {
  color: var(--accent) !important;
  font-weight: 600;
}
</style>
