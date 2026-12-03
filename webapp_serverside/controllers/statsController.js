// Routes mounted on /api/stats (see server.js).
// Read only and public: no login needed to see the statistics.
// HTTP only: the filter checks are in logic/statsLogic.js, the SQL in statsRepository.
const express = require('express')
const statsLogic = require('../logic/statsLogic')
const { sendError } = require('../utils/businessError')

const router = express.Router()

// GET /api/stats/waste-by-type
router.get('/waste-by-type', async (req, res) => {
  try {
    res.json(await statsLogic.wasteByType())
  } catch (err) {
    sendError(res, err, 'statistics')
  }
})

// GET /api/stats/center-load?city=Lyon&center_id=2  (both optional)
router.get('/center-load', async (req, res) => {
  try {
    res.json(await statsLogic.centerLoad(req.query))
  } catch (err) {
    sendError(res, err, 'statistics')
  }
})

// GET /api/stats/recycling-rate?city=Lyon&center_id=2  (both optional)
router.get('/recycling-rate', async (req, res) => {
  try {
    res.json(await statsLogic.recyclingRate(req.query))
  } catch (err) {
    sendError(res, err, 'statistics')
  }
})

// GET /api/stats/monthly?from=2026-09&to=2026-12  (both optional)
router.get('/monthly', async (req, res) => {
  try {
    res.json(await statsLogic.monthly(req.query))
  } catch (err) {
    sendError(res, err, 'statistics')
  }
})

module.exports = router
