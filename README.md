# Express Server with SQLite

这是一个基于Express框架的Node.js服务器，使用SQLite作为数据库。

## 功能特点

- 使用Express框架
- SQLite文件数据库支持
- 支持JSON和URL编码的请求体
- RESTful API设计
- 用户管理API
- 物流管理系统
  - 物品管理
  - 物流状态跟踪
  - 完整的物流记录

## 项目结构

```
.
├── config/             # 配置文件
│   └── database.js    # 数据库配置
├── data/              # 数据库文件目录
│   └── database.sqlite
├── models/            # 数据模型
│   ├── init.js       # 数据库初始化
│   ├── item.js       # 物品模型
│   └── logistics.js  # 物流模型
├── routes/            # 路由文件
│   ├── items.js      # 物品路由
│   └── logistics.js  # 物流路由
├── utils/             # 工具类
│   └── db.js         # 数据库连接工具
├── app.js            # 主应用文件
└── package.json      # 项目配置
```

## 安装

```bash
npm install
```

## 运行

```bash
npm start
```

服务器将在 http://localhost:3000 启动。

## API端点

### 用户管理
- GET `/users`: 获取所有用户列表
- POST `/users`: 创建新用户
  - 请求体: { "username": "用户名", "email": "邮箱" }

### 物品管理
- GET `/items`: 获取所有物品
- POST `/items`: 创建新物品
  - 请求体: { "name": "物品名称", "description": "描述", "weight": 重量, "dimensions": "尺寸" }
- GET `/items/:id`: 获取单个物品
- PUT `/items/:id`: 更新物品信息
- DELETE `/items/:id`: 删除物品
- GET `/items/:id/logistics`: 获取物品的物流记录

### 物流管理
- POST `/logistics`: 创建物流记录
  - 请求体: { "item_id": 物品ID, "status_id": 状态ID, "location": "位置", "notes": "备注" }
- GET `/logistics/statuses`: 获取所有物流状态
- PUT `/logistics/:id`: 更新物流记录
- DELETE `/logistics/:id`: 删除物流记录

### 物流状态
系统预设的物流状态包括：
- 待处理 (pending)
- 运输中 (in_transit)
- 已送达 (delivered)
- 已退回 (returned)
- 丢失 (lost)

## 技术栈

- Node.js
- Express
- SQLite3