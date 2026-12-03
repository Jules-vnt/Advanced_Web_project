// Routes mounted on /api/waste-types (see server.js)
// HTTP only: the rules are in logic/wasteTypeLogic.js, the SQL in repositories/.
const express = require('express')
const wasteTypeLogic = require('../logic/wasteTypeLogic')
const { sendError } = require('../utils/businessError')
const { requireRole } = require('../middleware/auth')

const router = express.Router()

// GET /api/waste-types
router.get('/', async (req, res) => {
  try {
    res.json(await wasteTypeLogic.list())
  } catch (err) {
    sendError(res, err, 'waste types')
  }
})

// GET /api/waste-types/:id
router.get('/:id', async (req, res) => {
  try {
    res.json(await wasteTypeLogic.get(req.params.id))
  } catch (err) {
    sendError(res, err, 'waste type')
  }
})

// POST /api/waste-types
router.post('/', requireRole('manager'), async (req, res) => {
  try {
    res.status(201).json(await wasteTypeLogic.create(req.body))
  } catch (err) {
    sendError(res, err, 'waste type')
  }
})

// PUT /api/waste-types/:id
router.put('/:id', requireRole('manager'), async (req, res) => {
  try {
    res.json(await wasteTypeLogic.update(req.params.id, req.body))
  } catch (err) {
    sendError(res, err, 'waste type')
  }
})

// DELETE /api/waste-types/:id
// Refused (409) while collections contain this waste type.
router.delete('/:id', requireRole('manager'), async (req, res) => {
  try {
    await wasteTypeLogic.remove(req.params.id)
    res.status(204).end()
  } catch (err) {
    sendError(res, err, 'waste type')
  }
})

module.exports = router
