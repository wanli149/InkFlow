import { BaseEntity } from './common';

export enum HeadingStyle {
  CLASSIC = 'CLASSIC',
  MODERN = 'MODERN'
}

export enum ShadowIntensity {
  NONE = 'NONE',
  SUBTLE = 'SUBTLE',
  MEDIUM = 'MEDIUM'
}

export enum HoverEffect {
  NONE = 'NONE',
  LIFT_SHADOW = 'LIFT_SHADOW',
  SCALE = 'SCALE'
}

export interface ThemeColorConfig {
  primaryBackground: string;
  secondaryBackground: string;
  headingText: string;
  accentColor: string;
  borderColor: string;
}

export interface ThemeTypographyConfig {
  fontStack: string;
  customFontCss?: string;
  baseFontSize: number;
  baseLineHeight: number;
  headingStyle: HeadingStyle;
}

export interface ThemeLayoutConfig {
  contentMaxWidth: number;
  sidebarEnabled: boolean;
  borderRadius: number;
  shadowIntensity: ShadowIntensity;
  transitionSpeed: number;
  hoverEffect: HoverEffect;
  smoothScrollEnabled: boolean;
}

export interface ThemeConfigJson {
  // Color configuration
  colors: ThemeColorConfig;
  
  // Typography configuration
  typography: ThemeTypographyConfig;
  
  // Layout and animation configuration
  layout: ThemeLayoutConfig;
  
  // Modular configuration
  postListModules: PostListModule[];
}

export interface HomePageModule {
  type: string;
  settings: Record<string, any>;
  order: number;
}

export interface SidebarWidget {
  type: string;
  settings: Record<string, any>;
  order: number;
}

export interface PostListModule {
  type: string;
  settings: Record<string, any>;
  order: number;
}

export interface ThemeSettings extends BaseEntity {
  themeId: string;
  configJson: ThemeConfigJson;
  homePageModules: HomePageModule[];
  sidebarWidgets: SidebarWidget[];
}

// Specific module types for 璞玉 theme
export interface FeaturedContentGridSettings {
  title?: string;
  maxItems: number;
  showExcerpt: boolean;
  showAuthor: boolean;
  showDate: boolean;
}

export interface SectionModuleSettings {
  title: string;
  subtitle?: string;
  backgroundColor?: string;
  textColor?: string;
}

export interface PostListSettings {
  title?: string;
  categoryId?: string;
  tagIds?: string[];
  maxItems: number;
  showPagination: boolean;
  layout: 'grid' | 'list' | 'card';
}

export interface AdModuleSettings {
  slotId: string;
  position: 'top' | 'middle' | 'bottom' | 'sidebar';
}

export interface CustomHTMLSettings {
  htmlContent: string;
  allowScripts: boolean;
}