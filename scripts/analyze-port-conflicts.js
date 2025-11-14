// 端口冲突分析脚本

const portConfig = {
  // .env 中定义的端口
  envPorts: {
    GATEWAY_PORT: 4000,
    AUTH_SERVICE_PORT: 4011,
    CONTENT_SERVICE_PORT: 4012,
    MEDIA_SERVICE_PORT: 4013,
    CONFIG_SERVICE_PORT: 4014,
    MONETIZATION_SERVICE_PORT: 4015,
    SEARCH_SERVICE_PORT: 4016,
    PORT: 4011, // 通用 PORT 变量
  },
  
  // Gateway 配置中的服务 URL
  gatewayUrls: {
    AUTH_SERVICE_URL: 4001,
    CONTENT_SERVICE_URL: 4002,
    MEDIA_SERVICE_URL: 4003,
    CONFIG_SERVICE_URL: 4004,
    MONETIZATION_SERVICE_URL: 4005,
    SEARCH_SERVICE_URL: 4007,
    AI_SERVICE_URL: 4008,
  },
  
  // 各服务 main.ts 中的默认端口
  serviceDefaults: {
    'auth-service': 4011,
    'content-service': 4002,
    'media-service': 4003,
    'config-service': 4005,
    'monetization-service': 4005,
    'search-service': 4007,
    'ai-service': 4008,
  },
  
  // 实际运行的端口
  actualPorts: {
    'gateway': 4000,
    'auth-service': 4001,
    'content-service': 4002,
    'media-service': 4003,
    'config-service': 4004,
    'monetization-service': 4005,
    'search-service': 4007,
    'ai-service': 4008,
  },
};

console.log('🔍 InkFlow 端口配置冲突分析\n');
console.log('='.repeat(80));

// 1. 检查 .env 配置冲突
console.log('\n📋 1. .env 文件端口配置分析');
console.log('-'.repeat(80));
console.log('问题: PORT=4011 与 AUTH_SERVICE_PORT=4011 冲突');
console.log('影响: 如果其他服务使用 PORT 变量，会与 Auth Service 冲突');
console.log('建议: 移除通用 PORT 变量，每个服务使用专用端口变量\n');

// 2. 检查 Gateway URL 与实际端口不匹配
console.log('📋 2. Gateway 配置 vs 实际端口');
console.log('-'.repeat(80));
const mismatches = [];

Object.entries(portConfig.gatewayUrls).forEach(([service, gatewayPort]) => {
  const serviceName = service.replace('_SERVICE_URL', '').toLowerCase().replace('_', '-');
  const actualPort = portConfig.actualPorts[serviceName + '-service'] || portConfig.actualPorts[serviceName];
  const envPort = portConfig.envPorts[service.replace('_URL', '_PORT')];
  
  if (gatewayPort !== actualPort) {
    mismatches.push({
      service: serviceName,
      gatewayUrl: gatewayPort,
      actualPort: actualPort,
      envPort: envPort,
    });
  }
});

if (mismatches.length > 0) {
  console.log('❌ 发现端口不匹配:\n');
  mismatches.forEach(m => {
    console.log(`  ${m.service}:`);
    console.log(`    Gateway URL 配置: ${m.gatewayUrl}`);
    console.log(`    实际运行端口:    ${m.actualPort}`);
    console.log(`    .env 配置端口:   ${m.envPort || '未配置'}`);
    console.log('');
  });
} else {
  console.log('✅ Gateway URL 配置与实际端口匹配\n');
}

// 3. 检查服务默认端口冲突
console.log('📋 3. 服务代码中的默认端口冲突');
console.log('-'.repeat(80));
const defaultPortConflicts = {};

Object.entries(portConfig.serviceDefaults).forEach(([service, port]) => {
  if (!defaultPortConflicts[port]) {
    defaultPortConflicts[port] = [];
  }
  defaultPortConflicts[port].push(service);
});

const conflicts = Object.entries(defaultPortConflicts).filter(([_, services]) => services.length > 1);

if (conflicts.length > 0) {
  console.log('❌ 发现默认端口冲突:\n');
  conflicts.forEach(([port, services]) => {
    console.log(`  端口 ${port} 被以下服务使用:`);
    services.forEach(s => console.log(`    - ${s}`));
    console.log('');
  });
} else {
  console.log('✅ 没有默认端口冲突\n');
}

// 4. 推荐的端口配置
console.log('📋 4. 推荐的端口配置方案');
console.log('-'.repeat(80));
console.log(`
统一端口方案 (4000-4099):
  
  基础设施:
    PostgreSQL:     5432
    Redis:          6379
    OpenSearch:     9200
    MinIO:          9000
  
  后端服务:
    Gateway:        4000  ✅ 正确
    Auth:           4001  ✅ 正确
    Content:        4002  ✅ 正确
    Media:          4003  ✅ 正确
    Config:         4004  ✅ 正确
    Monetization:   4005  ✅ 正确
    Search:         4007  ✅ 正确
    AI:             4008  ✅ 正确
  
  前端客户端:
    Theme Client:   3000  ✅ 正确
    Admin Client:   3001  ✅ 正确
`);

// 5. 需要修复的问题
console.log('📋 5. 需要修复的配置');
console.log('-'.repeat(80));
console.log(`
需要修改 .env 文件:
  ❌ 删除: PORT=4011
  ❌ 修改: AUTH_SERVICE_PORT=4011 → 4001
  ❌ 修改: CONTENT_SERVICE_PORT=4012 → 4002
  ❌ 修改: MEDIA_SERVICE_PORT=4013 → 4003
  ❌ 修改: CONFIG_SERVICE_PORT=4014 → 4004
  ❌ 修改: MONETIZATION_SERVICE_PORT=4015 → 4005
  ❌ 修改: SEARCH_SERVICE_PORT=4016 → 4007

需要修改服务代码:
  ❌ auth-service/src/main.ts: 默认端口 4011 → 4001
  ❌ config-service/src/main.ts: 默认端口 4005 → 4004
  ❌ monetization-service/src/main.ts: 默认端口 4005 → 4005 (已正确)
`);

console.log('='.repeat(80));
console.log('\n✨ 运行 npm run fix:ports 自动修复这些问题\n');
