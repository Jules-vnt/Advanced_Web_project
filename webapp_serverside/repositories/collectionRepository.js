// SQL queries on the collection and collection_waste tables
const pool = require('../utils/db')

// Values of a collection in the order of the INSERT / UPDATE columns
function values(c) {
  return [
    c.point_id,
    c.center_id,
    c.collection_date,
    c.vehicle_plate || null,
    c.driver_name || null,
    c.status || 'planned'
  ]
}

// Inserts the collection_waste rows of one collection (inside a transaction)
async function insertWastes(conn, collectionId, wastes) {
  for (const w of wastes || []) {
    await conn.query(
      `INSERT INTO collection_waste (collection_id, waste_type_id, quantity_kg, is_sorted)
       VALUES (?, ?, ?, ?)`,
      [collectionId, w.waste_type_id, w.quantity_kg, w.is_sorted ? 1 : 0]
    )
  }
}

// MySQL returns BOOLEAN columns as 0 / 1: turn them into true / false for the front
function toWasteLine(row) {
  return { ...row, is_sorted: Boolean(row.is_sorted) }
}

module.exports = {
  // Every collection with the name of its point and center, and its total weight
  async findAll() {
    const [rows] = await pool.query(
      `SELECT c.collection_id, c.point_id, c.center_id, c.collection_date,
              c.vehicle_plate, c.driver_name, c.status, c.problem_note,
              p.name AS point_name, t.name AS center_name,
              COALESCE(SUM(cw.quantity_kg), 0) AS total_kg,
              COALESCE(SUM(CASE WHEN cw.is_sorted THEN cw.quantity_kg ELSE 0 END), 0) AS sorted_kg
         FROM collection c
         JOIN collection_point p ON p.point_id = c.point_id
         JOIN treatment_center t ON t.center_id = c.center_id
         LEFT JOIN collection_waste cw ON cw.collection_id = c.collection_id
        GROUP BY c.collection_id
        ORDER BY c.collection_date DESC, c.collection_id DESC`
    )
    // One query for all the waste lines, then each line goes to its collection
    const [lines] = await pool.query(
      `SELECT cw.collection_id, cw.waste_type_id, cw.quantity_kg, cw.is_sorted,
              w.label, w.color_code
         FROM collection_waste cw
         JOIN waste_type w ON w.waste_type_id = cw.waste_type_id
        ORDER BY w.label`
    )
    for (const c of rows) {
      c.wastes = lines.filter((l) => l.collection_id === c.collection_id).map(toWasteLine)
    }
    return rows
  },

  // One collection with its waste lines, or undefined if the id does not exist
  async findById(id) {
    const [rows] = await pool.query(
      `SELECT c.collection_id, c.point_id, c.center_id, c.collection_date,
              c.vehicle_plate, c.driver_name, c.status, c.problem_note,
              p.name AS point_name, t.name AS center_name
         FROM collection c
         JOIN collection_point p ON p.point_id = c.point_id
         JOIN treatment_center t ON t.center_id = c.center_id
        WHERE c.collection_id = ?`,
      [id]
    )
    const collection = rows[0]
    if (!collection) return undefined

    const [wastes] = await pool.query(
      `SELECT cw.waste_type_id, cw.quantity_kg, cw.is_sorted, w.label, w.color_code
         FROM collection_waste cw
         JOIN waste_type w ON w.waste_type_id = cw.waste_type_id
        WHERE cw.collection_id = ?
        ORDER BY w.label`,
      [id]
    )
    collection.wastes = wastes.map(toWasteLine)
    return collection
  },

  // Rounds of one driver (collection.driver_name = app_user.full_name), oldest first,
  // with the city of the point, the total weight and the waste lines (driver round, UC-B)
  async findByDriver(driverName) {
    const [rows] = await pool.query(
      `SELECT c.collection_id, c.point_id, c.center_id, c.collection_date,
              c.vehicle_plate, c.driver_name, c.status, c.problem_note,
              p.name AS point_name, p.city AS point_city, t.name AS center_name,
              COALESCE(SUM(cw.quantity_kg), 0) AS total_kg
         FROM collection c
         JOIN collection_point p ON p.point_id = c.point_id
         JOIN treatment_center t ON t.center_id = c.center_id
         LEFT JOIN collection_waste cw ON cw.collection_id = c.collection_id
        WHERE c.driver_name = ?
        GROUP BY c.collection_id
        ORDER BY c.collection_date, c.collection_id`,
      [driverName]
    )
    if (rows.length === 0) return rows
    const [lines] = await pool.query(
      `SELECT cw.collection_id, cw.waste_type_id, cw.quantity_kg, cw.is_sorted, w.label, w.color_code
         FROM collection_waste cw
         JOIN waste_type w ON w.waste_type_id = cw.waste_type_id
        WHERE cw.collection_id IN (?)
        ORDER BY w.label`,
      [rows.map((c) => c.collection_id)]
    )
    for (const c of rows) {
      c.wastes = lines.filter((l) => l.collection_id === c.collection_id).map(toWasteLine)
    }
    return rows
  },

  // Driver round: changes the status and, when `wastes` is given (end of the round),
  // replaces the weighed waste lines too - all or nothing.
  // problemNote: why the round is cancelled (IFNULL keeps the old note when none is sent).
  async setStatus(id, status, wastes, problemNote = null) {
    const conn = await pool.getConnection()
    try {
      await conn.beginTransaction()
      await conn.query(
        'UPDATE collection SET status = ?, problem_note = IFNULL(?, problem_note) WHERE collection_id = ?',
        [status, problemNote, id]
      )
      if (wastes) {
        await conn.query('DELETE FROM collection_waste WHERE collection_id = ?', [id])
        await insertWastes(conn, id, wastes)
      }
      await conn.commit()
    } catch (err) {
      await conn.rollback()
      throw err
    } finally {
      conn.release()
    }
  },

  // Creates the collection and its waste lines together (all or nothing).
  // Returns the id of the new collection.
  async create(c) {
    const conn = await pool.getConnection()
    try {
      await conn.beginTransaction()
      const [result] = await conn.query(
        `INSERT INTO collection (point_id, center_id, collection_date, vehicle_plate, driver_name, status)
         VALUES (?, ?, ?, ?, ?, ?)`,
        values(c)
      )
      await insertWastes(conn, result.insertId, c.wastes)
      await conn.commit()
      return result.insertId
    } catch (err) {
      await conn.rollback()
      throw err
    } finally {
      conn.release()
    }
  },

  // Updates the collection and replaces its waste lines (all or nothing).
  // Returns the number of updated rows (0 = id not found).
  async update(id, c) {
    const conn = await pool.getConnection()
    try {
      await conn.beginTransaction()
      const [result] = await conn.query(
        `UPDATE collection
            SET point_id = ?, center_id = ?, collection_date = ?, vehicle_plate = ?, driver_name = ?, status = ?
          WHERE collection_id = ?`,
        [...values(c), id]
      )
      if (result.affectedRows === 0) {
        await conn.rollback()
        return 0
      }
      // Simplest way to save the lines: delete the old ones, insert the new ones
      await conn.query('DELETE FROM collection_waste WHERE collection_id = ?', [id])
      await insertWastes(conn, id, c.wastes)
      await conn.commit()
      return result.affectedRows
    } catch (err) {
      await conn.rollback()
      throw err
    } finally {
      conn.release()
    }
  },

  // The collection_waste rows are deleted too (ON DELETE CASCADE).
  // Returns the number of deleted rows (0 = id not found).
  async remove(id) {
    const [result] = await pool.query('DELETE FROM collection WHERE collection_id = ?', [id])
    return result.affectedRows
  },

  // Rule 5b: true if this driver already has a (not cancelled) round that day
  async isDriverBooked(driverName, date) {
    const [rows] = await pool.query(
      `SELECT COUNT(*) AS n FROM collection
       WHERE driver_name = ? AND collection_date = ? AND status <> 'cancelled'`,
      [driverName, date]
    )
    return rows[0].n > 0
  }
}
