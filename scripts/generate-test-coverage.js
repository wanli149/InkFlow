#!/usr/bin/env node

/**
 * 生成测试覆盖率报告
 * 
 * 使用方法:
 * node scripts/generate-test-coverage.js
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const services = [
  'auth-service',
  'content-service',
  'media-service',
  'config-service',
  'monetization-service',
  'gateway',
];

console.log('🧪 开始生成测试覆盖率报告...\n');

const results = [];

for (const service of services) {
  const servicePath = path.join('services', service);
  
  if (!fs.existsSync(servicePath)) {
    console.log(`⚠️  跳过 ${service} (目录不存在)`);
    continue;
  }

  console.log(`📊 运行 ${service} 测试...`);
  
  try {
    // 运行测试并生成覆盖率报告
    const output = execSync(
      `npm test -- --coverage --coverageReporters=json-summary`,
      {
        cwd: servicePath,
        encoding: 'utf-8',
        stdio: 'pipe',
      }
    );

    // 读取覆盖率报告
    const coveragePath = path.join(servicePath, 'coverage', 'coverage-summary.json');
    
    if (fs.existsSync(coveragePath)) {
      const coverage = JSON.parse(fs.readFileSync(coveragePath, 'utf-8'));
      const total = coverage.total;
      
      results.push({
        service,
        statements: total.statements.pct,
        branches: total.branches.pct,
        functions: total.functions.pct,
        lines: total.lines.pct,
      });
      
      console.log(`✅ ${service}: ${total.lines.pct.toFixed(2)}% 行覆盖率\n`);
    } else {
      console.log(`⚠️  ${service}: 无覆盖率数据\n`);
    }
  } catch (error) {
    console.log(`❌ ${service}: 测试失败\n`);
    results.push({
      service,
      statements: 0,
      branches: 0,
      functions: 0,
      lines: 0,
      error: true,
    });
  }
}

// 生成汇总报告
console.log('\n📈 测试覆盖率汇总报告\n');
console.log('┌─────────────────────────┬───────────┬──────────┬───────────┬────────┐');
console.log('│ 服务                     │ 语句      │ 分支     │ 函数      │ 行     │');
console.log('├─────────────────────────┼───────────┼──────────┼───────────┼────────┤');

for (const result of results) {
  if (result.error) {
    console.log(
      `│ ${result.service.padEnd(23)} │ ${'错误'.padEnd(9)} │ ${'错误'.padEnd(8)} │ ${'错误'.padEnd(9)} │ ${'错误'.padEnd(6)} │`
    );
  } else {
    console.log(
      `│ ${result.service.padEnd(23)} │ ${(result.statements.toFixed(2) + '%').padEnd(9)} │ ${(result.branches.toFixed(2) + '%').padEnd(8)} │ ${(result.functions.toFixed(2) + '%').padEnd(9)} │ ${(result.lines.toFixed(2) + '%').padEnd(6)} │`
    );
  }
}

console.log('└─────────────────────────┴───────────┴──────────┴───────────┴────────┘\n');

// 计算平均覆盖率
const validResults = results.filter(r => !r.error);
if (validResults.length > 0) {
  const avgStatements = validResults.reduce((sum, r) => sum + r.statements, 0) / validResults.length;
  const avgBranches = validResults.reduce((sum, r) => sum + r.branches, 0) / validResults.length;
  const avgFunctions = validResults.reduce((sum, r) => sum + r.functions, 0) / validResults.length;
  const avgLines = validResults.reduce((sum, r) => sum + r.lines, 0) / validResults.length;

  console.log('📊 平均覆盖率:');
  console.log(`   语句: ${avgStatements.toFixed(2)}%`);
  console.log(`   分支: ${avgBranches.toFixed(2)}%`);
  console.log(`   函数: ${avgFunctions.toFixed(2)}%`);
  console.log(`   行:   ${avgLines.toFixed(2)}%\n`);

  // 评估覆盖率
  if (avgLines >= 80) {
    console.log('✅ 测试覆盖率优秀 (>= 80%)');
  } else if (avgLines >= 60) {
    console.log('⚠️  测试覆盖率良好 (>= 60%)，建议继续提升');
  } else if (avgLines >= 40) {
    console.log('⚠️  测试覆盖率一般 (>= 40%)，需要增加测试');
  } else {
    console.log('❌ 测试覆盖率较低 (< 40%)，急需增加测试');
  }
}

// 保存报告到文件
const reportPath = path.join('docs', 'TEST_COVERAGE_REPORT.md');
let reportContent = '# 测试覆盖率报告\n\n';
reportContent += `**生成时间**: ${new Date().toISOString()}\n\n`;
reportContent += '## 服务覆盖率\n\n';
reportContent += '| 服务 | 语句 | 分支 | 函数 | 行 |\n';
reportContent += '|------|------|------|------|----|\n';

for (const result of results) {
  if (result.error) {
    reportContent += `| ${result.service} | ❌ | ❌ | ❌ | ❌ |\n`;
  } else {
    reportContent += `| ${result.service} | ${result.statements.toFixed(2)}% | ${result.branches.toFixed(2)}% | ${result.functions.toFixed(2)}% | ${result.lines.toFixed(2)}% |\n`;
  }
}

if (validResults.length > 0) {
  const avgStatements = validResults.reduce((sum, r) => sum + r.statements, 0) / validResults.length;
  const avgBranches = validResults.reduce((sum, r) => sum + r.branches, 0) / validResults.length;
  const avgFunctions = validResults.reduce((sum, r) => sum + r.functions, 0) / validResults.length;
  const avgLines = validResults.reduce((sum, r) => sum + r.lines, 0) / validResults.length;

  reportContent += '\n## 平均覆盖率\n\n';
  reportContent += `- **语句**: ${avgStatements.toFixed(2)}%\n`;
  reportContent += `- **分支**: ${avgBranches.toFixed(2)}%\n`;
  reportContent += `- **函数**: ${avgFunctions.toFixed(2)}%\n`;
  reportContent += `- **行**: ${avgLines.toFixed(2)}%\n`;
}

fs.writeFileSync(reportPath, reportContent);
console.log(`\n📄 报告已保存到: ${reportPath}`);
