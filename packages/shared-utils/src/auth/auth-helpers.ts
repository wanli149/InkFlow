/**
 * 认证辅助函数
 */

/**
 * 检查用户角色
 */
export function hasRole(userRole: string | undefined, requiredRoles: string | string[]): boolean {
  if (!userRole) {
    return false;
  }

  const roles = Array.isArray(requiredRoles) ? requiredRoles : [requiredRoles];
  return roles.includes(userRole);
}

/**
 * 检查是否为管理员
 */
export function isAdmin(userRole: string | undefined): boolean {
  return hasRole(userRole, ['ADMIN', 'SUPER_ADMIN']);
}

/**
 * 检查是否为超级管理员
 */
export function isSuperAdmin(userRole: string | undefined): boolean {
  return userRole === 'SUPER_ADMIN';
}

/**
 * 检查内容访问权限
 */
export function canAccessContent(
  accessLevel: string,
  isAuthenticated: boolean,
  isSubscribed: boolean,
  currentTierLevel?: number,
): boolean {
  // 公开内容
  if (accessLevel === 'PUBLIC') {
    return true;
  }

  // 需要登录
  if (!isAuthenticated) {
    return false;
  }

  // 付费内容
  if (accessLevel === 'PAID' && isSubscribed) {
    return true;
  }

  // 会员等级检查
  const tierMatch = accessLevel.match(/^TIER_(\d+)$/);
  if (tierMatch) {
    const requiredLevel = parseInt(tierMatch[1]!);
    const userLevel = currentTierLevel || 0;
    return userLevel >= requiredLevel;
  }

  return false;
}

/**
 * 验证 token 格式
 */
export function isValidToken(token: string | null): boolean {
  if (!token) {
    return false;
  }

  // JWT token 格式检查
  const parts = token.split('.');
  return parts.length === 3;
}

/**
 * 解析 JWT token（不验证签名）
 */
export function parseJwtToken(token: string): any {
  try {
    const base64Url = token.split('.')[1];
    if (!base64Url) {
      return null;
    }

    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join(''),
    );

    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
}

/**
 * 检查 token 是否过期
 */
export function isTokenExpired(token: string): boolean {
  const payload = parseJwtToken(token);
  if (!payload || !payload.exp) {
    return true;
  }

  const now = Math.floor(Date.now() / 1000);
  return payload.exp < now;
}
