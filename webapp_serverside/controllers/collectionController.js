// Routes mounted on /api/collections (see server.js)
const express = require('express')
const collectionRepository = require('../repositories/collectionRepository')
const { sendDbError } = require('../utils/sqlErrors')
const { requireRole } = require('../middleware/auth')

const router = express.Router()

// Same values as the collection.status ENUM (and src/enums/collectionStatuses.js on the front)
const STATUSES = ['planned', 'in_progress', 'completed', 'cancelled']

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
  if (c.wastes != null && !Array.isArray(c.wastes)) return 'The wastes must be a list'
  const seen = []
  for (const w of c.wastes || []) {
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

// GET /api/collections
router.get('/', async (req, res) => {
  try {
    res.json(await collectionRepository.findAll())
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
router.post('/', requireRole('manager'), async (req, res) => {
  const error = validate(req.body)
  if (error) {
    return res.status(400).json({ error })
  }
  try {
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
