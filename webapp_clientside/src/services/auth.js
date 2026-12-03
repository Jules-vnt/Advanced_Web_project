// Who is logged in, shared by every component.
// reactive() makes the navbar, buttons and router guard update as soon as `user` changes.
// The real check is on the server (middleware/auth.js): this only hides what the user cannot do.
import { reactive } from 'vue'
import { authApi } from './api'

export const auth = reactive({
  user: null, // { user_id, username, full_name, role } or null for a visitor
  checked: false // true once we asked the server (GET /api/auth/me)
})

// Ask the server whether our session cookie belongs to someone (called once, on page load)
export async function loadUser() {
  try {
    auth.user = await authApi.me() // null for a visitor (204 No Content)
  } catch (err) {
    auth.user = null // the server is down: behave as a visitor
  }
  auth.checked = true
}

export async function login(username, password) {
  auth.user = await authApi.login(username, password) // throws 'Wrong username or password'
}

export async function logout() {
  try {
    await authApi.logout()
  } finally {
    auth.user = null
  }
}

export function isManager() {
  return auth.user !== null && auth.user.role === 'manager'
}
