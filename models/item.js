const db = require('../utils/db');

class Item {
  static async create(itemData) {
    const { name, description, weight, dimensions } = itemData;
    const result = await db.run(
      'INSERT INTO items (name, description, weight, dimensions) VALUES (?, ?, ?, ?)',
      [name, description, weight, dimensions]
    );
    return { id: result.id, ...itemData };
  }

  static async findAll() {
    return await db.all('SELECT * FROM items ORDER BY created_at DESC');
  }

  static async findById(id) {
    return await db.get('SELECT * FROM items WHERE id = ?', [id]);
  }

  static async update(id, itemData) {
    const { name, description, weight, dimensions } = itemData;
    const result = await db.run(
      `UPDATE items 
       SET name = ?, description = ?, weight = ?, dimensions = ?, updated_at = CURRENT_TIMESTAMP 
       WHERE id = ?`,
      [name, description, weight, dimensions, id]
    );
    return result.changes > 0;
  }

  static async delete(id) {
    const result = await db.run('DELETE FROM items WHERE id = ?', [id]);
    return result.changes > 0;
  }
}

module.exports = Item;