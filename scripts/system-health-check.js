const http = require('http');
const net = require('net');

// 配置
const config = {
  infrastructure: [
    { name: 'PostgreSQL', host: 'localhost', port: 5432, type: 'tcp' },
    { name: 'Redis', host: 'localhost', port: 6379, type: 'tcp' },
    { name: 'OpenSearch/Elasticsearch', host: 'localhost', port: 9200, type: 'http', path: '/' },
    { name: 'MinIO (S3)', host: 'localhost', port: 9000, type: 'http', path: '/minio/health/live' },
  ],
  services: [
    { name: 'Gateway', port: 4000, path: '/health' },
    { name: 'Auth Service', port: 4001, path: '/graphql' },
    { name: 'Content Service', port: 4002, path: '/graphql' },
    { name: 'Media Service', port: 4003, path: '/graphql' },
    { name: 'Config Service', port: 4004, path: '/graphql' },
    { name: 'Monetization Service', port: 4005, path: '/graphql' },
    { name: 'Search Service', port: 4007, path: '/graphql' },
    { name: 'AI Service', port: 4008, path: '/graphql' },
  ],
  clients: [
    { name: 'Admin Client', port: 3001 },
    { name: 'Theme Client', port: 3000 },
  ],
};

// 检查 TCP 端口
function checkTcpPort(service) {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    socket.setTimeout(3000);
    
    socket.on('connect', () => {
      socket.destroy();
      resolve({ ...service, status: 'running' });
    });

    socket.on('timeout', () => {
      socket.destroy();
      resolve({ ...service, status: 'not running', error: 'Connection timeout' });
    });

    socket.on('error', (error) => {
      resolve({ ...service, status: 'not running', error: error.message });
    });

    socket.connect(service.port, service.host);
  });
}

// 检查 HTTP 服务
function checkHttpService(service) {
  return new Promise((resolve) => {
    const options = {
      hostname: service.host || 'localhost',
      port: service.port,
      path: service.path || '/',
      method: 'GET',
      timeout: 3000,
    };

    const req = http.request(options, (res) => {
      resolve({ ...service, status: 'running', statusCode: res.statusCode });
    });

    req.on('error', (error) => {
      resolve({ ...service, status: 'not running', error: error.message });
    });

    req.on('timeout', () => {
      req.destroy();
      resolve({ ...service, status: 'timeout', error: 'Request timeout' });
    });

    req.end();
  });
}

// 检查服务
function checkService(service) {
  if (service.type === 'tcp') {
    return checkTcpPort(service);
  } else {
    return checkHttpService(service);
  }
}

// 打印分类结果
function printResults(title, results) {
  console.log(`\n${title}`);
  console.log('='.repeat(70));
  
  let runningCount = 0;
  let notRunningCount = 0;

  results.forEach((result) => {
    const statusIcon = result.status === 'running' ? '✅' : '❌';
    const statusText = result.status === 'running' 
      ? (result.statusCode ? `运行中 (HTTP ${result.statusCode})` : '运行中')
      : `未运行 (${result.error})`;
    
    console.log(`${statusIcon} ${result.name.padEnd(30)} Port: ${result.port}  ${statusText}`);
    
    if (result.status === 'running') {
      runningCount++;
    } else {
      notRunningCount++;
    }
  });

  console.log('='.repeat(70));
  console.log(`小计: ${runningCount}/${results.length} 运行中\n`);
  
  return { running: runningCount, notRunning: notRunningCount };
}

// 主函数
async function checkSystemHealth() {
  console.log('\n🏥 InkFlow 博客系统 - 健康检查报告');
  console.log('⏰ 检查时间:', new Date().toLocaleString('zh-CN'));
  console.log('='.repeat(70));

  // 检查基础设施
  const infraResults = await Promise.all(config.infrastructure.map(checkService));
  const infraStats = printResults('📦 基础设施服务', infraResults);

  // 检查后端服务
  const serviceResults = await Promise.all(config.services.map(checkService));
  const serviceStats = printResults('🚀 后端微服务', serviceResults);

  // 检查客户端
  const clientResults = await Promise.all(config.clients.map(checkService));
  const clientStats = printResults('💻 前端客户端', clientResults);

  // 总结
  const totalRunning = infraStats.running + serviceStats.running + clientStats.running;
  const totalServices = config.infrastructure.length + config.services.length + config.clients.length;
  const healthPercentage = ((totalRunning / totalServices) * 100).toFixed(1);

  console.log('\n📊 总体状态');
  console.log('='.repeat(70));
  console.log(`总计: ${totalRunning}/${totalServices} 服务运行中 (${healthPercentage}%)`);
  console.log(`  - 基础设施: ${infraStats.running}/${config.infrastructure.length}`);
  console.log(`  - 后端服务: ${serviceStats.running}/${config.services.length}`);
  console.log(`  - 前端客户端: ${clientStats.running}/${config.clients.length}`);

  // 系统状态评估
  let systemStatus = '';
  let statusIcon = '';
  if (healthPercentage >= 90) {
    systemStatus = '优秀 - 系统运行正常';
    statusIcon = '🟢';
  } else if (healthPercentage >= 70) {
    systemStatus = '良好 - 部分服务未运行';
    statusIcon = '🟡';
  } else if (healthPercentage >= 50) {
    systemStatus = '警告 - 多个服务未运行';
    statusIcon = '🟠';
  } else {
    systemStatus = '严重 - 大部分服务未运行';
    statusIcon = '🔴';
  }

  console.log(`\n${statusIcon} 系统健康度: ${systemStatus}`);
  console.log('='.repeat(70));

  // 建议
  const allResults = [...infraResults, ...serviceResults, ...clientResults];
  const notRunning = allResults.filter(r => r.status !== 'running');
  
  if (notRunning.length > 0) {
    console.log('\n💡 启动建议:');
    
    const infraNotRunning = notRunning.filter(r => config.infrastructure.some(i => i.name === r.name));
    if (infraNotRunning.length > 0) {
      console.log('\n  基础设施服务:');
      console.log('    docker-compose up -d');
    }

    const servicesNotRunning = notRunning.filter(r => config.services.some(s => s.name === r.name));
    if (servicesNotRunning.length > 0) {
      console.log('\n  后端服务:');
      servicesNotRunning.forEach(s => {
        const serviceName = s.name.toLowerCase().replace(' service', '');
        console.log(`    npm run dev:${serviceName}`);
      });
    }

    const clientsNotRunning = notRunning.filter(r => config.clients.some(c => c.name === r.name));
    if (clientsNotRunning.length > 0) {
      console.log('\n  前端客户端:');
      clientsNotRunning.forEach(c => {
        const clientName = c.name.toLowerCase().replace(' client', '');
        console.log(`    npm run dev:${clientName}`);
      });
    }
  } else {
    console.log('\n✨ 所有服务运行正常！');
  }

  console.log('\n');
}

checkSystemHealth().catch(console.error);
