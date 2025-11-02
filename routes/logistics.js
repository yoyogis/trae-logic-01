const express = require('express');
const router = express.Router();
const Logistics = require('../models/logistics');

// 创建物流记录
router.post('/', async (req, res) => {
  try {
    const record = await Logistics.createRecord(req.body);
    res.status(201).json(record);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 获取物流状态列表
router.get('/statuses', async (req, res) => {
  try {
    const statuses = await Logistics.getLogisticsStatuses();
    res.json(statuses);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 更新物流记录
router.put('/:id', async (req, res) => {
  try {
    const success = await Logistics.updateRecord(req.params.id, req.body);
    if (!success) {
      return res.status(404).json({ error: '物流记录不存在' });
    }
    res.json({ message: '更新成功' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 删除物流记录
router.delete('/:id', async (req, res) => {
  try {
    const success = await Logistics.deleteRecord(req.params.id);
    if (!success) {
      return res.status(404).json({ error: '物流记录不存在' });
    }
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;