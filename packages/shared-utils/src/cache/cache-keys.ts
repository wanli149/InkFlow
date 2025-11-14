/**
 * Centralized cache key definitions for the InkFlow system
 */

export const CacheKeys = {
  // Theme Settings
  THEME_SETTINGS: (themeId: string) => `theme:settings:${themeId}`,
  THEME_CONFIG: (themeId: string) => `theme:config:${themeId}`,
  
  // Posts
  POST: (postId: string) => `post:${postId}`,
  POST_LIST: (filter: string) => `posts:list:${filter}`,
  POST_BY_CATEGORY: (categoryId: string, page: number) => `posts:category:${categoryId}:page:${page}`,
  POST_BY_TAG: (tagId: string, page: number) => `posts:tag:${tagId}:page:${page}`,
  FEATURED_POSTS: () => `posts:featured`,
  RECENT_POSTS: (limit: number) => `posts:recent:${limit}`,
  
  // Categories & Tags
  CATEGORY: (categoryId: string) => `category:${categoryId}`,
  CATEGORIES_LIST: () => `categories:list`,
  TAG: (tagId: string) => `tag:${tagId}`,
  TAGS_LIST: () => `tags:list`,
  
  // Users
  USER: (userId: string) => `user:${userId}`,
  USER_BY_EMAIL: (email: string) => `user:email:${email}`,
  USER_PERMISSIONS: (userId: string) => `user:permissions:${userId}`,
  
  // Membership
  MEMBERSHIP_TIER: (tierId: string) => `membership:tier:${tierId}`,
  MEMBERSHIP_TIERS: () => `membership:tiers`,
  USER_SUBSCRIPTION: (userId: string) => `user:subscription:${userId}`,
  
  // Ad Slots
  AD_SLOT: (slotId: string) => `ad:slot:${slotId}`,
  AD_SLOTS: () => `ad:slots`,
  
  // Search
  SEARCH_RESULT: (query: string, filters: string) => `search:${query}:${filters}`,
  
  // Media
  MEDIA_FILE: (fileId: string) => `media:${fileId}`,
  
  // Statistics
  POST_VIEW_COUNT: (postId: string) => `stats:post:views:${postId}`,
  AD_IMPRESSION: (slotId: string) => `stats:ad:impressions:${slotId}`,
  AD_CLICK: (slotId: string) => `stats:ad:clicks:${slotId}`,
} as const;

/**
 * Cache TTL (Time To Live) in seconds
 */
export const CacheTTL = {
  // Short-lived cache (5 minutes)
  SHORT: 5 * 60,
  
  // Medium-lived cache (30 minutes)
  MEDIUM: 30 * 60,
  
  // Long-lived cache (1 hour)
  LONG: 60 * 60,
  
  // Very long-lived cache (24 hours)
  VERY_LONG: 24 * 60 * 60,
  
  // Specific TTLs
  THEME_SETTINGS: 60 * 60, // 1 hour
  POST: 30 * 60, // 30 minutes
  POST_LIST: 5 * 60, // 5 minutes
  USER: 15 * 60, // 15 minutes
  SEARCH: 10 * 60, // 10 minutes
  AD_SLOT: 5 * 60, // 5 minutes
} as const;

/**
 * Cache invalidation patterns
 */
export const CachePatterns = {
  ALL_POSTS: () => 'posts:*',
  ALL_THEME: () => 'theme:*',
  ALL_USER: (userId: string) => `user:${userId}:*`,
  ALL_CATEGORIES: () => 'categories:*',
  ALL_TAGS: () => 'tags:*',
  ALL_ADS: () => 'ad:*',
} as const;
