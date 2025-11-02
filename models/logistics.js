const db = require('../utils/db');
const { isValidStatusTransition, isFinalStatus } = require('../utils/logisticsValidation');


class Logistics {
  static async createRecord(logisticsData) {
    const { item_id, status_id, location, notes } = logisticsData;
    
    // 验证状态是否为 PENDING（创建记录时只能是 PENDING）
    const status = await db.get('SELECT name FROM logistics_status WHERE id = ?', [status_id]);
    if (!status || status.name !== 'PENDING') {
      throw new Error('创建物流记录时状态必须为 PENDING');
    }
    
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
    
    // 获取当前记录
    const currentRecord = await db.get('SELECT * FROM logistics_records WHERE id = ?', [id]);
    if (!currentRecord) {
      throw new Error('物流记录不存在');
    }
    
    // 获取当前状态和目标状态
    const currentStatus = await db.get('SELECT name FROM logistics_status WHERE id = ?', [currentRecord.status_id]);
    const newStatus = await db.get('SELECT name FROM logistics_status WHERE id = ?', [status_id]);
    
    if (!currentStatus || !newStatus) {
      throw new Error('无效的状态');
    }
    
    // 验证状态流转是否合法
    if (!isValidStatusTransition(currentStatus.name, newStatus.name)) {
      throw new Error(`不允许从 ${currentStatus.name} 转换到 ${newStatus.name}`);
    }
    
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