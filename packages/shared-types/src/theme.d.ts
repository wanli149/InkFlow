import { BaseEntity } from './common';
export declare enum HeadingStyle {
    CLASSIC = "CLASSIC",
    MODERN = "MODERN"
}
export declare enum ShadowIntensity {
    NONE = "NONE",
    SUBTLE = "SUBTLE",
    MEDIUM = "MEDIUM"
}
export declare enum HoverEffect {
    NONE = "NONE",
    LIFT_SHADOW = "LIFT_SHADOW",
    SCALE = "SCALE"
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
    colors: ThemeColorConfig;
    typography: ThemeTypographyConfig;
    layout: ThemeLayoutConfig;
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
//# sourceMappingURL=theme.d.ts.map