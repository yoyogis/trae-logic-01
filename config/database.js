const path = require('path');

module.exports = {
  // 数据库文件将存储在 data 目录下
  dbPath: path.join(__dirname, '..', 'data', 'database.sqlite'),
  // 数据库配置
  options: {
    // 启用外键约束
    foreignKeys: true,
    // 启用日志
    verbose: true
  }
};