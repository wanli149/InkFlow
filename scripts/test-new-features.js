/**
 * 新功能快速测试脚本
 * 测试点赞、相关文章推荐、友情链接功能
 */

const fetch = require('cross-fetch');

const GATEWAY_URL = process.env.GATEWAY_URL || 'http://localhost:4000/graphql';

// 颜色输出
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

async function graphqlRequest(query, variables = {}, token = null) {
  const headers = {
    'Content-Type': 'application/json',
  };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(GATEWAY_URL, {
    method: 'POST',
    headers,
    body: JSON.stringify({ query, variables }),
  });

  const result = await response.json();
  
  if (result.errors) {
    throw new Error(JSON.stringify(result.errors, null, 2));
  }
  
  return result.data;
}

// 测试 1: 获取文章列表
async function testGetPosts() {
  log('\n========================================', 'cyan');
  log('测试 1: 获取文章列表', 'cyan');
  log('========================================', 'cyan');
  
  const query = `
    query GetPosts {
      posts(limit: 5) {
        id
        title
        slug
        likeCount
        viewCount
      }
    }
  `;
  
  try {
    const data = await graphqlRequest(query);
    log(`✅ 成功获取 ${data.posts.length} 篇文章`, 'green');
    
    if (data.posts.length > 0) {
      const post = data.posts[0];
      log(`   示例文章: ${post.title}`, 'yellow');
      log(`   点赞数: ${post.likeCount}`, 'yellow');
      log(`   浏览数: ${post.viewCount}`, 'yellow');
      return post.id;
    }
    
    return null;
  } catch (error) {
    log(`❌ 失败: ${error.message}`, 'red');
    return null;
  }
}

// 测试 2: 获取相关文章推荐
async function testRelatedPosts(postId) {
  log('\n========================================', 'cyan');
  log('测试 2: 相关文章推荐', 'cyan');
  log('========================================', 'cyan');
  
  if (!postId) {
    log('⚠️  跳过: 没有可用的文章 ID', 'yellow');
    return;
  }
  
  const query = `
    query GetRelatedPosts($postId: ID!, $limit: Int) {
      relatedPosts(postId: $postId, limit: $limit) {
        id
        title
        slug
      }
    }
  `;
  
  try {
    const data = await graphqlRequest(query, { postId, limit: 5 });
    log(`✅ 成功获取 ${data.relatedPosts.length} 篇相关文章`, 'green');
    
    data.relatedPosts.forEach((post, index) => {
      log(`   ${index + 1}. ${post.title}`, 'yellow');
    });
  } catch (error) {
    log(`❌ 失败: ${error.message}`, 'red');
  }
}

// 测试 3: 获取友情链接
async function testFriendLinks() {
  log('\n========================================', 'cyan');
  log('测试 3: 友情链接', 'cyan');
  log('========================================', 'cyan');
  
  const query = `
    query GetFriendLinks {
      friendLinks(activeOnly: true) {
        id
        name
        url
        isActive
      }
    }
  `;
  
  try {
    const data = await graphqlRequest(query);
    log(`✅ 成功获取 ${data.friendLinks.length} 个友情链接`, 'green');
    
    data.friendLinks.forEach((link, index) => {
      log(`   ${index + 1}. ${link.name} - ${link.url}`, 'yellow');
    });
  } catch (error) {
    log(`❌ 失败: ${error.message}`, 'red');
  }
}

// 测试 4: 检查点赞状态（需要登录）
async function testLikeStatus(postId) {
  log('\n========================================', 'cyan');
  log('测试 4: 检查点赞状态（未登录）', 'cyan');
  log('========================================', 'cyan');
  
  if (!postId) {
    log('⚠️  跳过: 没有可用的文章 ID', 'yellow');
    return;
  }
  
  const query = `
    query HasUserLikedPost($postId: ID!) {
      hasUserLikedPost(postId: $postId)
    }
  `;
  
  try {
    const data = await graphqlRequest(query, { postId });
    log(`✅ 点赞状态: ${data.hasUserLikedPost ? '已点赞' : '未点赞'}`, 'green');
  } catch (error) {
    log(`⚠️  未登录用户无法查询点赞状态（这是正常的）`, 'yellow');
  }
}

// 测试 5: 搜索文章
async function testSearchPosts() {
  log('\n========================================', 'cyan');
  log('测试 5: 搜索文章（PostgreSQL）', 'cyan');
  log('========================================', 'cyan');
  
  const query = `
    query SearchPosts($input: SearchPostsInput!) {
      searchPosts(input: $input) {
        items {
          id
          title
          slug
        }
        total
        hasMore
      }
    }
  `;
  
  try {
    const data = await graphqlRequest(query, {
      input: {
        query: '博客',
        page: 1,
        limit: 5,
      },
    });
    
    log(`✅ 搜索到 ${data.searchPosts.total} 篇文章`, 'green');
    log(`   显示前 ${data.searchPosts.items.length} 篇`, 'yellow');
    
    data.searchPosts.items.forEach((post, index) => {
      log(`   ${index + 1}. ${post.title}`, 'yellow');
    });
  } catch (error) {
    log(`❌ 失败: ${error.message}`, 'red');
  }
}

// 主函数
async function main() {
  log('\n╔════════════════════════════════════════╗', 'cyan');
  log('║   墨流 InkFlow - 新功能测试脚本      ║', 'cyan');
  log('╚════════════════════════════════════════╝', 'cyan');
  
  log(`\nGateway URL: ${GATEWAY_URL}`, 'yellow');
  
  try {
    // 测试 1: 获取文章列表
    const postId = await testGetPosts();
    
    // 测试 2: 相关文章推荐
    await testRelatedPosts(postId);
    
    // 测试 3: 友情链接
    await testFriendLinks();
    
    // 测试 4: 点赞状态
    await testLikeStatus(postId);
    
    // 测试 5: 搜索文章
    await testSearchPosts();
    
    log('\n========================================', 'green');
    log('✅ 所有测试完成！', 'green');
    log('========================================', 'green');
    
    log('\n提示:', 'cyan');
    log('  - 点赞功能需要登录后才能使用', 'yellow');
    log('  - 如果没有数据，请先运行种子数据脚本', 'yellow');
    log('  - 确保所有服务都在运行', 'yellow');
    
  } catch (error) {
    log('\n========================================', 'red');
    log('❌ 测试失败', 'red');
    log('========================================', 'red');
    log(`错误: ${error.message}`, 'red');
    process.exit(1);
  }
}

// 运行测试
main();
