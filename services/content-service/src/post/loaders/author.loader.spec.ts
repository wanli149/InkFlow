import { Test, TestingModule } from '@nestjs/testing';
import { AuthorLoader } from './author.loader';
import axios from 'axios';

// Mock axios
jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('AuthorLoader', () => {
  let loader: AuthorLoader;

  beforeEach(async () => {
    // 清除所有 mock
    jest.clearAllMocks();
    
    // 创建新的 loader 实例
    loader = new AuthorLoader();
  });

  describe('load', () => {
    it('should load a single author', async () => {
      const mockUser = {
        id: 'user-1',
        username: 'testuser',
        email: 'test@example.com',
        role: 'USER',
      };

      mockedAxios.post.mockResolvedValueOnce({
        data: {
          data: {
            usersByIds: [mockUser],
          },
        },
      });

      const result = await loader.load('user-1');

      expect(result).toEqual(mockUser);
      expect(mockedAxios.post).toHaveBeenCalledTimes(1);
    });

    it('should return null for non-existent author', async () => {
      mockedAxios.post.mockResolvedValueOnce({
        data: {
          data: {
            usersByIds: [],
          },
        },
      });

      const result = await loader.load('non-existent');

      expect(result).toBeNull();
    });
  });

  describe('batch loading', () => {
    it('should batch multiple load requests', async () => {
      const mockUsers = [
        { id: 'user-1', username: 'user1', email: 'user1@example.com', role: 'USER' },
        { id: 'user-2', username: 'user2', email: 'user2@example.com', role: 'USER' },
        { id: 'user-3', username: 'user3', email: 'user3@example.com', role: 'USER' },
      ];

      mockedAxios.post.mockResolvedValueOnce({
        data: {
          data: {
            usersByIds: mockUsers,
          },
        },
      });

      // 并发请求多个作者
      const results = await Promise.all([
        loader.load('user-1'),
        loader.load('user-2'),
        loader.load('user-3'),
      ]);

      // 验证只调用了一次 API
      expect(mockedAxios.post).toHaveBeenCalledTimes(1);
      
      // 验证返回的结果正确
      expect(results).toEqual(mockUsers);
      
      // 验证调用参数包含所有 ID
      const callArgs = mockedAxios.post.mock.calls[0];
      expect(callArgs[1].variables.ids).toEqual(['user-1', 'user-2', 'user-3']);
    });

    it('should maintain order of results', async () => {
      const mockUsers = [
        { id: 'user-3', username: 'user3', email: 'user3@example.com', role: 'USER' },
        { id: 'user-1', username: 'user1', email: 'user1@example.com', role: 'USER' },
        { id: 'user-2', username: 'user2', email: 'user2@example.com', role: 'USER' },
      ];

      // API 返回的顺序可能与请求不同
      mockedAxios.post.mockResolvedValueOnce({
        data: {
          data: {
            usersByIds: mockUsers,
          },
        },
      });

      // 按特定顺序请求
      const results = await Promise.all([
        loader.load('user-1'),
        loader.load('user-2'),
        loader.load('user-3'),
      ]);

      // 验证返回顺序与请求顺序一致
      expect(results[0].id).toBe('user-1');
      expect(results[1].id).toBe('user-2');
      expect(results[2].id).toBe('user-3');
    });

    it('should handle missing users in batch', async () => {
      const mockUsers = [
        { id: 'user-1', username: 'user1', email: 'user1@example.com', role: 'USER' },
        // user-2 不存在
        { id: 'user-3', username: 'user3', email: 'user3@example.com', role: 'USER' },
      ];

      mockedAxios.post.mockResolvedValueOnce({
        data: {
          data: {
            usersByIds: mockUsers,
          },
        },
      });

      const results = await Promise.all([
        loader.load('user-1'),
        loader.load('user-2'),
        loader.load('user-3'),
      ]);

      expect(results[0]).toEqual(mockUsers[0]);
      expect(results[1]).toBeNull(); // 不存在的用户返回 null
      expect(results[2]).toEqual(mockUsers[1]);
    });
  });

  describe('caching', () => {
    it('should cache results within the same request', async () => {
      const mockUser = {
        id: 'user-1',
        username: 'testuser',
        email: 'test@example.com',
        role: 'USER',
      };

      mockedAxios.post.mockResolvedValueOnce({
        data: {
          data: {
            usersByIds: [mockUser],
          },
        },
      });

      // 第一次加载
      const result1 = await loader.load('user-1');
      
      // 第二次加载（应该使用缓存）
      const result2 = await loader.load('user-1');

      // 验证只调用了一次 API
      expect(mockedAxios.post).toHaveBeenCalledTimes(1);
      
      // 验证两次结果相同
      expect(result1).toEqual(result2);
    });

    it('should clear cache when requested', async () => {
      const mockUser = {
        id: 'user-1',
        username: 'testuser',
        email: 'test@example.com',
        role: 'USER',
      };

      mockedAxios.post.mockResolvedValue({
        data: {
          data: {
            usersByIds: [mockUser],
          },
        },
      });

      // 第一次加载
      await loader.load('user-1');
      
      // 清除缓存
      loader.clear('user-1');
      
      // 第二次加载（应该重新请求）
      await loader.load('user-1');

      // 验证调用了两次 API
      expect(mockedAxios.post).toHaveBeenCalledTimes(2);
    });
  });

  describe('error handling', () => {
    it('should handle API errors gracefully', async () => {
      mockedAxios.post.mockRejectedValueOnce(new Error('Network error'));

      const result = await loader.load('user-1');

      // 错误时应该返回 null 而不是抛出异常
      expect(result).toBeNull();
    });

    it('should handle GraphQL errors', async () => {
      mockedAxios.post.mockResolvedValueOnce({
        data: {
          errors: [{ message: 'GraphQL error' }],
        },
      });

      const result = await loader.load('user-1');

      expect(result).toBeNull();
    });

    it('should handle batch errors gracefully', async () => {
      mockedAxios.post.mockRejectedValueOnce(new Error('Network error'));

      const results = await Promise.all([
        loader.load('user-1'),
        loader.load('user-2'),
        loader.load('user-3'),
      ]);

      // 所有结果都应该是 null
      expect(results).toEqual([null, null, null]);
    });
  });

  describe('maxBatchSize', () => {
    it('should respect maxBatchSize limit', async () => {
      // 创建 101 个用户 ID（超过 maxBatchSize: 100）
      const userIds = Array.from({ length: 101 }, (_, i) => `user-${i}`);
      const mockUsers = userIds.map(id => ({
        id,
        username: `user${id}`,
        email: `${id}@example.com`,
        role: 'USER',
      }));

      // 第一批 100 个
      mockedAxios.post.mockResolvedValueOnce({
        data: {
          data: {
            usersByIds: mockUsers.slice(0, 100),
          },
        },
      });

      // 第二批 1 个
      mockedAxios.post.mockResolvedValueOnce({
        data: {
          data: {
            usersByIds: mockUsers.slice(100),
          },
        },
      });

      // 并发请求所有用户
      const results = await Promise.all(
        userIds.map(id => loader.load(id))
      );

      // 验证调用了两次 API（因为超过了 maxBatchSize）
      expect(mockedAxios.post).toHaveBeenCalledTimes(2);
      
      // 验证所有结果都正确返回
      expect(results).toHaveLength(101);
    });
  });
});
