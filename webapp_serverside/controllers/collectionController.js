// Routes mounted on /api/collections (see server.js)
// HTTP only: the rules are in logic/collectionLogic.js (manager form) and
// logic/roundLogic.js (driver round), the SQL in repositories/.
const express = require('express')
const { requireLogin, requireRole } = require('../middleware/auth')
const collectionLogic = require('../logic/collectionLogic')
const roundLogic = require('../logic/roundLogic')
const { sendError } = require('../utils/businessError')

const router = express.Router()

// GET /api/collections
router.get('/', async (req, res) => {
  try {
    res.json(await collectionLogic.list())
  } catch (err) {
    sendError(res, err, 'collections')
  }
})

// GET /api/collections/mine -> rounds of the logged-in driver (use case UC-B).
// Declared BEFORE '/:id', otherwise Express would read "mine" as an id.
router.get('/mine', requireLogin, async (req, res) => {
  try {
    res.json(await roundLogic.findMine(req.user))
  } catch (err) {
    sendError(res, err, 'collections')
  }
})

// GET /api/collections/:id
router.get('/:id', async (req, res) => {
  try {
    res.json(await collectionLogic.get(req.params.id))
  } catch (err) {
    sendError(res, err, 'collection')
  }
})

// POST /api/collections
// Body: the collection fields + wastes: [{ waste_type_id, quantity_kg, is_sorted }]
// + force: true when the manager confirmed a driver who already has a round that day
router.post('/', requireRole('manager'), async (req, res) => {
  try {
    res.status(201).json(await collectionLogic.create(req.body))
  } catch (err) {
    // A point, center or waste type id that does not exist gives a 400 (see utils/sqlErrors.js)
    sendError(res, err, 'collection')
  }
})

// PUT /api/collections/:id
router.put('/:id', requireRole('manager'), async (req, res) => {
  try {
    res.json(await collectionLogic.update(req.params.id, req.body))
  } catch (err) {
    sendError(res, err, 'collection')
  }
})

// PATCH /api/collections/:id/status   body: { status, wastes?, problem_note? }
// The rules of the round (who, which transition, weights) are in logic/roundLogic.js:
// the controller only reads the request and sends the answer.
router.patch('/:id/status', requireLogin, async (req, res) => {
  const { status, wastes, problem_note } = req.body || {}
  try {
    res.json(await roundLogic.changeStatus(req.user, req.params.id, status, wastes, problem_note))
  } catch (err) {
    sendError(res, err, 'collection')
  }
})

// DELETE /api/collections/:id (its waste lines are deleted too, ON DELETE CASCADE)
router.delete('/:id', requireRole('manager'), async (req, res) => {
  try {
    await collectionLogic.remove(req.params.id)
    res.status(204).end()
  } catch (err) {
    sendError(res, err, 'collection')
  }
})

module.exports = router
