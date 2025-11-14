const http = require('http');
const net = require('net');

// 基础设施服务配置
const infrastructure = [
  { name: 'PostgreSQL', host: 'localhost', port: 5432, type: 'tcp' },
  { name: 'Redis', host: 'localhost', port: 6379, type: 'tcp' },
  { name: 'OpenSearch/Elasticsearch', host: 'localhost', port: 9200, type: 'http', path: '/' },
  { name: 'MinIO (S3)', host: 'localhost', port: 9000, type: 'http', path: '/minio/health/live' },
];

// 检查 TCP 端口
function checkTcpPort(service) {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    const timeout = 3000;

    socket.setTimeout(timeout);
    socket.on('connect', () => {
      socket.destroy();
      resolve({
        name: service.name,
        port: service.port,
        status: 'running',
      });
    });

    socket.on('timeout', () => {
      socket.destroy();
      resolve({
        name: service.name,
        port: service.port,
        status: 'not running',
        error: 'Connection timeout',
      });
    });

    socket.on('error', (error) => {
      resolve({
        name: service.name,
        port: service.port,
        status: 'not running',
        error: error.message,
      });
    });

    socket.connect(service.port, service.host);
  });
}

// 检查 HTTP 服务
function checkHttpService(service) {
  return new Promise((resolve) => {
    const options = {
      hostname: service.host,
      port: service.port,
      path: service.path || '/',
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

// 检查单个服务
function checkService(service) {
  if (service.type === 'tcp') {
    return checkTcpPort(service);
  } else if (service.type === 'http') {
    return checkHttpService(service);
  }
}

// 检查所有基础设施
async function checkAllInfrastructure() {
  console.log('🔍 检查基础设施服务状态...\n');
  console.log('='.repeat(70));

  const results = await Promise.all(infrastructure.map(checkService));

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
  console.log(`\n📊 总结: ${runningCount} 个服务运行中, ${notRunningCount} 个服务未运行\n`);

  if (notRunningCount > 0) {
    console.log('💡 提示: 使用以下命令启动基础设施:');
    console.log('   docker-compose up -d');
  }
}

checkAllInfrastructure().catch(console.error);
