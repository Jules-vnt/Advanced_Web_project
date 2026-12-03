// Business rules of the driver round (use case UC-B "Carry out a collection round").
// Logic layer: no SQL (that is collectionRepository) and no HTTP (that is collectionController).
// A broken rule throws a BusinessError with the HTTP status the controller must answer.
const collectionRepository = require('../repositories/collectionRepository')
const { STATUSES, validateWastes } = require('./collectionLogic')
const { BusinessError } = require('../utils/businessError')

// Status changes allowed during a round (a small state machine).
// completed and cancelled are final states.
const NEXT_STATUS = {
  planned: ['in_progress', 'cancelled'],
  in_progress: ['completed', 'cancelled'],
  completed: [],
  cancelled: []
}

// Rounds assigned to the logged-in user: a driver is found by his full name
// (collection.driver_name = app_user.full_name)
function findMine(user) {
  return collectionRepository.findByDriver(user.full_name)
}

// Moves round <id> to <status> for <user> (req.user).
// wastes: the weighed waste lines, only when the round is completed.
// problemNote: what went wrong, only when the round is cancelled ("Report a problem").
// Returns the updated collection, or throws a BusinessError.
async function changeStatus(user, id, status, wastes, problemNote) {
  if (!STATUSES.includes(status)) {
    throw new BusinessError(400, 'The status must be one of: ' + STATUSES.join(', '))
  }
  const note = typeof problemNote === 'string' ? problemNote.trim() : ''
  if (problemNote != null && typeof problemNote !== 'string') {
    throw new BusinessError(400, 'The problem note must be a text')
  }
  if (note.length > 255) {
    throw new BusinessError(400, 'The problem note is limited to 255 characters')
  }
  const wastesError = validateWastes(wastes)
  if (wastesError) {
    throw new BusinessError(400, wastesError)
  }
  const collection = await collectionRepository.findById(id)
  if (!collection) {
    throw new BusinessError(404, 'Collection not found')
  }
  const isManager = user.role === 'manager'
  // Authorization rule: a driver only works on the rounds assigned to him
  if (!isManager && collection.driver_name !== user.full_name) {
    throw new BusinessError(403, 'This round is not assigned to you')
  }
  // A manager can cancel any round. A driver can cancel his own round only by
  // reporting the problem that stops him (road works, blocked access...).
  if (status === 'cancelled' && !isManager && !note) {
    throw new BusinessError(400, 'Describe the problem to cancel the round')
  }
  if (note && status !== 'cancelled') {
    throw new BusinessError(400, 'A problem is only reported when the round is cancelled')
  }
  if (!NEXT_STATUS[collection.status].includes(status)) {
    throw new BusinessError(400, `A round that is "${collection.status}" cannot become "${status}"`)
  }
  if (wastes && status !== 'completed') {
    throw new BusinessError(400, 'The weights are entered when the round is completed')
  }
  // Status + waste lines (+ note) are saved in one transaction (see collectionRepository.setStatus)
  await collectionRepository.setStatus(id, status, wastes, note || null)
  return collectionRepository.findById(id)
}

module.exports = { NEXT_STATUS, findMine, changeStatus }
