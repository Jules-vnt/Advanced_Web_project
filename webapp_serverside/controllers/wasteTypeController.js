// Routes mounted on /api/waste-types (see server.js)
const express = require('express')
const wasteTypeRepository = require('../repositories/wasteTypeRepository')
const { sendDbError } = require('../utils/sqlErrors')
const { requireRole } = require('../middleware/auth')

const router = express.Router()

// Same values as the waste_type.category ENUM (and src/enums/wasteCategories.js on the front)
const CATEGORIES = [
  'plastic', 'glass', 'paper', 'cardboard', 'metal',
  'organic', 'electronic', 'textile', 'hazardous', 'other'
]

// Returns an error message, or null if the body is valid
function validate(w) {
  if (!w || !w.label || !String(w.label).trim()) return 'The label is required'
  if (!CATEGORIES.includes(w.category)) {
    return 'The category must be one of: ' + CATEGORIES.join(', ')
  }
  if (w.price_per_ton != null && w.price_per_ton !== '' &&
      (isNaN(w.price_per_ton) || Number(w.price_per_ton) < 0)) {
    return 'The price per ton must be a positive number'
  }
  // e.g. #2f5d43 (6 hexadecimal digits)
  if (w.color_code && !/^#[0-9a-fA-F]{6}$/.test(w.color_code)) {
    return 'The colour code must look like #RRGGBB'
  }
  return null
}

// GET /api/waste-types
router.get('/', async (req, res) => {
  try {
    res.json(await wasteTypeRepository.findAll())
  } catch (err) {
    sendDbError(res, err, 'waste types')
  }
})

// GET /api/waste-types/:id
router.get('/:id', async (req, res) => {
  try {
    const wasteType = await wasteTypeRepository.findById(req.params.id)
    if (!wasteType) {
      return res.status(404).json({ error: 'Waste type not found' })
    }
    res.json(wasteType)
  } catch (err) {
    sendDbError(res, err, 'waste type')
  }
})

// POST /api/waste-types
router.post('/', requireRole('manager'), async (req, res) => {
  const error = validate(req.body)
  if (error) {
    return res.status(400).json({ error })
  }
  try {
    const id = await wasteTypeRepository.create(req.body)
    res.status(201).json(await wasteTypeRepository.findById(id))
  } catch (err) {
    sendDbError(res, err, 'waste type')
  }
})

// PUT /api/waste-types/:id
router.put('/:id', requireRole('manager'), async (req, res) => {
  const error = validate(req.body)
  if (error) {
    return res.status(400).json({ error })
  }
  try {
    const updated = await wasteTypeRepository.update(req.params.id, req.body)
    if (!updated) {
      return res.status(404).json({ error: 'Waste type not found' })
    }
    res.json(await wasteTypeRepository.findById(req.params.id))
  } catch (err) {
    sendDbError(res, err, 'waste type')
  }
})

// DELETE /api/waste-types/:id
// Refused (409) while collections contain this waste type (collection_waste, ON DELETE RESTRICT).
router.delete('/:id', requireRole('manager'), async (req, res) => {
  try {
    const deleted = await wasteTypeRepository.remove(req.params.id)
    if (!deleted) {
      return res.status(404).json({ error: 'Waste type not found' })
    }
    res.status(204).end()
  } catch (err) {
    if (err.code === 'ER_ROW_IS_REFERENCED_2' || err.code === 'ER_ROW_IS_REFERENCED') {
      return res.status(409).json({
        error: 'This waste type is used by collections. Remove it from those collections first.'
      })
    }
    sendDbError(res, err, 'waste type')
  }
})

module.exports = router
