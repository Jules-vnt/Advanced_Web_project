// Business rules of the waste types (logic layer: no SQL, no HTTP here).
// SQL is in wasteTypeRepository, HTTP in wasteTypeController.
// A broken rule throws a BusinessError with the HTTP status the controller must answer.
const wasteTypeRepository = require('../repositories/wasteTypeRepository')
const { BusinessError } = require('../utils/businessError')

// Same values as the waste_type.category ENUM (and src/enums/wasteCategories.js on the front)
const CATEGORIES = [
  'plastic', 'glass', 'paper', 'cardboard', 'metal',
  'organic', 'electronic', 'textile', 'hazardous', 'other'
]

// Throws a BusinessError(400) if the body is not a valid waste type
function validate(w) {
  if (!w || !w.label || !String(w.label).trim()) {
    throw new BusinessError(400, 'The label is required')
  }
  if (!CATEGORIES.includes(w.category)) {
    throw new BusinessError(400, 'The category must be one of: ' + CATEGORIES.join(', '))
  }
  const hasPrice = w.price_per_ton != null && w.price_per_ton !== ''
  if (hasPrice && (isNaN(w.price_per_ton) || Number(w.price_per_ton) < 0)) {
    throw new BusinessError(400, 'The price per ton must be a positive number')
  }
  // e.g. #2f5d43 (6 hexadecimal digits)
  if (w.color_code && !/^#[0-9a-fA-F]{6}$/.test(w.color_code)) {
    throw new BusinessError(400, 'The colour code must look like #RRGGBB')
  }
}

function list() {
  return wasteTypeRepository.findAll()
}

// Returns the waste type, or throws a BusinessError(404)
async function get(id) {
  const wasteType = await wasteTypeRepository.findById(id)
  if (!wasteType) {
    throw new BusinessError(404, 'Waste type not found')
  }
  return wasteType
}

// Returns the new waste type
async function create(body) {
  validate(body)
  const id = await wasteTypeRepository.create(body)
  return wasteTypeRepository.findById(id)
}

// Returns the updated waste type
async function update(id, body) {
  validate(body)
  const updated = await wasteTypeRepository.update(id, body)
  if (!updated) {
    throw new BusinessError(404, 'Waste type not found')
  }
  return wasteTypeRepository.findById(id)
}

// Refused (409) while collections contain this waste type (collection_waste, ON DELETE RESTRICT).
async function remove(id) {
  let deleted
  try {
    deleted = await wasteTypeRepository.remove(id)
  } catch (err) {
    if (err.code === 'ER_ROW_IS_REFERENCED_2' || err.code === 'ER_ROW_IS_REFERENCED') {
      throw new BusinessError(409, 'This waste type is used by collections. Remove it from those collections first.')
    }
    throw err
  }
  if (!deleted) {
    throw new BusinessError(404, 'Waste type not found')
  }
}

module.exports = { CATEGORIES, validate, list, get, create, update, remove }
