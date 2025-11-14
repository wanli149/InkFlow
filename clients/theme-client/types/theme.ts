/**
 * 璞玉主题配置类型定义
 * 从 shared-types 导入基础类型，只保留默认配置
 */

import {
  HeadingStyle,
  ShadowIntensity,
  HoverEffect,
  type ThemeColorConfig,
  type ThemeTypographyConfig,
  type ThemeLayoutConfig,
  type ThemeConfigJson,
  type ThemeSettings,
  type HomePageModule,
  type SidebarWidget,
  type PostListModule,
} from '@inkflow/shared-types';

// 重新导出供本地使用
export {
  HeadingStyle,
  ShadowIntensity,
  HoverEffect,
};

export type {
  ThemeColorConfig,
  ThemeTypographyConfig,
  ThemeLayoutConfig,
  ThemeConfigJson,
  ThemeSettings,
  HomePageModule,
  SidebarWidget,
  PostListModule,
};

// 模块类型定义
export enum ModuleType {
  HERO_BANNER = 'HeroBanner',
  CTA = 'CTA',
  CAROUSEL = 'Carousel',
  FEATURED_CONTENT_GRID = 'FeaturedContentGrid',
  SECTION_MODULE = 'SectionModule',
  POST_LIST = 'PostList',
  AD_MODULE = 'AdModule',
  CUSTOM_HTML_MODULE = 'CustomHTMLModule',
}

export enum WidgetType {
  TOP_POSTS = 'TopPosts',
  MEMBERSHIP_BLOCK = 'MembershipBlock',
  EMAIL_SUBSCRIPTION = 'EmailSubscription',
  SOCIAL_SHARE = 'SocialShare',
  AD_SLOT = 'AdSlot',
  RECENT_POSTS = 'RecentPosts',
  CATEGORIES_LIST = 'CategoriesList',
  RELATED_POSTS = 'RelatedPosts',
  FRIEND_LINKS = 'FriendLinks',
  SERIES_LIST = 'SeriesList',
}

// 默认主题配置
export const DEFAULT_THEME_CONFIG: ThemeConfigJson = {
  colors: {
    primaryBackground: '#F8F7F2',
    secondaryBackground: '#FFFFFF',
    headingText: '#1F1F1F',
    accentColor: '#3A5F5B',
    borderColor: '#EAEAEA',
  },
  typography: {
    fontStack: 'system-serif',
    baseFontSize: 17,
    baseLineHeight: 1.8,
    headingStyle: HeadingStyle.CLASSIC,
  },
  layout: {
    contentMaxWidth: 720,
    sidebarEnabled: true,
    borderRadius: 6,
    shadowIntensity: ShadowIntensity.SUBTLE,
    transitionSpeed: 300,
    hoverEffect: HoverEffect.LIFT_SHADOW,
    smoothScrollEnabled: true,
  },
  postListModules: [
    {
      type: 'PostList',
      settings: {
        title: '最新文章',
        maxItems: 10,
        showPagination: true,
        layout: 'list',
      },
      order: 1,
    },
  ],
};

// 默认首页模块配置
export const DEFAULT_HOME_MODULES: HomePageModule[] = [
  {
    type: ModuleType.FEATURED_CONTENT_GRID,
    settings: {
      title: '精选内容',
      limit: 6,
      showExcerpt: true,
    },
    order: 1,
  },
  {
    type: ModuleType.POST_LIST,
    settings: {
      title: '最新文章',
      limit: 10,
      showPagination: true,
    },
    order: 2,
  },
];

// 默认侧边栏 Widget 配置
export const DEFAULT_SIDEBAR_WIDGETS: SidebarWidget[] = [
  {
    type: WidgetType.MEMBERSHIP_BLOCK,
    settings: {
      title: '成为会员',
      description: '解锁所有付费内容',
    },
    order: 1,
  },
  {
    type: WidgetType.TOP_POSTS,
    settings: {
      title: '热门文章',
      limit: 5,
    },
    order: 2,
  },
  {
    type: WidgetType.CATEGORIES_LIST,
    settings: {
      title: '分类',
    },
    order: 3,
  },
];
