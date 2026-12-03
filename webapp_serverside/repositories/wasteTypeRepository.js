// Database access for the waste_type table ("db repository" pattern)
const pool = require('../utils/db')

// Columns the client is allowed to write, in the order of the INSERT / UPDATE
function values(w) {
  return [
    w.label,
    w.category,
    w.is_recyclable ? 1 : 0,
    Number(w.price_per_ton) || 0,
    w.color_code || null
  ]
}

// Totals collected for one waste type, computed from the collection_waste link table
const TOTALS = `
  (SELECT COUNT(*) FROM collection_waste cw WHERE cw.waste_type_id = wt.waste_type_id) AS collection_count,
  (SELECT COALESCE(SUM(cw.quantity_kg), 0) FROM collection_waste cw
    WHERE cw.waste_type_id = wt.waste_type_id) AS total_kg,
  (SELECT COALESCE(SUM(cw.quantity_kg), 0) FROM collection_waste cw
    WHERE cw.waste_type_id = wt.waste_type_id AND cw.is_sorted) AS sorted_kg`

module.exports = {
  // Every waste type, with how much of it was collected
  async findAll() {
    const [rows] = await pool.query(
      `SELECT wt.*, ${TOTALS}
         FROM waste_type wt
        ORDER BY wt.waste_type_id`
    )
    return rows
  },

  // One waste type (+ the same totals), or undefined if the id does not exist
  async findById(id) {
    const [rows] = await pool.query(
      `SELECT wt.*, ${TOTALS}
         FROM waste_type wt
        WHERE wt.waste_type_id = ?`,
      [id]
    )
    return rows[0]
  },

  // Returns the id of the new waste type
  async create(w) {
    const [result] = await pool.query(
      `INSERT INTO waste_type (label, category, is_recyclable, price_per_ton, color_code)
       VALUES (?, ?, ?, ?, ?)`,
      values(w)
    )
    return result.insertId
  },

  // Returns the number of updated rows (0 = id not found)
  async update(id, w) {
    const [result] = await pool.query(
      `UPDATE waste_type
          SET label = ?, category = ?, is_recyclable = ?, price_per_ton = ?, color_code = ?
        WHERE waste_type_id = ?`,
      [...values(w), id]
    )
    return result.affectedRows
  },

  // Returns the number of deleted rows (0 = id not found).
  // Refused by MySQL (ER_ROW_IS_REFERENCED_2) while collection_waste rows use it (ON DELETE RESTRICT).
  async remove(id) {
    const [result] = await pool.query('DELETE FROM waste_type WHERE waste_type_id = ?', [id])
    return result.affectedRows
  }
}
