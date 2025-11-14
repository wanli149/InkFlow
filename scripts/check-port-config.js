// 端口配置检查脚本
const fs = require('fs');
const path = require('path');

console.log('🔍 检查端口配置...\n');
console.log('='.repeat(80));

// 1. 检查 .env 文件
console.log('\n📋 1. .env 文件配置');
console.log('-'.repeat(80));

const envPath = path.join(__dirname, '..', '.env');
const envContent = fs.readFileSync(envPath, 'utf-8');

const portConfig = {
  GATEWAY_PORT: null,
  AUTH_SERVICE_PORT: null,
  CONTENT_SERVICE_PORT: null,
  MEDIA_SERVICE_PORT: null,
  CONFIG_SERVICE_PORT: null,
  MONETIZATION_SERVICE_PORT: null,
};

envContent.split('\n').forEach(line => {
  Object.keys(portConfig).forEach(key => {
    if (line.startsWith(key + '=')) {
      portConfig[key] = line.split('=')[1].trim();
    }
  });
});

console.log('环境变量端口配置:');
Object.entries(portConfig).forEach(([key, value]) => {
  console.log(`  ${key.padEnd(30)} = ${value || '未配置'}`);
});

// 2. 检查端口重复
console.log('\n📋 2. 端口重复检查');
console.log('-'.repeat(80));

const ports = Object.values(portConfig).filter(p => p);
const portCounts = {};
ports.forEach(port => {
  portCounts[port] = (portCounts[port] || 0) + 1;
});

const duplicates = Object.entries(portCounts).filter(([_, count]) => count > 1);
if (duplicates.length > 0) {
  console.log('❌ 发现重复端口:');
  duplicates.forEach(([port, count]) => {
    console.log(`  端口 ${port} 被使用了 ${count} 次`);
    const services = Object.entries(portConfig)
      .filter(([_, p]) => p === port)
      .map(([name]) => name);
    console.log(`  服务: ${services.join(', ')}`);
  });
} else {
  console.log('✅ 没有重复端口');
}

// 3. 检查服务 main.ts 配置
console.log('\n📋 3. 服务 main.ts 配置检查');
console.log('-'.repeat(80));

const services = [
  { name: 'Auth Service', path: 'services/auth-service/src/main.ts', envVar: 'AUTH_SERVICE_PORT', defaultPort: 4001 },
  { name: 'Content Service', path: 'services/content-service/src/main.ts', envVar: 'CONTENT_SERVICE_PORT', defaultPort: 4002 },
  { name: 'Media Service', path: 'services/media-service/src/main.ts', envVar: 'MEDIA_SERVICE_PORT', defaultPort: 4003 },
  { name: 'Config Service', path: 'services/config-service/src/main.ts', envVar: 'CONFIG_SERVICE_PORT', defaultPort: 4004 },
  { name: 'Monetization Service', path: 'services/monetization-service/src/main.ts', envVar: 'MONETIZATION_SERVICE_PORT', defaultPort: 4005 },
];

let allCorrect = true;

services.forEach(service => {
  const filePath = path.join(__dirname, '..', service.path);
  const content = fs.readFileSync(filePath, 'utf-8');
  
  const envVarMatch = content.match(new RegExp(`process\\.env\\['${service.envVar}'\\]`));
  const defaultPortMatch = content.match(/\|\|\s*(\d+)/);
  
  const hasCorrectEnvVar = !!envVarMatch;
  const defaultPort = defaultPortMatch ? parseInt(defaultPortMatch[1]) : null;
  const isCorrect = hasCorrectEnvVar && defaultPort === service.defaultPort;
  
  const icon = isCorrect ? '✅' : '❌';
  console.log(`${icon} ${service.name.padEnd(25)} 环境变量: ${hasCorrectEnvVar ? service.envVar : '错误'}, 默认端口: ${defaultPort}`);
  
  if (!isCorrect) {
    allCorrect = false;
    if (!hasCorrectEnvVar) {
      console.log(`   ⚠️  应该使用: process.env['${service.envVar}']`);
    }
    if (defaultPort !== service.defaultPort) {
      console.log(`   ⚠️  默认端口应该是: ${service.defaultPort}`);
    }
  }
});

// 4. 总结
console.log('\n📋 4. 总结');
console.log('-'.repeat(80));

if (duplicates.length === 0 && allCorrect) {
  console.log('✅ 所有端口配置正确！');
} else {
  console.log('❌ 发现配置问题，请修复后重新启动服务');
}

console.log('\n' + '='.repeat(80));
