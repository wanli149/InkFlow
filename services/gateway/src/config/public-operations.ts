/**
 * 公共 GraphQL 操作配置
 * 这些操作不需要认证即可访问
 */

export const publicQueries = [
  // 用户相关
  'user', // 查看用户公开信息
  
  // 内容相关
  'posts', // 查看文章列表
  'post', // 查看单篇文章
  'categories', // 查看分类列表
  'category', // 查看单个分类
  'tags', // 查看标签列表
  'tag', // 查看单个标签
  
  // 主题配置
  'themeSettings', // 获取主题配置
  
  // 广告
  'adSlot', // 获取广告位
  
  // 会员等级（查看）
  'membershipTiers', // 查看会员等级列表
];

export const publicMutations = [
  // 用户认证
  'register', // 用户注册
  'login', // 用户登录
  'refreshToken', // 刷新令牌
];

/**
 * 检查操作是否为公共操作
 */
export function isPublicOperation(operationName: string | undefined): boolean {
  if (!operationName) {
    return false;
  }
  
  return (
    publicQueries.includes(operationName) ||
    publicMutations.includes(operationName)
  );
}

/**
 * 需要认证的操作模式
 * 使用正则表达式匹配
 */
export const protectedOperationPatterns = [
  /^create/, // 所有 create 开头的操作
  /^update/, // 所有 update 开头的操作
  /^delete/, // 所有 delete 开头的操作
  /^publish/, // 所有 publish 开头的操作
  /^save/, // 所有 save 开头的操作
];

/**
 * 检查操作是否需要认证
 */
export function requiresAuthentication(operationName: string | undefined | null): boolean {
  if (!operationName) {
    return false;
  }
  
  // 如果是公共操作，不需要认证
  if (isPublicOperation(operationName)) {
    return false;
  }
  
  // 检查是否匹配需要认证的模式
  return protectedOperationPatterns.some(pattern => pattern.test(operationName));
}