// 运输费用计算工具函数

/**
 * 标准化尺寸格式
 * @param {string} dimensions - 尺寸字符串，如 "20x30x40"
 * @returns {string} 标准化后的尺寸字符串
 * @throws {Error} 如果尺寸格式无效
 */
function standardizeDimensions(dimensions) {
  if (!dimensions) return null;
  
  // 验证尺寸格式 (数字x数字x数字)
  const regex = /^\d+(\.\d+)?x\d+(\.\d+)?x\d+(\.\d+)?$/;
  if (!regex.test(dimensions)) {
    throw new Error('尺寸格式无效，必须为 长x宽x高 格式（如 20x30x40）');
  }
  
  // 将尺寸拆分为数组并转换为数字
  const dims = dimensions.split('x').map(Number);
  
  // 确保尺寸为正数
  if (dims.some(d => d <= 0)) {
    throw new Error('尺寸必须为正数');
  }
  
  // 按从大到小排序并重新组合
  dims.sort((a, b) => b - a);
  return dims.join('x');
}

/**
 * 计算运输费用
 * @param {number} weight - 重量（kg）
 * @param {string} dimensions - 尺寸字符串（如 "20x30x40"）
 * @returns {number} 运输费用
 * @throws {Error} 如果重量无效或尺寸过大
 */
function calculateShippingFee(weight, dimensions) {
  let totalFee = 0;
  
  // 验证重量
  if (weight <= 0) {
    throw new Error('重量必须大于0');
  }
  
  // 计算基础费用（首重1kg以内10元，每增加1kg加收5元）
  if (weight <= 1) {
    totalFee += 10;
  } else {
    totalFee += 10 + Math.ceil(weight - 1) * 5;
  }
  
  // 计算尺寸费用
  if (dimensions) {
    try {
      const standardizedDims = standardizeDimensions(dimensions);
      const [length, width, height] = standardizedDims.split('x').map(Number);
      const longestSide = length;
      
      if (longestSide > 100) {
        throw new Error('物品最长边超过100厘米，无法运输');
      } else if (longestSide > 60) {
        totalFee += 15;
      } else if (longestSide > 30) {
        totalFee += 5;
      }
      
    } catch (error) {
      throw error;
    }
  }
  
  return totalFee;
}

module.exports = {
  standardizeDimensions,
  calculateShippingFee
};
