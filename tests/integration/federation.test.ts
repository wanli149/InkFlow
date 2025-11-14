import { describe, it, expect, beforeAll } from 'vitest';
import { ApolloClient, InMemoryCache, gql, HttpLink } from '@apollo/client/core';
import fetch from 'cross-fetch';

describe('GraphQL Federation 集成测试', () => {
  let client: ApolloClient<any>;

  beforeAll(() => {
    client = new ApolloClient({
      link: new HttpLink({
        uri: process.env.GATEWAY_URL || 'http://localhost:4000/graphql',
        fetch,
      }),
      cache: new InMemoryCache(),
    });
  });

  describe('跨服务查询', () => {
    it('应该能够查询用户信息', async () => {
      const query = gql`
        query GetUser($userId: ID!) {
          user(id: $userId) {
            id
            username
            email
            role
          }
        }
      `;

      const result = await client.query({
        query,
        variables: { userId: 'test-user-id' },
      });

      expect(result.data).toBeDefined();
      expect(result.data.user).toBeDefined();
      expect(result.data.user.username).toBe('testuser');
    });

    it('应该能够查询文章信息', async () => {
      const query = gql`
        query GetPost($postId: ID!) {
          post(id: $postId) {
            id
            title
            content
            accessLevel
            status
          }
        }
      `;

      const result = await client.query({
        query,
        variables: { postId: 'public-post-id' },
      });

      expect(result.data).toBeDefined();
      expect(result.data.post).toBeDefined();
      expect(result.data.post.title).toBe('公开测试文章');
    });
  });

  describe('权限传递测试', () => {
    it('应该在未认证时拒绝受保护的操作', async () => {
      const mutation = gql`
        mutation CreatePost($input: CreatePostInput!) {
          createPost(input: $input) {
            id
            title
          }
        }
      `;

      try {
        await client.mutate({
          mutation,
          variables: {
            input: {
              title: 'Test Post',
              slug: 'test-post',
              content: 'Test content',
              accessLevel: 'PUBLIC',
            },
          },
        });
        expect.fail('应该抛出认证错误');
      } catch (error: any) {
        expect(error.message).toContain('需要登录');
      }
    });

    it('应该在有效 token 时允许受保护的操作', async () => {
      // 检查TEST_TOKEN是否存在
      if (!process.env.TEST_TOKEN) {
        console.warn('TEST_TOKEN未设置，跳过认证测试');
        return;
      }

      const authenticatedClient = new ApolloClient({
        link: new HttpLink({
          uri: process.env.GATEWAY_URL || 'http://localhost:4000/graphql',
          fetch,
          headers: {
            authorization: `Bearer ${process.env.TEST_TOKEN}`,
          },
        }),
        cache: new InMemoryCache(),
      });

      const mutation = gql`
        mutation CreatePost($input: CreatePostInput!) {
          createPost(input: $input) {
            id
            title
          }
        }
      `;
     
      const result = await authenticatedClient.mutate({
        mutation,
        variables: {
          input: {
            title: 'Test Post',
            slug: 'test-post-auth',
            content: 'Test content',
            accessLevel: 'PUBLIC',
          },
        },
      });

      expect(result.data).toBeDefined();
      expect(result.data.createPost).toBeDefined();
      expect(result.data.createPost.title).toBe('Test Post');
    });
  });

  describe('付费内容权限校验', () => {
    it('应该允许访问公开文章', async () => {
      const query = gql`
        query GetPublicPost($postId: ID!) {
          post(id: $postId) {
            id
            title
            content
            accessLevel
          }
        }
      `;

      const result = await client.query({
        query,
        variables: { postId: 'public-post-id' },
      });

      expect(result.data).toBeDefined();
      expect(result.data.post).toBeDefined();
      expect(result.data.post.accessLevel).toBe('PUBLIC');
    });

    it('应该在无权限时过滤付费文章内容', async () => {
      const query = gql`
        query GetPaidPost($postId: ID!) {
          post(id: $postId) {
            id
            title
            content
            accessLevel
          }
        }
      `;

      const result = await client.query({
        query,
        variables: { postId: 'paid-post-id' },
      });

      expect(result.data).toBeDefined();
      expect(result.data.post).toBeDefined();
      // 付费内容应该被过滤，只显示提示信息
      expect(result.data.post.content).toContain('需要');
    });

    it('应该在有订阅时允许访问付费文章', async () => {
      const subscribedClient = new ApolloClient({
        link: new HttpLink({
          uri: process.env.GATEWAY_URL || 'http://localhost:4000/graphql',
          fetch,
          headers: {
            authorization: `Bearer ${process.env.SUBSCRIBED_USER_TOKEN}`,
          },
        }),
        cache: new InMemoryCache(),
      });

      const query = gql`
        query GetPaidPost($postId: ID!) {
          post(id: $postId) {
            id
            title
            content
            accessLevel
          }
        }
      `;

      const result = await subscribedClient.query({
        query,
        variables: { postId: 'paid-post-id' },
      });

      expect(result.data).toBeDefined();
      expect(result.data.post).toBeDefined();
      expect(result.data.post.content).toBeDefined();
    });
  });

  describe('主题配置集成测试', () => {
    it('应该能够查询主题配置', async () => {
      const query = gql`
        query GetThemeSettings($themeId: String!) {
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

      const result = await client.query({
        query,
        variables: { themeId: 'puyu' },
      });

      expect(result.data).toBeDefined();
      expect(result.data.themeSettings).toBeDefined();
      expect(result.data.themeSettings.configJson).toBeDefined();
    });

    it('应该在管理员权限下保存主题配置', async () => {
      const adminClient = new ApolloClient({
        link: new HttpLink({
          uri: process.env.GATEWAY_URL || 'http://localhost:4000/graphql',
          fetch,
          headers: {
            authorization: `Bearer ${process.env.ADMIN_TOKEN}`,
          },
        }),
        cache: new InMemoryCache(),
      });

      const mutation = gql`
        mutation SaveThemeSettings($input: SaveThemeSettingsInput!) {
          saveThemeSettings(input: $input) {
            id
            themeId
            configJson {
              colors {
                primaryBackground
                accentColor
              }
            }
          }
        }
      `;

      // 提供完整的嵌套配置对象（符合项目设计）
      const result = await adminClient.mutate({
        mutation,
        variables: {
          input: {
            themeId: 'puyu',
            configJson: {
              colors: {
                primaryBackground: '#F0F0F0',
                secondaryBackground: '#FFFFFF',
                headingText: '#1A1A1A',
                accentColor: '#4A6F6B',
                borderColor: '#E5E5E5',
              },
              typography: {
                fontStack: 'system-serif',
                baseFontSize: 16,
                baseLineHeight: 1.6,
                headingStyle: 'CLASSIC',
              },
              layout: {
                contentMaxWidth: 1200,
                sidebarEnabled: true,
                borderRadius: 8,
                shadowIntensity: 'MEDIUM',
                transitionSpeed: 200,
                hoverEffect: 'LIFT_SHADOW',
                smoothScrollEnabled: true,
              },
              postListModules: [],
              homePageModules: [],
              sidebarWidgets: [],
            },
          },
        },
      });

      expect(result.data).toBeDefined();
      expect(result.data.saveThemeSettings).toBeDefined();
      expect(result.data.saveThemeSettings.configJson.colors.primaryBackground).toBe('#F0F0F0');
    });
  });
});
