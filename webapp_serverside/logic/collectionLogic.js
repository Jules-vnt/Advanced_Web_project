// Business rules of the collections (logic layer: no SQL, no HTTP here).
// For now: the status list and the check of the waste lines, used by the collection
// form (collectionController) and by the driver round (logic/roundLogic.js).
// The other rules of the collection form move here in TASKS.md J7.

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

module.exports = { STATUSES, validateWastes }
