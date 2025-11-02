// 物流状态流转规则定义
const statusTransitions = {
  PENDING: ['IN_TRANSIT', 'CANCELLED'],
  IN_TRANSIT: ['AT_WAREHOUSE', 'EXCEPTION', 'RETURNING'],
  AT_WAREHOUSE: ['IN_TRANSIT', 'OUT_FOR_DELIVERY', 'EXCEPTION', 'RETURNING'],
  OUT_FOR_DELIVERY: ['DELIVERED', 'FAILED_ATTEMPT', 'EXCEPTION'],
  FAILED_ATTEMPT: ['OUT_FOR_DELIVERY', 'EXCEPTION', 'RETURNING'],
  EXCEPTION: ['IN_TRANSIT', 'OUT_FOR_DELIVERY', 'RETURNING'],
  RETURNING: ['RETURNED', 'EXCEPTION'],
  // 终态不能转换到任何其他状态
  DELIVERED: [],
  RETURNED: [],
  CANCELLED: []
};

// 验证状态流转是否合法
function isValidStatusTransition(currentStatus, newStatus) {
  // 检查状态是否存在
  if (!statusTransitions[currentStatus]) {
    throw new Error(`无效的当前状态: ${currentStatus}`);
  }
  if (!statusTransitions[newStatus]) {
    throw new Error(`无效的目标状态: ${newStatus}`);
  }
  
  // 检查是否允许从当前状态转换到目标状态
  return statusTransitions[currentStatus].includes(newStatus);
}

// 检查状态是否为终态
function isFinalStatus(status) {
  return ['DELIVERED', 'RETURNED', 'CANCELLED'].includes(status);
}

// 获取所有可能的状态
function getAllStatuses() {
  return Object.keys(statusTransitions);
}

module.exports = {
  isValidStatusTransition,
  isFinalStatus,
  getAllStatuses
};