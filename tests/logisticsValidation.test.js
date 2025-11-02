const { isValidStatusTransition, isFinalStatus, getAllStatuses } = require('../utils/logisticsValidation');

describe('logisticsValidation', () => {
  describe('isValidStatusTransition', () => {
    test('should return true for valid transitions', () => {
      // PENDING transitions
      expect(isValidStatusTransition('PENDING', 'IN_TRANSIT')).toBe(true);
      expect(isValidStatusTransition('PENDING', 'CANCELLED')).toBe(true);
      
      // IN_TRANSIT transitions
      expect(isValidStatusTransition('IN_TRANSIT', 'AT_WAREHOUSE')).toBe(true);
      expect(isValidStatusTransition('IN_TRANSIT', 'EXCEPTION')).toBe(true);
      expect(isValidStatusTransition('IN_TRANSIT', 'RETURNING')).toBe(true);
      
      // AT_WAREHOUSE transitions
      expect(isValidStatusTransition('AT_WAREHOUSE', 'IN_TRANSIT')).toBe(true);
      expect(isValidStatusTransition('AT_WAREHOUSE', 'OUT_FOR_DELIVERY')).toBe(true);
      expect(isValidStatusTransition('AT_WAREHOUSE', 'EXCEPTION')).toBe(true);
      expect(isValidStatusTransition('AT_WAREHOUSE', 'RETURNING')).toBe(true);
      
      // OUT_FOR_DELIVERY transitions
      expect(isValidStatusTransition('OUT_FOR_DELIVERY', 'DELIVERED')).toBe(true);
      expect(isValidStatusTransition('OUT_FOR_DELIVERY', 'FAILED_ATTEMPT')).toBe(true);
      expect(isValidStatusTransition('OUT_FOR_DELIVERY', 'EXCEPTION')).toBe(true);
      
      // FAILED_ATTEMPT transitions
      expect(isValidStatusTransition('FAILED_ATTEMPT', 'OUT_FOR_DELIVERY')).toBe(true);
      expect(isValidStatusTransition('FAILED_ATTEMPT', 'EXCEPTION')).toBe(true);
      expect(isValidStatusTransition('FAILED_ATTEMPT', 'RETURNING')).toBe(true);
      
      // EXCEPTION transitions
      expect(isValidStatusTransition('EXCEPTION', 'IN_TRANSIT')).toBe(true);
      expect(isValidStatusTransition('EXCEPTION', 'OUT_FOR_DELIVERY')).toBe(true);
      expect(isValidStatusTransition('EXCEPTION', 'RETURNING')).toBe(true);
      
      // RETURNING transitions
      expect(isValidStatusTransition('RETURNING', 'RETURNED')).toBe(true);
      expect(isValidStatusTransition('RETURNING', 'EXCEPTION')).toBe(true);
    });

    test('should return false for invalid transitions', () => {
      // PENDING invalid transitions
      expect(isValidStatusTransition('PENDING', 'DELIVERED')).toBe(false);
      expect(isValidStatusTransition('PENDING', 'RETURNED')).toBe(false);
      
      // IN_TRANSIT invalid transitions
      expect(isValidStatusTransition('IN_TRANSIT', 'DELIVERED')).toBe(false);
      expect(isValidStatusTransition('IN_TRANSIT', 'CANCELLED')).toBe(false);
      
      // AT_WAREHOUSE invalid transitions
      expect(isValidStatusTransition('AT_WAREHOUSE', 'DELIVERED')).toBe(false);
      expect(isValidStatusTransition('AT_WAREHOUSE', 'CANCELLED')).toBe(false);
      
      // OUT_FOR_DELIVERY invalid transitions
      expect(isValidStatusTransition('OUT_FOR_DELIVERY', 'IN_TRANSIT')).toBe(false);
      expect(isValidStatusTransition('OUT_FOR_DELIVERY', 'CANCELLED')).toBe(false);
      
      // FAILED_ATTEMPT invalid transitions
      expect(isValidStatusTransition('FAILED_ATTEMPT', 'DELIVERED')).toBe(false);
      expect(isValidStatusTransition('FAILED_ATTEMPT', 'CANCELLED')).toBe(false);
      
      // EXCEPTION invalid transitions
      expect(isValidStatusTransition('EXCEPTION', 'DELIVERED')).toBe(false);
      expect(isValidStatusTransition('EXCEPTION', 'CANCELLED')).toBe(false);
      
      // RETURNING invalid transitions
      expect(isValidStatusTransition('RETURNING', 'DELIVERED')).toBe(false);
      expect(isValidStatusTransition('RETURNING', 'CANCELLED')).toBe(false);
      
      // Final states should not have any transitions
      expect(isValidStatusTransition('DELIVERED', 'IN_TRANSIT')).toBe(false);
      expect(isValidStatusTransition('RETURNED', 'IN_TRANSIT')).toBe(false);
      expect(isValidStatusTransition('CANCELLED', 'IN_TRANSIT')).toBe(false);
    });

    test('should throw an error for invalid statuses', () => {
      expect(() => isValidStatusTransition('INVALID_STATUS', 'PENDING')).toThrow('无效的当前状态: INVALID_STATUS');
      expect(() => isValidStatusTransition('PENDING', 'INVALID_STATUS')).toThrow('无效的目标状态: INVALID_STATUS');
      expect(() => isValidStatusTransition('INVALID_STATUS', 'INVALID_STATUS')).toThrow('无效的当前状态: INVALID_STATUS');
    });
  });

  describe('isFinalStatus', () => {
    test('should return true for final statuses', () => {
      expect(isFinalStatus('DELIVERED')).toBe(true);
      expect(isFinalStatus('RETURNED')).toBe(true);
      expect(isFinalStatus('CANCELLED')).toBe(true);
    });

    test('should return false for non-final statuses', () => {
      expect(isFinalStatus('PENDING')).toBe(false);
      expect(isFinalStatus('IN_TRANSIT')).toBe(false);
      expect(isFinalStatus('AT_WAREHOUSE')).toBe(false);
      expect(isFinalStatus('OUT_FOR_DELIVERY')).toBe(false);
      expect(isFinalStatus('FAILED_ATTEMPT')).toBe(false);
      expect(isFinalStatus('EXCEPTION')).toBe(false);
      expect(isFinalStatus('RETURNING')).toBe(false);
    });
  });

  describe('getAllStatuses', () => {
    test('should return all valid statuses', () => {
      const allStatuses = getAllStatuses();
      expect(allStatuses).toEqual(expect.arrayContaining([
        'PENDING', 'IN_TRANSIT', 'AT_WAREHOUSE', 'OUT_FOR_DELIVERY',
        'DELIVERED', 'FAILED_ATTEMPT', 'EXCEPTION', 'RETURNING',
        'RETURNED', 'CANCELLED'
      ]));
      expect(allStatuses.length).toBe(10);
    });
  });
});