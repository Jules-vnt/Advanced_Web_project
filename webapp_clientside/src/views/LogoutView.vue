<template>
  <div class="container py-5">
    <h1>Logout</h1>
    <p v-if="error" class="text-danger" role="alert">Could not log out: {{ error }}</p>
    <p v-else-if="done" class="text-muted">
      You are logged out. <router-link to="/login">Log in again</router-link>
    </p>
    <p v-else class="text-muted">Signing out...</p>
  </div>
</template>

<script>
import { logout } from '@/services/auth'

export default {
  name: 'LogoutView',
  data() {
    return { done: false, error: null }
  },
  // Opening this page logs out (POST /api/auth/logout destroys the session on the server)
  async mounted() {
    try {
      await logout()
      this.done = true
    } catch (err) {
      this.error = err.message
    }
  }
}
</script>
