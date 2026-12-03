// Routes mounted on /api/auth (see server.js)
const express = require('express')
const passport = require('../utils/passport')

const router = express.Router()

// Fields the client is allowed to see
function publicUser(user) {
  return {
    user_id: user.user_id,
    username: user.username,
    full_name: user.full_name,
    role: user.role
  }
}

// POST /api/auth/login   body: { username, password }
router.post('/login', (req, res, next) => {
  if (!req.body || !req.body.username || !req.body.password) {
    return res.status(400).json({ error: 'Username and password are required' })
  }
  // Custom callback: answer JSON instead of Passport's default redirect
  passport.authenticate('local', (err, user, info) => {
    if (err) {
      return next(err)
    }
    if (!user) {
      return res.status(401).json({ error: info ? info.message : 'Login failed' })
    }
    // req.logIn creates a new session (new id) and stores the user_id in it
    req.logIn(user, (loginErr) => {
      if (loginErr) {
        return next(loginErr)
      }
      res.json(publicUser(user))
    })
  })(req, res, next)
})

// POST /api/auth/logout
router.post('/logout', (req, res, next) => {
  req.logout((err) => {
    if (err) {
      return next(err)
    }
    // Remove the whole session from the server and the cookie from the browser
    req.session.destroy(() => {
      res.clearCookie('connect.sid')
      res.status(204).end()
    })
  })
})

// GET /api/auth/me -> the logged-in user, or 204 (no content) for a visitor.
// Being a visitor is normal, so it is not answered with an error code.
router.get('/me', (req, res) => {
  if (!req.isAuthenticated()) {
    return res.status(204).end()
  }
  res.json(publicUser(req.user))
})

module.exports = router
