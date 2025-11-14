import { ObjectType, Field, ID, registerEnumType } from '@nestjs/graphql';
import { GraphQLJSON } from 'graphql-type-json';
import {
  HeadingStyle,
  ShadowIntensity,
  HoverEffect,
} from '@inkflow/shared-types';

// 注册枚举类型
registerEnumType(HeadingStyle, {
  name: 'HeadingStyle',
  description: '标题样式',
});

registerEnumType(ShadowIntensity, {
  name: 'ShadowIntensity',
  description: '阴影强度',
});

registerEnumType(HoverEffect, {
  name: 'HoverEffect',
  description: '悬停效果',
});

@ObjectType()
export class ThemeColorConfig {
  @Field(() => String, { description: '主背景色' })
  primaryBackground!: string;

  @Field(() => String, { description: '次背景色' })
  secondaryBackground!: string;

  @Field(() => String, { description: '标题文字颜色' })
  headingText!: string;

  @Field(() => String, { description: '强调色' })
  accentColor!: string;

  @Field(() => String, { description: '边框颜色' })
  borderColor!: string;
}

@ObjectType()
export class ThemeTypographyConfig {
  @Field(() => String, { description: '字体栈' })
  fontStack!: string;

  @Field(() => String, { nullable: true, description: '自定义字体 CSS' })
  customFontCss?: string;

  @Field(() => Number, { description: '基础字体大小' })
  baseFontSize!: number;

  @Field(() => Number, { description: '基础行高' })
  baseLineHeight!: number;

  @Field(() => HeadingStyle, { description: '标题样式' })
  headingStyle!: HeadingStyle;
}

@ObjectType()
export class ThemeLayoutConfig {
  @Field(() => Number, { description: '内容最大宽度' })
  contentMaxWidth!: number;

  @Field(() => Boolean, { description: '是否启用侧边栏' })
  sidebarEnabled!: boolean;

  @Field(() => Number, { description: '边框圆角' })
  borderRadius!: number;

  @Field(() => ShadowIntensity, { description: '阴影强度' })
  shadowIntensity!: ShadowIntensity;

  @Field(() => Number, { description: '过渡速度（毫秒）' })
  transitionSpeed!: number;

  @Field(() => HoverEffect, { description: '悬停效果' })
  hoverEffect!: HoverEffect;

  @Field(() => Boolean, { description: '是否启用平滑滚动' })
  smoothScrollEnabled!: boolean;
}

@ObjectType()
export class HomePageModule {
  @Field(() => String, { description: '模块类型' })
  type!: string;

  @Field(() => GraphQLJSON, { description: '模块设置' })
  settings!: Record<string, any>;

  @Field(() => Number, { description: '排序顺序' })
  order!: number;
}

@ObjectType()
export class SidebarWidget {
  @Field(() => String, { description: 'Widget 类型' })
  type!: string;

  @Field(() => GraphQLJSON, { description: 'Widget 设置' })
  settings!: Record<string, any>;

  @Field(() => Number, { description: '排序顺序' })
  order!: number;
}

@ObjectType()
export class PostListModule {
  @Field(() => String, { description: '模块类型' })
  type!: string;

  @Field(() => GraphQLJSON, { description: '模块设置' })
  settings!: Record<string, any>;

  @Field(() => Number, { description: '排序顺序' })
  order!: number;
}

@ObjectType()
export class ThemeConfigJson {
  @Field(() => ThemeColorConfig, { description: '颜色配置' })
  colors!: ThemeColorConfig;

  @Field(() => ThemeTypographyConfig, { description: '排版配置' })
  typography!: ThemeTypographyConfig;

  @Field(() => ThemeLayoutConfig, { description: '布局配置' })
  layout!: ThemeLayoutConfig;

  @Field(() => [PostListModule], { description: '文章列表模块配置' })
  postListModules!: PostListModule[];
}

@ObjectType()
export class ThemeSettings {
  @Field(() => ID)
  id!: string;

  @Field(() => String, { description: '主题 ID' })
  themeId!: string;

  @Field(() => ThemeConfigJson, { description: '主题配置 JSON' })
  configJson!: ThemeConfigJson;

  @Field(() => [HomePageModule], { description: '首页模块配置' })
  homePageModules!: HomePageModule[];

  @Field(() => [SidebarWidget], { description: '侧边栏 Widget 配置' })
  sidebarWidgets!: SidebarWidget[];

  @Field(() => Date, { description: '更新时间' })
  updatedAt!: Date;

  @Field(() => Date, { description: '创建时间' })
  createdAt!: Date;
}
