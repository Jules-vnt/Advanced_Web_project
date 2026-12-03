// Routes mounted on /api/collection-points (see server.js)
// HTTP only: the rules are in logic/collectionPointLogic.js, the SQL in the repository.
const express = require('express')
const collectionPointLogic = require('../logic/collectionPointLogic')
const { sendError } = require('../utils/businessError')
const { requireRole } = require('../middleware/auth')

const router = express.Router()

// GET /api/collection-points
router.get('/', async (req, res) => {
  try {
    res.json(await collectionPointLogic.list())
  } catch (err) {
    sendError(res, err, 'collection points')
  }
})

// GET /api/collection-points/:id
router.get('/:id', async (req, res) => {
  try {
    res.json(await collectionPointLogic.get(req.params.id))
  } catch (err) {
    sendError(res, err, 'collection point')
  }
})

// GET /api/collection-points/:id/collections
router.get('/:id/collections', async (req, res) => {
  try {
    res.json(await collectionPointLogic.getCollections(req.params.id))
  } catch (err) {
    sendError(res, err, 'collections')
  }
})

// POST /api/collection-points
router.post('/', requireRole('manager'), async (req, res) => {
  try {
    res.status(201).json(await collectionPointLogic.create(req.body))
  } catch (err) {
    sendError(res, err, 'collection point')
  }
})

// PUT /api/collection-points/:id
router.put('/:id', requireRole('manager'), async (req, res) => {
  try {
    res.json(await collectionPointLogic.update(req.params.id, req.body))
  } catch (err) {
    sendError(res, err, 'collection point')
  }
})

// DELETE /api/collection-points/:id (its collections are deleted too: ON DELETE CASCADE)
router.delete('/:id', requireRole('manager'), async (req, res) => {
  try {
    await collectionPointLogic.remove(req.params.id)
    res.status(204).end()
  } catch (err) {
    sendError(res, err, 'collection point')
  }
})

module.exports = router
