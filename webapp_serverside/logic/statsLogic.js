// Business rules of the statistics (logic layer: no SQL, no HTTP here).
// The figures are computed by the 4 MySQL VIEWs (end of data/recycling.sql), read by statsRepository.
// This file checks the query filters: a wrong filter throws a BusinessError(400).
const statsRepository = require('../repositories/statsRepository')
const { BusinessError } = require('../utils/businessError')

// Checks ?city= and ?center_id= (city is free text: it goes in a ? placeholder)
function validateCenterFilters(query) {
  if (query.center_id !== undefined && !/^\d+$/.test(query.center_id)) {
    throw new BusinessError(400, 'center_id must be a positive integer')
  }
}

// Checks ?from= and ?to= (format YYYY-MM)
function validateMonthFilters(query) {
  for (const key of ['from', 'to']) {
    if (query[key] !== undefined && !/^\d{4}-(0[1-9]|1[0-2])$/.test(query[key])) {
      throw new BusinessError(400, `${key} must be a month in the format YYYY-MM`)
    }
  }
}

// Kilos (and estimated revenue) per waste type
function wasteByType() {
  return statsRepository.wasteByType()
}

// Tons received and % of capacity per center. query: { city?, center_id? }
function centerLoad(query) {
  validateCenterFilters(query)
  return statsRepository.centerLoad(query)
}

// % of recyclable waste per center. query: { city?, center_id? }
function recyclingRate(query) {
  validateCenterFilters(query)
  return statsRepository.recyclingRate(query)
}

// Collections and kilos per month. query: { from?, to? }
function monthly(query) {
  validateMonthFilters(query)
  return statsRepository.monthly(query)
}

module.exports = { validateCenterFilters, validateMonthFilters, wasteByType, centerLoad, recyclingRate, monthly }
