// Routes mounted on /api/treatment-centers (see server.js)
// HTTP only: the rules are in logic/treatmentCenterLogic.js, the SQL in the repository.
const express = require('express')
const treatmentCenterLogic = require('../logic/treatmentCenterLogic')
const { sendError } = require('../utils/businessError')
const { requireRole } = require('../middleware/auth')

const router = express.Router()

// GET /api/treatment-centers
router.get('/', async (req, res) => {
  try {
    res.json(await treatmentCenterLogic.list())
  } catch (err) {
    sendError(res, err, 'treatment centers')
  }
})

// GET /api/treatment-centers/:id
router.get('/:id', async (req, res) => {
  try {
    res.json(await treatmentCenterLogic.get(req.params.id))
  } catch (err) {
    sendError(res, err, 'treatment center')
  }
})

// GET /api/treatment-centers/:id/collection-points
router.get('/:id/collection-points', async (req, res) => {
  try {
    res.json(await treatmentCenterLogic.getCollectionPoints(req.params.id))
  } catch (err) {
    sendError(res, err, 'collection points')
  }
})

// POST /api/treatment-centers
router.post('/', requireRole('manager'), async (req, res) => {
  try {
    res.status(201).json(await treatmentCenterLogic.create(req.body))
  } catch (err) {
    sendError(res, err, 'treatment center')
  }
})

// PUT /api/treatment-centers/:id
router.put('/:id', requireRole('manager'), async (req, res) => {
  try {
    res.json(await treatmentCenterLogic.update(req.params.id, req.body))
  } catch (err) {
    sendError(res, err, 'treatment center')
  }
})

// DELETE /api/treatment-centers/:id
// Its collection points are kept (center_id set to NULL); refused (409) while collections use it.
router.delete('/:id', requireRole('manager'), async (req, res) => {
  try {
    await treatmentCenterLogic.remove(req.params.id)
    res.status(204).end()
  } catch (err) {
    sendError(res, err, 'treatment center')
  }
})

module.exports = router
