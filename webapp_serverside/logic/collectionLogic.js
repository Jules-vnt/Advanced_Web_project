// Business rules of the collections (logic layer: no SQL, no HTTP here).
// SQL is in collectionRepository, HTTP in collectionController.
// A broken rule throws a BusinessError with the HTTP status the controller must answer.
// STATUSES and validateWastes are also used by the driver round (logic/roundLogic.js).
const collectionRepository = require('../repositories/collectionRepository')
const treatmentCenterRepository = require('../repositories/treatmentCenterRepository')
const { BusinessError } = require('../utils/businessError')

// Same values as the collection.status ENUM (and src/enums/collectionStatuses.js on the front)
const STATUSES = ['planned', 'in_progress', 'completed', 'cancelled']

// Checks the waste lines [{ waste_type_id, quantity_kg, is_sorted }].
// Returns an error message, or null if they are valid.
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

// Throws a BusinessError(400) if the body is not a valid collection
function validate(c) {
  if (!c) throw new BusinessError(400, 'The body is missing')
  if (!c.point_id) throw new BusinessError(400, 'The collection point is required')
  if (!c.center_id) throw new BusinessError(400, 'The treatment center is required')
  // Date sent by <input type="date">: YYYY-MM-DD
  if (!c.collection_date || !/^\d{4}-\d{2}-\d{2}$/.test(c.collection_date) ||
      isNaN(new Date(c.collection_date))) {
    throw new BusinessError(400, 'The date is required (YYYY-MM-DD)')
  }
  if (c.status && !STATUSES.includes(c.status)) {
    throw new BusinessError(400, 'The status must be one of: ' + STATUSES.join(', '))
  }
  const wasteError = validateWastes(c.wastes)
  if (wasteError) throw new BusinessError(400, wasteError)
}

function list() {
  return collectionRepository.findAll()
}

// Returns the collection, or throws a BusinessError(404)
async function get(id) {
  const collection = await collectionRepository.findById(id)
  if (!collection) {
    throw new BusinessError(404, 'Collection not found')
  }
  return collection
}

// Returns the new collection.
// body: the collection fields + wastes: [{ waste_type_id, quantity_kg, is_sorted }]
// + force: true when the manager confirmed a driver who already has a round that day
// A collection is sent to an existing and active treatment center.
// keptCenterId: on update, the collection can keep its current center even if it was closed since.
async function checkCenter(centerId, keptCenterId = null) {
  const center = await treatmentCenterRepository.getById(centerId)
  if (!center) {
    throw new BusinessError(400, 'Unknown treatment center')
  }
  if (!center.is_active && Number(centerId) !== keptCenterId) {
    throw new BusinessError(400, 'This treatment center is closed')
  }
}

async function create(body) {
  validate(body)
  // Rule 5a: a new round cannot be planned in the past (an old one can still be edited).
  // Both dates are 'YYYY-MM-DD' strings, so comparing the strings compares the dates.
  if (body.collection_date < new Date().toISOString().slice(0, 10)) {
    throw new BusinessError(400, 'The date cannot be in the past')
  }
  // Rule 5b: warn when the driver is already busy that day, unless the manager confirmed (force)
  const { driver_name, collection_date, force } = body
  if (driver_name && force !== true &&
      await collectionRepository.isDriverBooked(driver_name, collection_date)) {
    throw new BusinessError(409, 'This driver already has a round that day')
  }
  await checkCenter(body.center_id)
  const id = await collectionRepository.create(body)
  return collectionRepository.findById(id)
}

// Returns the updated collection
async function update(id, body) {
  validate(body)
  const current = await get(id)
  await checkCenter(body.center_id, current.center_id)
  const updated = await collectionRepository.update(id, body)
  if (!updated) {
    throw new BusinessError(404, 'Collection not found')
  }
  return collectionRepository.findById(id)
}

// Its waste lines are deleted too (ON DELETE CASCADE)
async function remove(id) {
  const deleted = await collectionRepository.remove(id)
  if (!deleted) {
    throw new BusinessError(404, 'Collection not found')
  }
}

module.exports = { STATUSES, validateWastes, validate, list, get, create, update, remove }
