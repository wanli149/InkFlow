const http = require('http');

// 客户端配置
const clients = [
  { name: 'Admin Client (管理后台)', port: 3001 },
  { name: 'Theme Client (前台主题)', port: 3000 },
];

// 检查单个客户端
function checkClient(client) {
  return new Promise((resolve) => {
    const options = {
      hostname: 'localhost',
      port: client.port,
      path: '/',
      method: 'GET',
      timeout: 3000,
    };

    const req = http.request(options, (res) => {
      resolve({
        name: client.name,
        port: client.port,
        status: 'running',
        statusCode: res.statusCode,
      });
    });

    req.on('error', (error) => {
      resolve({
        name: client.name,
        port: client.port,
        status: 'not running',
        error: error.message,
      });
    });

    req.on('timeout', () => {
      req.destroy();
      resolve({
        name: client.name,
        port: client.port,
        status: 'timeout',
        error: 'Request timeout',
      });
    });

    req.end();
  });
}

// 检查所有客户端
async function checkAllClients() {
  console.log('🔍 检查客户端应用状态...\n');
  console.log('='.repeat(70));

  const results = await Promise.all(clients.map(checkClient));

  let runningCount = 0;
  let notRunningCount = 0;

  results.forEach((result) => {
    const statusIcon = result.status === 'running' ? '✅' : '❌';
    const statusText = result.status === 'running' 
      ? `运行中 (HTTP ${result.statusCode})` 
      : `未运行 (${result.error})`;
    
    console.log(`${statusIcon} ${result.name.padEnd(30)} Port: ${result.port}  ${statusText}`);
    
    if (result.status === 'running') {
      runningCount++;
    } else {
      notRunningCount++;
    }
  });

  console.log('='.repeat(70));
  console.log(`\n📊 总结: ${runningCount} 个客户端运行中, ${notRunningCount} 个客户端未运行\n`);

  if (notRunningCount > 0) {
    console.log('💡 提示: 使用以下命令启动客户端:');
    results.forEach((result) => {
      if (result.status !== 'running') {
        if (result.name.includes('Admin')) {
          console.log('   npm run dev:admin');
        } else if (result.name.includes('Theme')) {
          console.log('   npm run dev:theme');
        }
      }
    });
  }
}

checkAllClients().catch(console.error);
