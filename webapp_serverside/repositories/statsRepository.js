// Read-only access to the statistics VIEWs (see the end of data/recycling.sql).
// The GROUP BY / JOIN work is done by MySQL in the views: here we only SELECT from them.
const pool = require('../utils/db')

// Runs "SELECT * FROM <view>" with optional WHERE conditions.
// conditions: list of [sqlCondition, value], e.g. [['city = ?', 'Lyon']].
// Only the values are sent as parameters (?), the SQL text is always written by us.
async function selectFromView(view, conditions, orderBy) {
  const used = conditions.filter(([, value]) => value !== undefined && value !== '')
  let sql = `SELECT * FROM ${view}`
  if (used.length > 0) {
    sql += ' WHERE ' + used.map(([condition]) => condition).join(' AND ')
  }
  sql += ` ORDER BY ${orderBy}`
  const [rows] = await pool.query(sql, used.map(([, value]) => value))
  return rows
}

module.exports = {
  // Tons and estimated revenue per waste type (completed collections only)
  wasteByType() {
    return selectFromView('v_waste_by_type', [], 'total_kg DESC')
  },

  // Tons received vs capacity per center; filters: { city, center_id }
  centerLoad({ city, center_id } = {}) {
    return selectFromView(
      'v_center_load',
      [['city = ?', city], ['center_id = ?', center_id]],
      'center_id'
    )
  },

  // % of recyclable and sorted kg per center; filters: { city, center_id }
  recyclingRate({ city, center_id } = {}) {
    return selectFromView(
      'v_recycling_rate',
      [['city = ?', city], ['center_id = ?', center_id]],
      'center_id'
    )
  },

  // Collections and kg per month; filters: { from, to } as 'YYYY-MM' (both included)
  monthly({ from, to } = {}) {
    return selectFromView(
      'v_monthly_collections',
      [['month >= ?', from], ['month <= ?', to]],
      'month'
    )
  }
}
