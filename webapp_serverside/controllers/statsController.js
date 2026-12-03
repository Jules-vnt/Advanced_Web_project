// Routes mounted on /api/stats (see server.js).
// Read only and public: no login needed to see the statistics.
const express = require('express')
const statsRepository = require('../repositories/statsRepository')
const { sendDbError } = require('../utils/sqlErrors')

const router = express.Router()

// Checks ?city= and ?center_id=. Returns an error message, or null if valid.
function validateCenterFilters(query) {
  if (query.center_id !== undefined && !/^\d+$/.test(query.center_id)) {
    return 'center_id must be a positive integer'
  }
  return null
}

// Checks ?from= and ?to= (format YYYY-MM). Returns an error message, or null if valid.
function validateMonthFilters(query) {
  for (const key of ['from', 'to']) {
    if (query[key] !== undefined && !/^\d{4}-(0[1-9]|1[0-2])$/.test(query[key])) {
      return `${key} must be a month in the format YYYY-MM`
    }
  }
  return null
}

// GET /api/stats/waste-by-type
router.get('/waste-by-type', async (req, res) => {
  try {
    res.json(await statsRepository.wasteByType())
  } catch (err) {
    sendDbError(res, err, 'statistics')
  }
})

// GET /api/stats/center-load?city=Lyon&center_id=2  (both optional)
router.get('/center-load', async (req, res) => {
  const error = validateCenterFilters(req.query)
  if (error) {
    return res.status(400).json({ error })
  }
  try {
    res.json(await statsRepository.centerLoad(req.query))
  } catch (err) {
    sendDbError(res, err, 'statistics')
  }
})

// GET /api/stats/recycling-rate?city=Lyon&center_id=2  (both optional)
router.get('/recycling-rate', async (req, res) => {
  const error = validateCenterFilters(req.query)
  if (error) {
    return res.status(400).json({ error })
  }
  try {
    res.json(await statsRepository.recyclingRate(req.query))
  } catch (err) {
    sendDbError(res, err, 'statistics')
  }
})

// GET /api/stats/monthly?from=2026-09&to=2026-12  (both optional)
router.get('/monthly', async (req, res) => {
  const error = validateMonthFilters(req.query)
  if (error) {
    return res.status(400).json({ error })
  }
  try {
    res.json(await statsRepository.monthly(req.query))
  } catch (err) {
    sendDbError(res, err, 'statistics')
  }
})

module.exports = router
