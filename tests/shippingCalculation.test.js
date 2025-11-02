const { standardizeDimensions, calculateShippingFee } = require('../utils/shippingCalculation');

describe('shippingCalculation', () => {
  describe('standardizeDimensions', () => {
    it('should return null for empty dimensions', () => {
      expect(standardizeDimensions('')).toBeNull();
      expect(standardizeDimensions(null)).toBeNull();
      expect(standardizeDimensions(undefined)).toBeNull();
    });
    
    it('should standardize dimensions to largest-first order', () => {
      expect(standardizeDimensions('20x30x40')).toBe('40x30x20');
      expect(standardizeDimensions('5x10x15')).toBe('15x10x5');
      expect(standardizeDimensions('100x50x75')).toBe('100x75x50');
    });
    
    it('should handle decimal dimensions', () => {
      expect(standardizeDimensions('20.5x30.2x40.7')).toBe('40.7x30.2x20.5');
    });
    
    it('should throw error for invalid dimension format', () => {
      expect(() => standardizeDimensions('20-30-40')).toThrow('尺寸格式无效，必须为 长x宽x高 格式（如 20x30x40）');
      expect(() => standardizeDimensions('20x30')).toThrow('尺寸格式无效，必须为 长x宽x高 格式（如 20x30x40）');
      expect(() => standardizeDimensions('abc')).toThrow('尺寸格式无效，必须为 长x宽x高 格式（如 20x30x40）');
    });
    
    it('should throw error for non-positive dimensions', () => {
      expect(() => standardizeDimensions('0x30x40')).toThrow('尺寸必须为正数');
      expect(() => standardizeDimensions('-20x30x40')).toThrow('尺寸必须为正数');
    });
  });
  
  describe('calculateShippingFee', () => {
    it('should calculate base fee correctly for weight <= 1kg', () => {
      expect(calculateShippingFee(0.5, null)).toBe(10);
      expect(calculateShippingFee(1, null)).toBe(10);
    });
    
    it('should calculate base fee correctly for weight > 1kg', () => {
      expect(calculateShippingFee(1.1, null)).toBe(15); // 10 + 5
      expect(calculateShippingFee(2, null)).toBe(15); // 10 + 5
      expect(calculateShippingFee(2.1, null)).toBe(20); // 10 + 10
      expect(calculateShippingFee(5, null)).toBe(30); // 10 + 4*5
    });
    
    it('should throw error for non-positive weight', () => {
      expect(() => calculateShippingFee(0, null)).toThrow('重量必须大于0');
      expect(() => calculateShippingFee(-1, null)).toThrow('重量必须大于0');
    });
    
    it('should calculate dimension fee correctly', () => {
      // 尺寸小于30cm，无额外费用
      expect(calculateShippingFee(1, '20x20x20')).toBe(10);
      
      // 尺寸31-60cm，加收5元
      expect(calculateShippingFee(1, '31x20x20')).toBe(15);
      expect(calculateShippingFee(1, '60x20x20')).toBe(15);
      
      // 尺寸61-100cm，加收15元
      expect(calculateShippingFee(1, '61x20x20')).toBe(25);
      expect(calculateShippingFee(1, '100x20x20')).toBe(25);
    });
    
    it('should throw error for dimensions exceeding 100cm', () => {
      expect(() => calculateShippingFee(1, '101x20x20')).toThrow('物品最长边超过100厘米，无法运输');
    });
    
    it('should combine weight and dimension fees correctly', () => {
      // 1.5kg + 35cm尺寸
      expect(calculateShippingFee(1.5, '35x20x20')).toBe(15 + 5); // 20
      
      // 3kg + 70cm尺寸
      expect(calculateShippingFee(3, '70x20x20')).toBe(20 + 15); // 35
      
      // 0.5kg + 100cm尺寸
      expect(calculateShippingFee(0.5, '100x20x20')).toBe(10 + 15); // 25
    });
  });
});
