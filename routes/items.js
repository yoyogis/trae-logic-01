const express = require('express');
const router = express.Router();
const Item = require('../models/item');
const Logistics = require('../models/logistics');

// 创建新物品
router.post('/', async (req, res) => {
  try {
    const item = await Item.create(req.body);
    res.status(201).json(item);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 获取所有物品
router.get('/', async (req, res) => {
  try {
    const items = await Item.findAll();
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 获取单个物品
router.get('/:id', async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ error: '物品不存在' });
    }
    res.json(item);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 更新物品
router.put('/:id', async (req, res) => {
  try {
    const success = await Item.update(req.params.id, req.body);
    if (!success) {
      return res.status(404).json({ error: '物品不存在' });
    }
    const updatedItem = await Item.findById(req.params.id);
    res.json(updatedItem);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 删除物品
router.delete('/:id', async (req, res) => {
  try {
    const success = await Item.delete(req.params.id);
    if (!success) {
      return res.status(404).json({ error: '物品不存在' });
    }
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 获取物品的物流记录
router.get('/:id/logistics', async (req, res) => {
  try {
    const logistics = await Logistics.getItemLogistics(req.params.id);
    res.json(logistics);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;