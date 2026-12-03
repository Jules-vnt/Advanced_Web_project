// SQL queries on the app_user table (login accounts: drivers and managers)
const pool = require('../utils/db')

// Full row, password_hash included: only used by the login check, never sent to the client
async function getByUsername(username) {
  const [rows] = await pool.query(
    'SELECT * FROM app_user WHERE username = ?',
    [username]
  )
  return rows[0] || null
}

// Public fields only: this is what ends up in req.user and in GET /api/auth/me
async function getById(id) {
  const [rows] = await pool.query(
    `SELECT user_id, username, email, full_name, role, is_active
     FROM app_user WHERE user_id = ?`,
    [id]
  )
  return rows[0] || null
}

module.exports = { getByUsername, getById }
