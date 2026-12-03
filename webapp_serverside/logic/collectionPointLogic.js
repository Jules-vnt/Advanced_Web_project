// Business rules of the collection points (logic layer: no SQL, no HTTP here).
// SQL is in collectionPointRepository, HTTP in collectionPointController.
// A broken rule throws a BusinessError with the HTTP status the controller must answer.
const collectionPointRepository = require('../repositories/collectionPointRepository')
const treatmentCenterRepository = require('../repositories/treatmentCenterRepository')
const { BusinessError } = require('../utils/businessError')

// Same values as the collection_point.point_type ENUM (and src/enums/pointTypes.js on the front)
const POINT_TYPES = ['street_bin', 'drop_off_center', 'container', 'business']

// Throws a BusinessError(400) if the body is not a valid collection point
function validate(p) {
  if (!p || !p.name || !String(p.name).trim()) {
    throw new BusinessError(400, 'The name is required')
  }
  if (!p.city || !String(p.city).trim()) {
    throw new BusinessError(400, 'The city is required')
  }
  if (!POINT_TYPES.includes(p.point_type)) {
    throw new BusinessError(400, 'Unknown point type')
  }
  if (p.latitude != null && (isNaN(p.latitude) || p.latitude < -90 || p.latitude > 90)) {
    throw new BusinessError(400, 'The latitude must be between -90 and 90')
  }
  if (p.longitude != null && (isNaN(p.longitude) || p.longitude < -180 || p.longitude > 180)) {
    throw new BusinessError(400, 'The longitude must be between -180 and 180')
  }
}

// Business rule: a point can only be linked to an existing AND active treatment center.
// keptCenterId: center the point already has (edit) - it may stay linked to it even if closed since.
// No center chosen (null or '') is allowed.
async function checkCenter(centerId, keptCenterId = null) {
  if (centerId == null || centerId === '') return
  const center = await treatmentCenterRepository.getById(centerId)
  if (!center) {
    throw new BusinessError(400, 'Unknown treatment center')
  }
  if (!center.is_active && Number(centerId) !== keptCenterId) {
    throw new BusinessError(400, 'This treatment center is closed')
  }
}

function list() {
  return collectionPointRepository.getAll()
}

// Returns the point, or throws a BusinessError(404)
async function get(id) {
  const point = await collectionPointRepository.getById(id)
  if (!point) {
    throw new BusinessError(404, 'Collection point not found')
  }
  return point
}

// Collections of point <id>
function getCollections(id) {
  return collectionPointRepository.getCollections(id)
}

// Returns the new point
async function create(body) {
  validate(body)
  await checkCenter(body.center_id)
  const id = await collectionPointRepository.create(body)
  return collectionPointRepository.getById(id)
}

// Returns the updated point
async function update(id, body) {
  validate(body)
  const current = await get(id)
  await checkCenter(body.center_id, current.center_id)
  const updated = await collectionPointRepository.update(id, body)
  if (!updated) {
    throw new BusinessError(404, 'Collection point not found')
  }
  return collectionPointRepository.getById(id)
}

// Its collections are deleted too (ON DELETE CASCADE)
async function remove(id) {
  const deleted = await collectionPointRepository.remove(id)
  if (!deleted) {
    throw new BusinessError(404, 'Collection point not found')
  }
}

module.exports = { POINT_TYPES, validate, checkCenter, list, get, getCollections, create, update, remove }
