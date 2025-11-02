const db = require('../utils/db');
const { standardizeDimensions, calculateShippingFee } = require('../utils/shippingCalculation');

class Item {
  static async create(itemData) {
    let { name, description, weight, dimensions } = itemData;
    
    // 标准化尺寸
    let standardizedDims = null;
    if (dimensions) {
      standardizedDims = standardizeDimensions(dimensions);
    }
    
    // 计算运费
    let shippingFee = null;
    if (weight) {
      shippingFee = calculateShippingFee(weight, standardizedDims);
    }
    
    const result = await db.run(
      'INSERT INTO items (name, description, weight, dimensions, shipping_fee) VALUES (?, ?, ?, ?, ?)',
      [name, description, weight, standardizedDims, shippingFee]
    );
    return { id: result.id, ...itemData, dimensions: standardizedDims, shipping_fee: shippingFee };
  }

  static async findAll() {
    return await db.all('SELECT * FROM items ORDER BY created_at DESC');
  }

  static async findById(id) {
    return await db.get('SELECT * FROM items WHERE id = ?', [id]);
  }

  static async update(id, itemData) {
    const { name, description, weight, dimensions } = itemData;
    
    // 标准化尺寸
    let standardizedDims = null;
    if (dimensions) {
      standardizedDims = standardizeDimensions(dimensions);
    }
    
    // 计算运费
    let shippingFee = null;
    if (weight) {
      shippingFee = calculateShippingFee(weight, standardizedDims);
    }
    
    const result = await db.run(
      `UPDATE items 
       SET name = ?, description = ?, weight = ?, dimensions = ?, shipping_fee = ?, updated_at = CURRENT_TIMESTAMP 
       WHERE id = ?`,
      [name, description, weight, standardizedDims, shippingFee, id]
    );
    return result.changes > 0;
  }

  static async delete(id) {
    const result = await db.run('DELETE FROM items WHERE id = ?', [id]);
    return result.changes > 0;
  }
}

module.exports = Item;