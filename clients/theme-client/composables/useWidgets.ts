/**
 * Widget 管理系统
 * 用于注册、配置和管理所有Widget
 */

export interface WidgetConfig {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: 'content' | 'social' | 'marketing' | 'utility' | 'interaction';
  component: string; // 组件名称
  defaultSettings: Record<string, any>;
  settingsSchema?: any; // JSON Schema for settings
}

export const widgetRegistry: WidgetConfig[] = [
  // 内容展示类
  {
    id: 'recent-posts',
    name: '最新文章',
    description: '显示最新发布的文章列表',
    icon: '📝',
    category: 'content',
    component: 'WidgetRecentPosts',
    defaultSettings: {
      title: '最新文章',
      limit: 5,
      showThumbnail: true,
      showExcerpt: false,
      showAuthor: false,
      showStats: false,
    },
  },
  {
    id: 'top-posts',
    name: '热门文章',
    description: '显示浏览量最高的文章',
    icon: '🔥',
    category: 'content',
    component: 'WidgetTopPosts',
    defaultSettings: {
      title: '热门文章',
      limit: 5,
    },
  },
  {
    id: 'related-posts',
    name: '相关文章',
    description: '显示与当前文章相关的内容',
    icon: '🔗',
    category: 'content',
    component: 'WidgetRelatedPosts',
    defaultSettings: {
      title: '相关文章',
      limit: 5,
    },
  },
  {
    id: 'random-posts',
    name: '随机推荐',
    description: '随机显示文章',
    icon: '🎲',
    category: 'content',
    component: 'WidgetRandomPosts',
    defaultSettings: {
      title: '随机推荐',
      limit: 5,
      showThumbnail: true,
    },
  },
  {
    id: 'categories-list',
    name: '分类列表',
    description: '显示文章分类',
    icon: '📁',
    category: 'content',
    component: 'WidgetCategoriesList',
    defaultSettings: {
      title: '分类',
      showIcon: true,
      showCount: true,
      showEmpty: false,
      sortBy: 'order',
    },
  },
  {
    id: 'tag-cloud',
    name: '标签云',
    description: '显示标签云',
    icon: '🏷️',
    category: 'content',
    component: 'WidgetTagCloud',
    defaultSettings: {
      title: '标签云',
      maxTags: 30,
      minTags: 1,
      sortBy: 'hot',
      colorScheme: 'default',
    },
  },
  {
    id: 'archive',
    name: '文章归档',
    description: '按时间归档文章',
    icon: '📅',
    category: 'content',
    component: 'WidgetArchive',
    defaultSettings: {
      title: '文章归档',
      allowViewSwitch: true,
      defaultView: 'list',
    },
  },
  {
    id: 'series-list',
    name: '系列列表',
    description: '显示文章系列',
    icon: '📚',
    category: 'content',
    component: 'WidgetSeriesList',
    defaultSettings: {
      title: '系列文章',
    },
  },

  // 社交互动类
  {
    id: 'author-card',
    name: '作者卡片',
    description: '显示作者信息',
    icon: '👤',
    category: 'social',
    component: 'WidgetAuthorCard',
    defaultSettings: {
      title: '关于作者',
      showFollowers: true,
      showSocial: true,
      showFollowButton: true,
    },
  },
  {
    id: 'comment-list',
    name: '最新评论',
    description: '显示最新评论',
    icon: '💬',
    category: 'social',
    component: 'WidgetCommentList',
    defaultSettings: {
      title: '最新评论',
      limit: 5,
      status: 'APPROVED',
      maxLength: 80,
    },
  },
  {
    id: 'social-share',
    name: '社交分享',
    description: '社交媒体分享按钮',
    icon: '📤',
    category: 'social',
    component: 'WidgetSocialShare',
    defaultSettings: {
      title: '分享文章',
    },
  },
  {
    id: 'social-follow',
    name: '社交关注',
    description: '社交媒体关注链接',
    icon: '👥',
    category: 'social',
    component: 'WidgetSocialFollow',
    defaultSettings: {
      title: '关注我们',
      showFollowerCount: true,
    },
  },
  {
    id: 'social-feed',
    name: '社交动态',
    description: '显示社交媒体动态',
    icon: '📱',
    category: 'social',
    component: 'WidgetSocialFeed',
    defaultSettings: {
      title: '社交动态',
      platforms: ['twitter', 'weibo'],
      limit: 5,
      autoRefresh: false,
    },
  },

  // 营销推广类
  {
    id: 'email-subscription',
    name: '邮件订阅',
    description: '邮件订阅表单',
    icon: '📧',
    category: 'marketing',
    component: 'WidgetEmailSubscription',
    defaultSettings: {
      title: '订阅更新',
    },
  },
  {
    id: 'membership-block',
    name: '会员推广',
    description: '会员功能推广',
    icon: '👑',
    category: 'marketing',
    component: 'WidgetMembershipBlock',
    defaultSettings: {
      title: '成为会员',
    },
  },
  {
    id: 'ad-slot',
    name: '广告位',
    description: '显示广告',
    icon: '📢',
    category: 'marketing',
    component: 'WidgetAdSlot',
    defaultSettings: {
      title: '',
    },
  },
  {
    id: 'countdown',
    name: '倒计时',
    description: '活动倒计时',
    icon: '⏰',
    category: 'marketing',
    component: 'WidgetCountdown',
    defaultSettings: {
      title: '活动倒计时',
      style: 'default',
      hideOnExpired: false,
    },
  },
  {
    id: 'friend-links',
    name: '友情链接',
    description: '显示友情链接',
    icon: '🔗',
    category: 'marketing',
    component: 'WidgetFriendLinks',
    defaultSettings: {
      title: '友情链接',
    },
  },

  // 实用工具类
  {
    id: 'quick-nav',
    name: '快速导航',
    description: '常用页面导航',
    icon: '🧭',
    category: 'utility',
    component: 'WidgetQuickNav',
    defaultSettings: {
      title: '快速导航',
      showIcons: true,
    },
  },
  {
    id: 'quote',
    name: '每日一句',
    description: '显示名言警句',
    icon: '💭',
    category: 'utility',
    component: 'WidgetQuote',
    defaultSettings: {
      title: '每日一句',
      updateInterval: 'daily',
      allowRefresh: true,
      allowShare: true,
    },
  },
];

export const useWidgets = () => {
  const getWidgetById = (id: string): WidgetConfig | undefined => {
    return widgetRegistry.find(widget => widget.id === id);
  };

  const getWidgetsByCategory = (category: WidgetConfig['category']): WidgetConfig[] => {
    return widgetRegistry.filter(widget => widget.category === category);
  };

  const getAllWidgets = (): WidgetConfig[] => {
    return widgetRegistry;
  };

  const getWidgetComponent = (componentName: string) => {
    // 动态导入组件
    return defineAsyncComponent(() => import(`~/components/widgets/${componentName}.vue`));
  };

  return {
    widgetRegistry,
    getWidgetById,
    getWidgetsByCategory,
    getAllWidgets,
    getWidgetComponent,
  };
};
