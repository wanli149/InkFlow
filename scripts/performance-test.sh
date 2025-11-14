#!/bin/bash

# 墨流 InkFlow 性能测试脚本
# 使用 k6 进行压力测试和性能验证

set -e

# 颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 配置
GRAPHQL_ENDPOINT="${GRAPHQL_ENDPOINT:-http://localhost:4000/graphql}"
ADMIN_CLIENT_URL="${ADMIN_CLIENT_URL:-http://localhost:3001}"
THEME_CLIENT_URL="${THEME_CLIENT_URL:-http://localhost:3000}"
TEST_DURATION="${TEST_DURATION:-5m}"
VUS="${VUS:-100}"

echo -e "${GREEN}墨流 InkFlow 性能测试${NC}"
echo "================================"
echo "GraphQL Endpoint: $GRAPHQL_ENDPOINT"
echo "Test Duration: $TEST_DURATION"
echo "Virtual Users: $VUS"
echo "================================"

# 检查 k6 是否安装
if ! command -v k6 &> /dev/null; then
    echo -e "${RED}错误: k6 未安装${NC}"
    echo "请访问 https://k6.io/docs/getting-started/installation/ 安装 k6"
    exit 1
fi

# 创建测试脚本目录
mkdir -p tests/performance

# 1. GraphQL API 压力测试
echo -e "\n${YELLOW}1. GraphQL API 压力测试${NC}"
cat > tests/performance/graphql-load-test.js << 'EOF'
import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate, Trend } from 'k6/metrics';

// 自定义指标
const errorRate = new Rate('errors');
const queryDuration = new Trend('query_duration');

export let options = {
  stages: [
    { duration: '1m', target: 50 },   // 预热
    { duration: '3m', target: 100 },  // 正常负载
    { duration: '2m', target: 200 },  // 高负载
    { duration: '1m', target: 0 },    // 冷却
  ],
  thresholds: {
    'http_req_duration': ['p(95)<500', 'p(99)<1000'],
    'errors': ['rate<0.01'],
    'http_req_failed': ['rate<0.01'],
  },
};

const GRAPHQL_ENDPOINT = __ENV.GRAPHQL_ENDPOINT || 'http://localhost:4000/graphql';

// 测试查询
const queries = [
  {
    name: 'GetPosts',
    query: `
      query GetPosts {
        posts(limit: 10) {
          id
          title
          excerpt
          createdAt
        }
      }
    `,
  },
  {
    name: 'GetPost',
    query: `
      query GetPost($id: ID!) {
        post(id: $id) {
          id
          title
          content
          author {
            id
            username
          }
        }
      }
    `,
    variables: { id: 'test-post-id' },
  },
  {
    name: 'GetThemeSettings',
    query: `
      query GetThemeSettings {
        themeSettings(themeId: "puyu") {
          id
          configJson {
            primaryBackground
            accentColor
          }
        }
      }
    `,
  },
];

export default function () {
  // 随机选择一个查询
  const query = queries[Math.floor(Math.random() * queries.length)];
  
  const payload = JSON.stringify({
    query: query.query,
    variables: query.variables || {},
  });

  const params = {
    headers: {
      'Content-Type': 'application/json',
    },
  };

  const startTime = Date.now();
  const res = http.post(GRAPHQL_ENDPOINT, payload, params);
  const duration = Date.now() - startTime;

  // 记录指标
  queryDuration.add(duration);
  
  // 检查响应
  const success = check(res, {
    'status is 200': (r) => r.status === 200,
    'no errors': (r) => {
      try {
        const body = JSON.parse(r.body);
        return !body.errors;
      } catch (e) {
        return false;
      }
    },
    'response time < 500ms': () => duration < 500,
  });

  errorRate.add(!success);

  sleep(1);
}

export function handleSummary(data) {
  return {
    'tests/performance/graphql-results.json': JSON.stringify(data),
    stdout: textSummary(data, { indent: ' ', enableColors: true }),
  };
}

function textSummary(data, options) {
  const indent = options.indent || '';
  const enableColors = options.enableColors || false;
  
  let summary = '\n';
  summary += indent + '✓ GraphQL API Performance Test Results\n';
  summary += indent + '=====================================\n\n';
  
  const metrics = data.metrics;
  
  summary += indent + `Total Requests: ${metrics.http_reqs.values.count}\n`;
  summary += indent + `Failed Requests: ${metrics.http_req_failed.values.passes}\n`;
  summary += indent + `Error Rate: ${(metrics.errors.values.rate * 100).toFixed(2)}%\n\n`;
  
  summary += indent + 'Response Times:\n';
  summary += indent + `  Average: ${metrics.http_req_duration.values.avg.toFixed(2)}ms\n`;
  summary += indent + `  Median: ${metrics.http_req_duration.values.med.toFixed(2)}ms\n`;
  summary += indent + `  P95: ${metrics.http_req_duration.values['p(95)'].toFixed(2)}ms\n`;
  summary += indent + `  P99: ${metrics.http_req_duration.values['p(99)'].toFixed(2)}ms\n\n`;
  
  summary += indent + `Throughput: ${metrics.http_reqs.values.rate.toFixed(2)} req/s\n`;
  
  return summary;
}
EOF

k6 run tests/performance/graphql-load-test.js

# 2. 前端页面加载测试
echo -e "\n${YELLOW}2. 前端页面加载测试${NC}"
cat > tests/performance/frontend-load-test.js << 'EOF'
import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate, Trend } from 'k6/metrics';

const errorRate = new Rate('errors');
const pageLoadTime = new Trend('page_load_time');

export let options = {
  stages: [
    { duration: '2m', target: 50 },
    { duration: '3m', target: 100 },
    { duration: '2m', target: 0 },
  ],
  thresholds: {
    'http_req_duration': ['p(95)<2000'],
    'errors': ['rate<0.01'],
  },
};

const THEME_CLIENT_URL = __ENV.THEME_CLIENT_URL || 'http://localhost:3000';

const pages = [
  '/',
  '/posts',
  '/posts/test-post-id',
  '/subscribe',
];

export default function () {
  const page = pages[Math.floor(Math.random() * pages.length)];
  const url = THEME_CLIENT_URL + page;
  
  const startTime = Date.now();
  const res = http.get(url);
  const duration = Date.now() - startTime;

  pageLoadTime.add(duration);

  const success = check(res, {
    'status is 200': (r) => r.status === 200,
    'page loads in < 2s': () => duration < 2000,
  });

  errorRate.add(!success);

  sleep(2);
}
EOF

k6 run tests/performance/frontend-load-test.js

# 3. 数据库查询性能测试
echo -e "\n${YELLOW}3. 数据库查询性能测试${NC}"
cat > tests/performance/database-test.js << 'EOF'
import http from 'k6/http';
import { check, sleep } from 'k6';

export let options = {
  vus: 50,
  duration: '3m',
  thresholds: {
    'http_req_duration': ['p(95)<300'],
  },
};

const GRAPHQL_ENDPOINT = __ENV.GRAPHQL_ENDPOINT || 'http://localhost:4000/graphql';

// 测试复杂查询
const complexQuery = `
  query ComplexQuery {
    posts(limit: 20) {
      id
      title
      content
      author {
        id
        username
        membershipTier {
          id
          name
        }
      }
      category {
        id
        name
      }
      tags {
        id
        name
      }
    }
  }
`;

export default function () {
  const payload = JSON.stringify({
    query: complexQuery,
  });

  const params = {
    headers: {
      'Content-Type': 'application/json',
    },
  };

  const res = http.post(GRAPHQL_ENDPOINT, payload, params);

  check(res, {
    'status is 200': (r) => r.status === 200,
    'query completes in < 300ms': (r) => r.timings.duration < 300,
    'returns data': (r) => {
      try {
        const body = JSON.parse(r.body);
        return body.data && body.data.posts && body.data.posts.length > 0;
      } catch (e) {
        return false;
      }
    },
  });

  sleep(1);
}
EOF

k6 run tests/performance/database-test.js

# 4. 缓存性能测试
echo -e "\n${YELLOW}4. 缓存性能测试${NC}"
cat > tests/performance/cache-test.js << 'EOF'
import http from 'k6/http';
import { check, sleep } from 'k6';

export let options = {
  vus: 100,
  duration: '2m',
};

const GRAPHQL_ENDPOINT = __ENV.GRAPHQL_ENDPOINT || 'http://localhost:4000/graphql';

// 测试缓存命中
const cachedQuery = `
  query GetThemeSettings {
    themeSettings(themeId: "puyu") {
      id
      configJson {
        primaryBackground
        secondaryBackground
        accentColor
      }
    }
  }
`;

export default function () {
  const payload = JSON.stringify({
    query: cachedQuery,
  });

  const params = {
    headers: {
      'Content-Type': 'application/json',
    },
  };

  const res = http.post(GRAPHQL_ENDPOINT, payload, params);

  check(res, {
    'status is 200': (r) => r.status === 200,
    'cached response < 50ms': (r) => r.timings.duration < 50,
  });

  sleep(0.1);
}
EOF

k6 run tests/performance/cache-test.js

# 5. 生成性能报告
echo -e "\n${YELLOW}5. 生成性能报告${NC}"
cat > tests/performance/report.html << 'EOF'
<!DOCTYPE html>
<html>
<head>
    <title>InkFlow Performance Test Report</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            max-width: 1200px;
            margin: 0 auto;
            padding: 20px;
        }
        h1 { color: #333; }
        .metric {
            background: #f5f5f5;
            padding: 15px;
            margin: 10px 0;
            border-radius: 5px;
        }
        .success { color: #28a745; }
        .warning { color: #ffc107; }
        .error { color: #dc3545; }
    </style>
</head>
<body>
    <h1>墨流 InkFlow 性能测试报告</h1>
    <p>测试时间: <span id="timestamp"></span></p>
    
    <h2>测试结果</h2>
    <div id="results"></div>
    
    <script>
        document.getElementById('timestamp').textContent = new Date().toLocaleString();
        
        // 这里可以加载 JSON 结果并渲染
        const results = {
            graphql: 'tests/performance/graphql-results.json',
        };
        
        document.getElementById('results').innerHTML = `
            <div class="metric">
                <h3>GraphQL API 测试</h3>
                <p>详细结果请查看: ${results.graphql}</p>
            </div>
        `;
    </script>
</body>
</html>
EOF

echo -e "\n${GREEN}性能测试完成！${NC}"
echo "报告已生成: tests/performance/report.html"
echo "详细结果: tests/performance/graphql-results.json"

# 检查测试结果
if [ -f tests/performance/graphql-results.json ]; then
    echo -e "\n${YELLOW}性能测试摘要:${NC}"
    cat tests/performance/graphql-results.json | jq '.metrics | {
        total_requests: .http_reqs.values.count,
        error_rate: .errors.values.rate,
        avg_duration: .http_req_duration.values.avg,
        p95_duration: .http_req_duration.values["p(95)"],
        throughput: .http_reqs.values.rate
    }'
fi

echo -e "\n${GREEN}✓ 所有性能测试已完成${NC}"
