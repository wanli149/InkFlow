#!/usr/bin/env node

/**
 * 墨流 InkFlow API 集成测试脚本
 * 验证所有 GraphQL API 是否正确集成
 */

const axios = require('axios');

// 配置
const GATEWAY_URL = process.env.GATEWAY_URL || 'http://localhost:4000/graphql';
const TIMEOUT = 5000;

// 颜色输出
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

// GraphQL 查询测试用例
const testCases = [
  {
    name: 'Schema Introspection',
    query: `
      query {
        __schema {
          queryType {
            name
            fields {
              name
              type {
                name
              }
            }
          }
        }
      }
    `,
    expectedFields: ['__schema'],
  },
  {
    name: 'Auth Service - User Types',
    query: `
      query {
        __type(name: "User") {
          name
          fields {
            name
            type {
              name
            }
          }
        }
      }
    `,
    expectedFields: ['__type'],
  },
  {
    name: 'Content Service - Post Types',
    query: `
      query {
        __type(name: "Post") {
          name
          fields {
            name
            type {
              name
            }
          }
        }
      }
    `,
    expectedFields: ['__type'],
  },
  {
    name: 'Config Service - Theme Settings',
    query: `
      query {
        __type(name: "ThemeSettings") {
          name
          fields {
            name
            type {
              name
            }
          }
        }
      }
    `,
    expectedFields: ['__type'],
  },
  {
    name: 'Monetization Service - Order Types',
    query: `
      query {
        __type(name: "Order") {
          name
          fields {
            name
            type {
              name
            }
          }
        }
      }
    `,
    expectedFields: ['__type'],
  },
  {
    name: 'Search Service - Search Types',
    query: `
      query {
        __type(name: "SearchPostsResult") {
          name
          fields {
            name
            type {
              name
            }
          }
        }
      }
    `,
    expectedFields: ['__type'],
  },
  {
    name: 'Media Service - Media Types',
    query: `
      query {
        __type(name: "MediaFile") {
          name
          fields {
            name
            type {
              name
            }
          }
        }
      }
    `,
    expectedFields: ['__type'],
  },
  {
    name: 'AI Service - AI Types',
    query: `
      query {
        __schema {
          mutationType {
            fields {
              name
              description
            }
          }
        }
      }
    `,
    expectedFields: ['__schema'],
  },
];

// 执行 GraphQL 查询
async function executeQuery(query, variables = {}) {
  try {
    const response = await axios.post(
      GATEWAY_URL,
      {
        query,
        variables,
      },
      {
        timeout: TIMEOUT,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    return response.data;
  } catch (error) {
    if (error.response) {
      return error.response.data;
    }
    throw error;
  }
}

// 验证测试结果
function validateResult(result, expectedFields) {
  if (result.errors) {
    return {
      success: false,
      message: `GraphQL Errors: ${result.errors.map(e => e.message).join(', ')}`,
    };
  }

  if (!result.data) {
    return {
      success: false,
      message: 'No data returned',
    };
  }

  for (const field of expectedFields) {
    if (!(field in result.data)) {
      return {
        success: false,
        message: `Missing expected field: ${field}`,
      };
    }
  }

  return {
    success: true,
    message: 'Test passed',
  };
}

// 运行单个测试
async function runTest(testCase) {
  log(`\n🧪 Testing: ${testCase.name}`, 'cyan');
  
  try {
    const result = await executeQuery(testCase.query);
    const validation = validateResult(result, testCase.expectedFields);
    
    if (validation.success) {
      log(`✅ ${validation.message}`, 'green');
      return true;
    } else {
      log(`❌ ${validation.message}`, 'red');
      if (result.errors) {
        result.errors.forEach(error => {
          log(`   Error: ${error.message}`, 'red');
        });
      }
      return false;
    }
  } catch (error) {
    log(`❌ Network Error: ${error.message}`, 'red');
    return false;
  }
}

// 测试 Gateway 健康状态
async function testGatewayHealth() {
  log('🏥 Testing Gateway Health...', 'blue');
  
  try {
    const healthUrl = GATEWAY_URL.replace('/graphql', '/health');
    const response = await axios.get(healthUrl, { timeout: TIMEOUT });
    
    if (response.status === 200) {
      log('✅ Gateway is healthy', 'green');
      return true;
    } else {
      log(`❌ Gateway health check failed: ${response.status}`, 'red');
      return false;
    }
  } catch (error) {
    log(`❌ Gateway health check error: ${error.message}`, 'red');
    return false;
  }
}

// 测试 Federation 服务发现
async function testServiceDiscovery() {
  log('\n🔍 Testing Service Discovery...', 'blue');
  
  const query = `
    query {
      _service {
        sdl
      }
    }
  `;
  
  try {
    const result = await executeQuery(query);
    
    if (result.data && result.data._service && result.data._service.sdl) {
      log('✅ Federation service discovery working', 'green');
      
      // 检查 SDL 中是否包含各个服务的类型
      const sdl = result.data._service.sdl;
      const serviceTypes = ['User', 'Post', 'Order', 'ThemeSettings', 'MediaFile'];
      const foundTypes = serviceTypes.filter(type => sdl.includes(type));
      
      log(`📊 Found ${foundTypes.length}/${serviceTypes.length} service types: ${foundTypes.join(', ')}`, 'cyan');
      
      return foundTypes.length > 0;
    } else {
      log('❌ Federation service discovery failed', 'red');
      return false;
    }
  } catch (error) {
    log(`❌ Service discovery error: ${error.message}`, 'red');
    return false;
  }
}

// 主测试函数
async function main() {
  log('🚀 Starting InkFlow API Integration Tests', 'blue');
  log(`📡 Gateway URL: ${GATEWAY_URL}`, 'cyan');
  
  // 测试 Gateway 健康状态
  const healthOk = await testGatewayHealth();
  if (!healthOk) {
    log('\n❌ Gateway is not healthy, skipping API tests', 'red');
    process.exit(1);
  }
  
  // 测试服务发现
  const discoveryOk = await testServiceDiscovery();
  if (!discoveryOk) {
    log('\n⚠️  Service discovery issues detected, but continuing with tests', 'yellow');
  }
  
  // 运行所有测试用例
  log('\n📋 Running API Tests...', 'blue');
  
  let passedTests = 0;
  let totalTests = testCases.length;
  
  for (const testCase of testCases) {
    const success = await runTest(testCase);
    if (success) {
      passedTests++;
    }
  }
  
  // 输出测试结果
  log('\n📊 Test Results:', 'blue');
  log(`✅ Passed: ${passedTests}`, 'green');
  log(`❌ Failed: ${totalTests - passedTests}`, 'red');
  log(`📈 Success Rate: ${Math.round((passedTests / totalTests) * 100)}%`, 'cyan');
  
  if (passedTests === totalTests) {
    log('\n🎉 All API integration tests passed!', 'green');
    log('\n🔗 Available Endpoints:', 'blue');
    log('• GraphQL Gateway: http://localhost:4000/graphql', 'cyan');
    log('• Admin Client: http://localhost:3001', 'cyan');
    log('• Theme Client: http://localhost:3000', 'cyan');
    process.exit(0);
  } else {
    log('\n⚠️  Some tests failed. Please check the service configurations.', 'yellow');
    log('\n🛠️  Troubleshooting:', 'blue');
    log('1. Ensure all services are running: npm run dev', 'cyan');
    log('2. Check Docker services: npm run docker:up', 'cyan');
    log('3. Verify environment variables in .env file', 'cyan');
    log('4. Check service logs for errors', 'cyan');
    process.exit(1);
  }
}

// 运行测试
if (require.main === module) {
  main().catch(error => {
    log(`💥 Unexpected error: ${error.message}`, 'red');
    process.exit(1);
  });
}

module.exports = { executeQuery, validateResult, runTest };