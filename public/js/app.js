// DOM 元素
const itemForm = document.getElementById('itemForm');
const logisticsForm = document.getElementById('logisticsForm');
const itemsList = document.getElementById('itemsList');
const logisticsList = document.getElementById('logisticsList');
const itemSelect = document.getElementById('itemSelect');
const statusSelect = document.getElementById('statusSelect');
const notification = document.getElementById('notification');

// 物流状态流转规则定义（与后端保持一致）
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

// 工具函数
function showNotification(message, type = 'success') {
    notification.textContent = message;
    notification.className = `notification ${type}`;
    setTimeout(() => {
        notification.className = 'notification';
    }, 3000);
}

function createItemCard(item) {
    const div = document.createElement('div');
    div.className = 'item-card';
    div.innerHTML = `
        <h4>${item.name}</h4>
        <p>${item.description || '无描述'}</p>
        <p>重量: ${item.weight || '未知'}</p>
        <p>尺寸: ${item.dimensions || '未知'}</p>
        <button onclick="viewLogistics(${item.id})">查看物流</button>
    `;
    return div;
}

function createLogisticsCard(record) {
    const div = document.createElement('div');
    div.className = 'logistics-card';
    div.innerHTML = `
        <h4>${record.status_name}</h4>
        <p>位置: ${record.location}</p>
        <p>备注: ${record.notes || '无'}</p>
        <p>时间: ${new Date(record.created_at).toLocaleString()}</p>
    `;
    return div;
}

// API 请求函数
async function fetchItems() {
    try {
        const response = await fetch('/items');
        const items = await response.json();
        itemsList.innerHTML = '';
        itemSelect.innerHTML = '<option value="">选择物品</option>';
        
        items.forEach(item => {
            itemsList.appendChild(createItemCard(item));
            const option = document.createElement('option');
            option.value = item.id;
            option.textContent = item.name;
            itemSelect.appendChild(option);
        });
    } catch (error) {
        showNotification('获取物品列表失败', 'error');
    }
}

async function fetchLogisticsStatuses() {
    try {
        const response = await fetch('/logistics/statuses');
        const statuses = await response.json();
        statusSelect.innerHTML = '<option value="">选择状态</option>';
        
        statuses.forEach(status => {
            const option = document.createElement('option');
            option.value = status.id;
            option.textContent = status.description;
            statusSelect.appendChild(option);
        });
    } catch (error) {
        showNotification('获取物流状态失败', 'error');
    }
}

async function viewLogistics(itemId) {
    try {
        const response = await fetch(`/items/${itemId}/logistics`);
        const records = await response.json();
        logisticsList.innerHTML = '';
        records.forEach(record => {
            logisticsList.appendChild(createLogisticsCard(record));
        });
    } catch (error) {
        showNotification('获取物流记录失败', 'error');
    }
}

// 表单提交处理
itemForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = {
        name: document.getElementById('itemName').value,
        description: document.getElementById('itemDescription').value,
        weight: document.getElementById('itemWeight').value,
        dimensions: document.getElementById('itemDimensions').value
    };

    try {
        const response = await fetch('/items', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        });

        if (response.ok) {
            showNotification('物品添加成功');
            itemForm.reset();
            fetchItems();
        } else {
            throw new Error('添加失败');
        }
    } catch (error) {
        showNotification('添加物品失败', 'error');
    }
});

logisticsForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = {
        item_id: parseInt(itemSelect.value),
        status_id: parseInt(statusSelect.value),
        location: document.getElementById('location').value,
        notes: document.getElementById('notes').value
    };

    try {
        // 前端验证：创建物流记录时状态必须为 PENDING
        const selectedStatusOption = statusSelect.options[statusSelect.selectedIndex];
        const statusName = selectedStatusOption.textContent;
        
        if (!statusName.includes('待发货')) {
            throw new Error('创建物流记录时状态必须为 待发货');
        }
        
        const response = await fetch('/logistics', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        });

        if (response.ok) {
            showNotification('物流记录添加成功');
            logisticsForm.reset();
            viewLogistics(formData.item_id);
        } else {
            const errorData = await response.json();
            throw new Error(errorData.error || '添加失败');
        }
    } catch (error) {
        showNotification(error.message || '添加物流记录失败', 'error');
    }
});

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    fetchItems();
    fetchLogisticsStatuses();
});