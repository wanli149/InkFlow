import { gql } from '@apollo/client/core';

/**
 * SSR 友好的站点设置和主题配置获取
 * 在服务端和客户端都能正常工作，一次性获取所有配置
 */
export async function useSiteSettingsSSR() {
  const config = useRuntimeConfig();
  const themeId = config.public.themeId as string;

  const { data, error } = await useAsyncData(
    'appConfig',
    async () => {
      try {
        const graphqlEndpoint = config.public.graphqlEndpoint;
        
        // 构建联合查询，同时获取站点设置和主题配置
        const query = `
          query GetAppConfig($themeId: String!) {
            siteSettings {
              id
              key
              settings
            }
            themeSettings(themeId: $themeId) {
              id
              themeId
              configJson {
                colors {
                  primaryBackground
                  secondaryBackground
                  headingText
                  accentColor
                  borderColor
                }
                typography {
                  fontStack
                  customFontCss
                  baseFontSize
                  baseLineHeight
                  headingStyle
                }
                layout {
                  contentMaxWidth
                  sidebarEnabled
                  borderRadius
                  shadowIntensity
                  transitionSpeed
                  hoverEffect
                  smoothScrollEnabled
                }
                postListModules {
                  type
                  settings
                  order
                }
              }
              homePageModules {
                type
                settings
                order
              }
              sidebarWidgets {
                type
                settings
                order
              }
            }
          }
        `;

        const response = await $fetch(graphqlEndpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            query,
            variables: { themeId },
          }),
        });

        const result = response as any;
        
        const appConfigData = {
          siteSettings: result.data?.siteSettings?.settings || null,
          themeSettings: result.data?.themeSettings || null,
        };
        
        console.log('[SSR App Config] ✅ Loaded:', {
          hasSiteSettings: !!appConfigData.siteSettings,
          hasThemeSettings: !!appConfigData.themeSettings,
          siteName: appConfigData.siteSettings?.siteName,
          socialMediaCount: appConfigData.siteSettings?.socialMedia ? 
            Object.keys(appConfigData.siteSettings.socialMedia).length : 0,
        });
        
        return appConfigData;
      } catch (err) {
        console.error('[SSR App Config] ❌ Failed to fetch:', err);
        return {
          siteSettings: null,
          themeSettings: null,
        };
      }
    },
    {
      server: true,
      lazy: false,
    }
  );

  return {
    appConfig: data,
    error,
  };
}
