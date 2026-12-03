// Routes mounted on /api/collections (see server.js)
const express = require('express')
const collectionRepository = require('../repositories/collectionRepository')
const { sendDbError } = require('../utils/sqlErrors')
const { requireLogin, requireRole } = require('../middleware/auth')

const router = express.Router()

// Same values as the collection.status ENUM (and src/enums/collectionStatuses.js on the front)
const STATUSES = ['planned', 'in_progress', 'completed', 'cancelled']

// Checks the waste lines [{ waste_type_id, quantity_kg, is_sorted }], or null if they are valid
// (also used by PATCH /:id/status when a driver completes a round)
function validateWastes(wastes) {
  if (wastes != null && !Array.isArray(wastes)) return 'The wastes must be a list'
  const seen = []
  for (const w of wastes || []) {
    if (!w.waste_type_id) return 'Each waste line needs a waste type'
    if (isNaN(w.quantity_kg) || Number(w.quantity_kg) <= 0) {
      return 'Each waste quantity must be more than 0 kg'
    }
    // (collection_id, waste_type_id) is the primary key of collection_waste
    if (seen.includes(Number(w.waste_type_id))) return 'The same waste type is listed twice'
    seen.push(Number(w.waste_type_id))
  }
  return null
}

// Returns an error message, or null if the body is valid
function validate(c) {
  if (!c) return 'The body is missing'
  if (!c.point_id) return 'The collection point is required'
  if (!c.center_id) return 'The treatment center is required'
  // Date sent by <input type="date">: YYYY-MM-DD
  if (!c.collection_date || !/^\d{4}-\d{2}-\d{2}$/.test(c.collection_date) ||
      isNaN(new Date(c.collection_date))) {
    return 'The date is required (YYYY-MM-DD)'
  }
  if (c.status && !STATUSES.includes(c.status)) {
    return 'The status must be one of: ' + STATUSES.join(', ')
  }
  return validateWastes(c.wastes)
}

// GET /api/collections
router.get('/', async (req, res) => {
  try {
    res.json(await collectionRepository.findAll())
  } catch (err) {
    sendDbError(res, err, 'collections')
  }
})

// GET /api/collections/mine -> rounds of the logged-in driver (use case UC-B).
// Declared BEFORE '/:id', otherwise Express would read "mine" as an id.
router.get('/mine', requireLogin, async (req, res) => {
  try {
    res.json(await collectionRepository.findByDriver(req.user.full_name))
  } catch (err) {
    sendDbError(res, err, 'collections')
  }
})

// GET /api/collections/:id
router.get('/:id', async (req, res) => {
  try {
    const collection = await collectionRepository.findById(req.params.id)
    if (!collection) {
      return res.status(404).json({ error: 'Collection not found' })
    }
    res.json(collection)
  } catch (err) {
    sendDbError(res, err, 'collection')
  }
})

// POST /api/collections
// Body: the collection fields + wastes: [{ waste_type_id, quantity_kg, is_sorted }]
// + force: true when the manager confirmed a driver who already has a round that day
router.post('/', requireRole('manager'), async (req, res) => {
  const error = validate(req.body)
  if (error) {
    return res.status(400).json({ error })
  }
  // Rule 5a: a new round cannot be planned in the past (an old one can still be edited with PUT).
  // Both dates are 'YYYY-MM-DD' strings, so comparing the strings compares the dates.
  if (req.body.collection_date < new Date().toISOString().slice(0, 10)) {
    return res.status(400).json({ error: 'The date cannot be in the past' })
  }
  try {
    // Rule 5b: warn when the driver is already busy that day, unless the manager confirmed (force)
    const { driver_name, collection_date, force } = req.body
    if (driver_name && force !== true &&
        await collectionRepository.isDriverBooked(driver_name, collection_date)) {
      return res.status(409).json({ error: 'This driver already has a round that day' })
    }
    const id = await collectionRepository.create(req.body)
    res.status(201).json(await collectionRepository.findById(id))
  } catch (err) {
    // A point, center or waste type id that does not exist gives a 400 (see utils/sqlErrors.js)
    sendDbError(res, err, 'collection')
  }
})

// PUT /api/collections/:id
router.put('/:id', requireRole('manager'), async (req, res) => {
  const error = validate(req.body)
  if (error) {
    return res.status(400).json({ error })
  }
  try {
    const updated = await collectionRepository.update(req.params.id, req.body)
    if (!updated) {
      return res.status(404).json({ error: 'Collection not found' })
    }
    res.json(await collectionRepository.findById(req.params.id))
  } catch (err) {
    sendDbError(res, err, 'collection')
  }
})

// Status changes allowed during a round. completed and cancelled are final.
// Cancelling is a manager decision; a driver can only start and complete his own rounds.
const NEXT_STATUS = {
  planned: ['in_progress', 'cancelled'],
  in_progress: ['completed', 'cancelled'],
  completed: [],
  cancelled: []
}

// PATCH /api/collections/:id/status   body: { status, wastes? }
// wastes (the weighed waste) can be sent when the round is completed.
router.patch('/:id/status', requireLogin, async (req, res) => {
  const { status, wastes } = req.body || {}
  if (!STATUSES.includes(status)) {
    return res.status(400).json({ error: 'The status must be one of: ' + STATUSES.join(', ') })
  }
  const wastesError = validateWastes(wastes)
  if (wastesError) {
    return res.status(400).json({ error: wastesError })
  }
  try {
    const collection = await collectionRepository.findById(req.params.id)
    if (!collection) {
      return res.status(404).json({ error: 'Collection not found' })
    }
    const isManager = req.user.role === 'manager'
    // 403: a driver only works on the rounds assigned to him
    if (!isManager && collection.driver_name !== req.user.full_name) {
      return res.status(403).json({ error: 'This round is not assigned to you' })
    }
    if (status === 'cancelled' && !isManager) {
      return res.status(403).json({ error: 'Only a manager can cancel a round' })
    }
    if (!NEXT_STATUS[collection.status].includes(status)) {
      return res.status(400).json({ error: `A round that is "${collection.status}" cannot become "${status}"` })
    }
    if (wastes && status !== 'completed') {
      return res.status(400).json({ error: 'The weights are entered when the round is completed' })
    }
    await collectionRepository.setStatus(req.params.id, status, wastes)
    res.json(await collectionRepository.findById(req.params.id))
  } catch (err) {
    sendDbError(res, err, 'collection')
  }
})

// DELETE /api/collections/:id (its waste lines are deleted too, ON DELETE CASCADE)
router.delete('/:id', requireRole('manager'), async (req, res) => {
  try {
    const deleted = await collectionRepository.remove(req.params.id)
    if (!deleted) {
      return res.status(404).json({ error: 'Collection not found' })
    }
    res.status(204).end()
  } catch (err) {
    sendDbError(res, err, 'collection')
  }
})

module.exports = router
