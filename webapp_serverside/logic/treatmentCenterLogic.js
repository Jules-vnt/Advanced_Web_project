// Business rules of the treatment centers (logic layer: no SQL, no HTTP here).
// SQL is in treatmentCenterRepository, HTTP in treatmentCenterController.
// A broken rule throws a BusinessError with the HTTP status the controller must answer.
const treatmentCenterRepository = require('../repositories/treatmentCenterRepository')
const collectionPointRepository = require('../repositories/collectionPointRepository')
const { BusinessError } = require('../utils/businessError')

// Throws a BusinessError(400) if the body is not a valid treatment center
function validate(c) {
  if (!c || !c.name || !String(c.name).trim()) {
    throw new BusinessError(400, 'The name is required')
  }
  if (!c.city || !String(c.city).trim()) {
    throw new BusinessError(400, 'The city is required')
  }
  if (c.capacity_tons != null && (isNaN(c.capacity_tons) || c.capacity_tons < 0)) {
    throw new BusinessError(400, 'The capacity must be a positive number')
  }
}

function list() {
  return treatmentCenterRepository.getAll()
}

// Returns the center, or throws a BusinessError(404)
async function get(id) {
  const center = await treatmentCenterRepository.getById(id)
  if (!center) {
    throw new BusinessError(404, 'Treatment center not found')
  }
  return center
}

// Collection points linked to center <id>
function getCollectionPoints(id) {
  return collectionPointRepository.getByCenter(id)
}

// Returns the new center
async function create(body) {
  validate(body)
  const id = await treatmentCenterRepository.create(body)
  return treatmentCenterRepository.getById(id)
}

// Returns the updated center
async function update(id, body) {
  validate(body)
  const updated = await treatmentCenterRepository.update(id, body)
  if (!updated) {
    throw new BusinessError(404, 'Treatment center not found')
  }
  return treatmentCenterRepository.getById(id)
}

// Its collection points are kept (center_id set to NULL by MySQL);
// refused (409) while collections use it (FK collection.center_id ON DELETE RESTRICT).
async function remove(id) {
  let deleted
  try {
    deleted = await treatmentCenterRepository.remove(id)
  } catch (err) {
    if (err.code === 'ER_ROW_IS_REFERENCED_2' || err.code === 'ER_ROW_IS_REFERENCED') {
      throw new BusinessError(409, 'This treatment center still has collections. Delete or move them first.')
    }
    throw err
  }
  if (!deleted) {
    throw new BusinessError(404, 'Treatment center not found')
  }
}

module.exports = { validate, list, get, getCollectionPoints, create, update, remove }
