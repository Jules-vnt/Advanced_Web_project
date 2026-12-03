<template>
  <div class="container py-5">
    <h1>Login</h1>
    <p class="text-muted">Sign in with your manager or driver account.</p>

    <!-- Already logged in -->
    <div v-if="auth.user" class="alert alert-success login-form">
      You are logged in as <strong>{{ auth.user.full_name }}</strong> ({{ auth.user.role }}).
      <router-link to="/logout">Log out</router-link>
    </div>

    <form v-else class="entity-form login-form" @submit.prevent="submit">
      <div v-if="needsLogin" class="alert alert-warning" role="alert">
        Please log in to open this page.
      </div>
      <div class="mb-3">
        <label for="login-username" class="form-label">Username</label>
        <input id="login-username" v-model.trim="username" type="text" class="form-control" autocomplete="username" required />
      </div>
      <div class="mb-3">
        <label for="login-password" class="form-label">Password</label>
        <input id="login-password" v-model="password" type="password" class="form-control" autocomplete="current-password" required />
      </div>
      <p v-if="error" class="text-danger" role="alert">{{ error }}</p>
      <button type="submit" class="btn-brand border-0" :disabled="sending">
        <i class="bi bi-box-arrow-in-right" aria-hidden="true"></i> Log in
      </button>
    </form>
  </div>
</template>

<script>
import { auth, login } from '@/services/auth'

export default {
  name: 'LoginView',
  data() {
    return {
      auth,
      username: '',
      password: '',
      error: null,
      sending: false
    }
  },
  computed: {
    // Set by the router guard when a visitor opened a manager-only page
    needsLogin() {
      return Boolean(this.$route.query.redirect)
    }
  },
  methods: {
    async submit() {
      this.sending = true
      this.error = null
      try {
        await login(this.username, this.password)
        // Go back to the page that asked for the login; otherwise a driver goes to his round
        const home = auth.user.role === 'driver' ? '/my-round' : '/'
        this.$router.push(this.$route.query.redirect || home)
      } catch (err) {
        this.error = err.message // e.g. "Wrong username or password"
        this.password = ''
      } finally {
        this.sending = false
      }
    }
  }
}
</script>

<style scoped>
.login-form {
  max-width: 420px;
}
</style>
