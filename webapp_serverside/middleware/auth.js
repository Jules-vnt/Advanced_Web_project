// Authorization middlewares, to put in front of a route:
//   router.post('/', requireRole('manager'), async (req, res) => { ... })
//   router.patch('/:id/status', requireLogin, async (req, res) => { ... })

// 401 Unauthorized = "who are you?": nobody is logged in
function requireLogin(req, res, next) {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ error: 'You must be logged in' })
  }
  next()
}

// 403 Forbidden = "I know who you are, but you are not allowed"
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: 'You must be logged in' })
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: `Only a ${roles.join(' or ')} can do this` })
    }
    next()
  }
}

module.exports = { requireLogin, requireRole }
