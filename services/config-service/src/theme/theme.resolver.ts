import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { ThemeService } from './theme.service';
import { ThemeSettings } from './entities/theme-settings.entity';
import { SaveThemeSettingsInput } from './dto/save-theme-settings.input';
import { UpdateHomePageModulesInput } from './dto/update-home-page-modules.input';
import { UpdateSidebarWidgetsInput } from './dto/update-sidebar-widgets.input';

@Resolver(() => ThemeSettings)
export class ThemeResolver {
  constructor(private readonly themeService: ThemeService) {}

  @Query(() => ThemeSettings, { 
    nullable: true,
    description: '获取主题配置' 
  })
  async themeSettings(
    @Args('themeId', { type: () => String }) themeId: string,
  ): Promise<ThemeSettings | null> {
    return this.themeService.getThemeSettings(themeId);
  }

  @Mutation(() => ThemeSettings, {
    description: '保存主题配置'
  })
  async saveThemeSettings(
    @Args('input') input: SaveThemeSettingsInput,
  ): Promise<ThemeSettings> {
    return this.themeService.saveThemeSettings(input);
  }

  @Mutation(() => ThemeSettings, {
    description: '更新首页模块配置'
  })
  async updateHomePageModules(
    @Args('input') input: UpdateHomePageModulesInput,
  ): Promise<ThemeSettings> {
    return this.themeService.updateHomePageModules(
      input.themeId,
      input.modules,
    );
  }

  @Mutation(() => ThemeSettings, {
    description: '更新侧边栏 Widgets 配置'
  })
  async updateSidebarWidgets(
    @Args('input') input: UpdateSidebarWidgetsInput,
  ): Promise<ThemeSettings> {
    return this.themeService.updateSidebarWidgets(
      input.themeId,
      input.widgets,
    );
  }
}
