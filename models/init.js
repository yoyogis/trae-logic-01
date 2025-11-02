const db = require('../utils/db');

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
      ['PENDING', '待发货', '物品已录入系统，但尚未交予物流承运商'],
      ['IN_TRANSIT', '运输中', '物品已在运输途中，正在发往目的地的过程中'],
      ['AT_WAREHOUSE', '抵达仓库', '物品已到达中转站或目的地的分拨中心'],
      ['OUT_FOR_DELIVERY', '派送中', '物品已由派送员装载，正在进行最终配送'],
      ['DELIVERED', '已签收', '收件人已成功接收物品。（终态）'],
      ['FAILED_ATTEMPT', '派送失败', '派送时无人接收或其它原因导致派送失败'],
      ['EXCEPTION', '异常', '运输过程中出现意外情况（如：包裹破损、地址错误、自然灾害）'],
      ['RETURNING', '退回中', '物品因故正在退回给寄件人'],
      ['RETURNED', '已退回', '物品已成功退回给寄件人。（终态）'],
      ['CANCELLED', '已取消', '物流订单在完成前被取消。（终态）']
    ];

    for (const [name, description, detailedDescription] of defaultStatuses) {
      await db.run(
        'INSERT OR IGNORE INTO logistics_status (name, description) VALUES (?, ?)',
        [name, detailedDescription]
      );
    }

    console.log('数据库表创建成功');
  } catch (err) {
    console.error('创建数据库表失败:', err);
  }
};

module.exports = { createTables };