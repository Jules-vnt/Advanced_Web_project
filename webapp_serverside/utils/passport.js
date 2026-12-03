// Authentication with Passport: username + password checked against app_user (bcrypt hash).
// After login, only the user_id is stored in the session; the user is reloaded on each request.
const passport = require('passport')
const LocalStrategy = require('passport-local').Strategy
const bcrypt = require('bcrypt')
const userRepository = require('../repositories/userRepository')

// Same answer for "unknown user" and "wrong password": do not tell which one was wrong
const LOGIN_FAILED = { message: 'Wrong username or password' }

passport.use(new LocalStrategy(async (username, password, done) => {
  try {
    const user = await userRepository.getByUsername(username)
    if (!user) {
      return done(null, false, LOGIN_FAILED)
    }
    // bcrypt.compare hashes the typed password with the salt stored in the hash and compares
    const ok = await bcrypt.compare(password, user.password_hash)
    if (!ok) {
      return done(null, false, LOGIN_FAILED)
    }
    if (!user.is_active) {
      return done(null, false, { message: 'This account is disabled' })
    }
    return done(null, user)
  } catch (err) {
    return done(err)
  }
}))

// Session <- user: keep only the id
passport.serializeUser((user, done) => {
  done(null, user.user_id)
})

// Session -> req.user: reload the user (so a disabled account or a new role applies at once)
passport.deserializeUser(async (id, done) => {
  try {
    const user = await userRepository.getById(id)
    if (!user || !user.is_active) {
      return done(null, false)
    }
    done(null, user)
  } catch (err) {
    done(err)
  }
})

module.exports = passport
