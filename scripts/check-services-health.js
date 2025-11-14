const http = require('http');

// 服务配置
const services = [
  { name: 'Gateway', port: 4000, path: '/health' },
  { name: 'Auth Service', port: 4001, path: '/graphql' },
  { name: 'Content Service', port: 4002, path: '/graphql' },
  { name: 'Media Service', port: 4003, path: '/graphql' },
  { name: 'Config Service', port: 4004, path: '/graphql' },
  { name: 'Monetization Service', port: 4005, path: '/graphql' },
  { name: 'Search Service', port: 4007, path: '/graphql' },
  { name: 'AI Service', port: 4008, path: '/graphql' },
];

// 检查单个服务
function checkService(service) {
  return new Promise((resolve) => {
    const options = {
      hostname: 'localhost',
      port: service.port,
      path: service.path,
      method: 'GET',
      timeout: 3000,
    };

    const req = http.request(options, (res) => {
      resolve({
        name: service.name,
        port: service.port,
        status: 'running',
        statusCode: res.statusCode,
      });
    });

    req.on('error', (error) => {
      resolve({
        name: service.name,
        port: service.port,
        status: 'not running',
        error: error.message,
      });
    });

    req.on('timeout', () => {
      req.destroy();
      resolve({
        name: service.name,
        port: service.port,
        status: 'timeout',
        error: 'Request timeout',
      });
    });

    req.end();
  });
}

// 检查所有服务
async function checkAllServices() {
  console.log('🔍 检查所有服务运行状态...\n');
  console.log('='.repeat(70));

  const results = await Promise.all(services.map(checkService));

  let runningCount = 0;
  let notRunningCount = 0;

  results.forEach((result) => {
    const statusIcon = result.status === 'running' ? '✅' : '❌';
    const statusText = result.status === 'running' 
      ? `运行中 (HTTP ${result.statusCode})` 
      : `未运行 (${result.error})`;
    
    console.log(`${statusIcon} ${result.name.padEnd(25)} Port: ${result.port}  ${statusText}`);
    
    if (result.status === 'running') {
      runningCount++;
    } else {
      notRunningCount++;
    }
  });

  console.log('='.repeat(70));
  console.log(`\n📊 总结: ${runningCount} 个服务运行中, ${notRunningCount} 个服务未运行\n`);

  if (notRunningCount > 0) {
    console.log('💡 提示: 使用以下命令启动服务:');
    results.forEach((result) => {
      if (result.status !== 'running') {
        const serviceName = result.name.toLowerCase().replace(' service', '');
        console.log(`   npm run dev:${serviceName}`);
      }
    });
  }
}

checkAllServices().catch(console.error);
