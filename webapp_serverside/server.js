require('dotenv').config()
const express = require('express')
const cors = require('cors')
const session = require('express-session')
const passport = require('./utils/passport')

const authController = require('./controllers/authController')
const treatmentCenterController = require('./controllers/treatmentCenterController')
const collectionPointController = require('./controllers/collectionPointController')
const wasteTypeController = require('./controllers/wasteTypeController')
const collectionController = require('./controllers/collectionController')
const statsController = require('./controllers/statsController')

// The session cookie is signed with this secret: refuse to start without it
if (!process.env.SESSION_SECRET) {
  console.error('SESSION_SECRET is missing in webapp_serverside/.env (see .env.example)')
  process.exit(1)
}

const app = express()

// Only the Vue frontend may call the API, with its cookie (credentials)
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:8080',
  credentials: true
}))
app.use(express.json())

// Session kept in server memory, identified by the 'connect.sid' cookie
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false, // no cookie until someone logs in
  cookie: {
    httpOnly: true, // not readable from JavaScript
    sameSite: 'lax',
    maxAge: 1000 * 60 * 60 * 4 // 4 hours
  }
}))
app.use(passport.initialize())
app.use(passport.session()) // fills req.user from the session

// Files of the static folder, e.g. http://localhost:9000/static/ping.txt
app.use('/static', express.static(__dirname + '/static'))

// API routes, e.g. http://localhost:9000/api/treatment-centers
app.use('/api/auth', authController)
app.use('/api/treatment-centers', treatmentCenterController)
app.use('/api/collection-points', collectionPointController)
app.use('/api/waste-types', wasteTypeController)
app.use('/api/collections', collectionController)
app.use('/api/stats', statsController)

app.listen(process.env.PORT, () => {
  console.log(`Server listening on http://localhost:${process.env.PORT}`)
})
