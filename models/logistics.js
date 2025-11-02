const db = require('../utils/db');

class Logistics {
  static async createRecord(logisticsData) {
    const { item_id, status_id, location, notes } = logisticsData;
    const result = await db.run(
      'INSERT INTO logistics_records (item_id, status_id, location, notes) VALUES (?, ?, ?, ?)',
      [item_id, status_id, location, notes]
    );
    return { id: result.id, ...logisticsData };
  }

  static async getItemLogistics(itemId) {
    return await db.all(`
      SELECT lr.*, ls.name as status_name, ls.description as status_description
      FROM logistics_records lr
      JOIN logistics_status ls ON lr.status_id = ls.id
      WHERE lr.item_id = ?
      ORDER BY lr.created_at DESC
    `, [itemId]);
  }

  static async getLogisticsStatuses() {
    return await db.all('SELECT * FROM logistics_status');
  }

  static async updateRecord(id, logisticsData) {
    const { status_id, location, notes } = logisticsData;
    const result = await db.run(
      `UPDATE logistics_records 
       SET status_id = ?, location = ?, notes = ?
       WHERE id = ?`,
      [status_id, location, notes, id]
    );
    return result.changes > 0;
  }

  static async deleteRecord(id) {
    const result = await db.run('DELETE FROM logistics_records WHERE id = ?', [id]);
    return result.changes > 0;
  }

  static async getLatestStatus(itemId) {
    return await db.get(`
      SELECT lr.*, ls.name as status_name, ls.description as status_description
      FROM logistics_records lr
      JOIN logistics_status ls ON lr.status_id = ls.id
      WHERE lr.item_id = ?
      ORDER BY lr.created_at DESC
      LIMIT 1
    `, [itemId]);
  }
}

module.exports = Logistics;