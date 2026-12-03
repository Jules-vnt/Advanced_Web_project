// Error thrown by the logic layer (logic/*.js) when a business rule is broken.
// The logic does not know HTTP: it only says which kind of refusal it is (status),
// and the controller turns it into the answer with sendError().
const { sendDbError } = require('./sqlErrors')

class BusinessError extends Error {
  // status: 400 invalid data, 403 not allowed, 404 not found, 409 conflict
  constructor(status, message) {
    super(message)
    this.name = 'BusinessError'
    this.status = status
  }
}

// For the catch block of a controller route:
// a BusinessError keeps its own status, anything else is a MySQL error (see sqlErrors.js)
function sendError(res, err, what) {
  if (err instanceof BusinessError) {
    return res.status(err.status).json({ error: err.message })
  }
  return sendDbError(res, err, what)
}

module.exports = { BusinessError, sendError }
