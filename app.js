const express = require('express');
const path = require('path');
const db = require('./utils/db');
const { createTables } = require('./models/init');
const itemsRouter = require('./routes/items');
const logisticsRouter = require('./routes/logistics');

const app = express();
const port = 3000;

// 中间件设置
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// 初始化数据库表并启动服务器
(async () => {
  try {
    await createTables();
    
    // 基本路由
    app.get('/api', (req, res) => {
      res.json({ message: 'Welcome to Express Server with SQLite support!' });
    });
    
    // 启动服务器
    app.listen(port, () => {
      console.log(`Server is running on http://localhost:${port}`);
    });
  } catch (err) {
    console.error('初始化数据库失败:', err);
  }
})();

// 用户相关路由
app.post('/users', async (req, res) => {
  try {
    const { username, email } = req.body;
    const result = await db.run(
      'INSERT INTO users (username, email) VALUES (?, ?)',
      [username, email]
    );
    res.status(201).json({ id: result.id, username, email });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/users', async (req, res) => {
  try {
    const users = await db.all('SELECT * FROM users');
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 物品和物流路由
app.use('/items', itemsRouter);
app.use('/logistics', logisticsRouter);

// 错误处理中间件
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: '服务器内部错误' });
});

// 启动服务器
app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});