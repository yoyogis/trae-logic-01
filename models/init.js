const db = require('../utils/db');

// 检查并添加缺失的字段
const checkAndAddMissingFields = async () => {
  try {
    // 检查items表是否有shipping_fee字段
    const itemsTableInfo = await db.all(`PRAGMA table_info(items)`);
    const hasShippingFee = itemsTableInfo.some(column => column.name === 'shipping_fee');
    
    if (!hasShippingFee) {
      await db.run(`ALTER TABLE items ADD COLUMN shipping_fee INTEGER`);
      console.log('已为items表添加shipping_fee字段');
    }
  } catch (err) {
    console.error('检查或添加字段失败:', err);
  }
};

// 创建所有数据库表
const createTables = async () => {
  try {
    // 用户表
    await db.run(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL UNIQUE,
        email TEXT UNIQUE,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // 物品表
    await db.run(`
      CREATE TABLE IF NOT EXISTS items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        description TEXT,
        weight REAL,
        dimensions TEXT,
        shipping_fee INTEGER,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // 物流状态表
    await db.run(`
      CREATE TABLE IF NOT EXISTS logistics_status (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL UNIQUE,
        description TEXT
      )
    `);

    // 物流记录表
    await db.run(`
      CREATE TABLE IF NOT EXISTS logistics_records (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        item_id INTEGER NOT NULL,
        status_id INTEGER NOT NULL,
        location TEXT,
        notes TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (item_id) REFERENCES items (id) ON DELETE CASCADE,
        FOREIGN KEY (status_id) REFERENCES logistics_status (id)
      )
    `);

    // 插入默认的物流状态
    const defaultStatuses = [
      ['pending', '待处理'],
      ['in_transit', '运输中'],
      ['delivered', '已送达'],
      ['returned', '已退回'],
      ['lost', '丢失']
    ];

    for (const [name, description] of defaultStatuses) {
      await db.run(
        'INSERT OR IGNORE INTO logistics_status (name, description) VALUES (?, ?)',
        [name, description]
      );
    }

    // 检查并添加缺失的字段
    await checkAndAddMissingFields();

    console.log('数据库表创建成功');
  } catch (err) {
    console.error('创建数据库表失败:', err);
  }
};

module.exports = { createTables };