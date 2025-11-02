const axios = require('axios');

// 测试服务器是否正常运行
testServerRunning();

async function testServerRunning() {
  try {
    const response = await axios.get('http://localhost:3000/api');
    console.log('服务器正常运行:', response.data.message);
    
    // 测试物流状态是否正常加载
    testLogisticsStatuses();
  } catch (error) {
    console.error('服务器未正常运行:', error.message);
  }
}

// 测试物流状态是否正常加载
async function testLogisticsStatuses() {
  try {
    const response = await axios.get('http://localhost:3000/logistics/statuses');
    console.log('物流状态加载成功:', response.data);
    
    // 测试创建物品并计算运费
    testCreateItem();
  } catch (error) {
    console.error('物流状态加载失败:', error.message);
  }
}

// 测试创建物品并计算运费
async function testCreateItem() {
  try {
    const itemData = {
      name: '测试物品',
      description: '这是一个测试物品',
      weight: 5,
      dimensions: '10x20x30'
    };
    
    const response = await axios.post('http://localhost:3000/items', itemData);
    console.log('物品创建成功:', response.data);
    
    // 测试物流记录创建
    testCreateLogisticsRecord(response.data.id);
  } catch (error) {
    console.error('物品创建失败:', error.message);
  }
}

// 测试物流记录创建
async function testCreateLogisticsRecord(itemId) {
  try {
    // 获取物流状态ID
    const statusesResponse = await axios.get('http://localhost:3000/logistics/statuses');
    const pendingStatus = statusesResponse.data.find(status => status.name === 'pending');
    
    if (!pendingStatus) {
      console.error('未找到待处理状态');
      return;
    }
    
    const logisticsData = {
      item_id: itemId,
      status_id: pendingStatus.id,
      location: '仓库',
      notes: '物品已入库'
    };
    
    const response = await axios.post('http://localhost:3000/logistics', logisticsData);
    console.log('物流记录创建成功:', response.data);
    
    // 测试获取物品物流记录
    testGetItemLogistics(itemId);
  } catch (error) {
    console.error('物流记录创建失败:', error.message);
  }
}

// 测试获取物品物流记录
async function testGetItemLogistics(itemId) {
  try {
    const response = await axios.get(`http://localhost:3000/items/${itemId}/logistics`);
    console.log('物品物流记录获取成功:', response.data);
    
    console.log('所有测试完成!');
  } catch (error) {
    console.error('物品物流记录获取失败:', error.message);
  }
}
