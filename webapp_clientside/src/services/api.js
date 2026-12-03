// All the calls to the server, in one place.
// The URL comes from webapp_clientside/.env (VUE_APP_API_URL, see .env.example).
const API_URL = process.env.VUE_APP_API_URL || 'http://localhost:9000'

async function request(path, options = {}) {
  const response = await fetch(API_URL + path, {
    headers: { 'Content-Type': 'application/json' },
    // Send the session cookie (connect.sid) with every call, so the server knows who is logged in
    credentials: 'include',
    ...options
  })
  if (!response.ok) {
    // The server answers { error: '...' } (e.g. 409 when a delete is refused by a foreign key)
    let message = `Server error ${response.status} on ${path}`
    try {
      const body = await response.json()
      if (body && body.error) message = body.error
    } catch (e) {
      // No JSON body: keep the generic message
    }
    const error = new Error(message)
    error.status = response.status
    throw error
  }
  // DELETE may answer with no body
  if (response.status === 204) {
    return null
  }
  return response.json()
}

// The same five calls for every entity
function crud(resource) {
  const base = '/api/' + resource
  return {
    getAll: () => request(base),
    getById: (id) => request(`${base}/${id}`),
    create: (item) => request(base, { method: 'POST', body: JSON.stringify(item) }),
    update: (id, item) => request(`${base}/${id}`, { method: 'PUT', body: JSON.stringify(item) }),
    remove: (id) => request(`${base}/${id}`, { method: 'DELETE' })
  }
}

export const treatmentCentersApi = {
  ...crud('treatment-centers'),
  // Collection points served by one center
  getPoints: (id) => request(`/api/treatment-centers/${id}/collection-points`)
}
export const collectionPointsApi = {
  ...crud('collection-points'),
  // Collections done at one point
  getCollections: (id) => request(`/api/collection-points/${id}/collections`)
}
export const wasteTypesApi = crud('waste-types')
export const collectionsApi = {
  ...crud('collections'),
  // Driver round: rounds of the logged-in driver, and status changes
  // (+ weighed waste at the end, or the problem note when the round is cancelled)
  mine: () => request('/api/collections/mine'),
  setStatus: (id, status, wastes, problemNote) =>
    request(`/api/collections/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, wastes, problem_note: problemNote })
    })
}

// Read-only statistics (SQL VIEWs on the server).
// filters is an optional object, e.g. { center_id: 2 } or { from: '2026-09', to: '2026-12' }
function withQuery(path, filters = {}) {
  const query = new URLSearchParams(filters).toString()
  return query ? `${path}?${query}` : path
}
export const statsApi = {
  wasteByType: () => request('/api/stats/waste-by-type'),
  centerLoad: (filters) => request(withQuery('/api/stats/center-load', filters)),
  recyclingRate: (filters) => request(withQuery('/api/stats/recycling-rate', filters)),
  monthly: (filters) => request(withQuery('/api/stats/monthly', filters))
}

// Used by ItemActions: list path of a page ('/treatment-centers') -> its API
export const apiByBase = {
  '/treatment-centers': treatmentCentersApi,
  '/collection-points': collectionPointsApi,
  '/waste-types': wasteTypesApi,
  '/collections': collectionsApi
}

// Login / logout / who am I (see services/auth.js)
export const authApi = {
  login: (username, password) =>
    request('/api/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) }),
  logout: () => request('/api/auth/logout', { method: 'POST' }),
  me: () => request('/api/auth/me')
}
