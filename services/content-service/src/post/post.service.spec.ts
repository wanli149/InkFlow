import { Test, TestingModule } from '@nestjs/testing';
import { PostService } from './post.service';
import { PrismaService } from '../prisma/prisma.service';
import { AccessLevel, PostStatus } from '.prisma/content-client';

describe('PostService', () => {
  let service: PostService;
  let prismaService: PrismaService;

  const mockPost = {
    id: 'test-post-id',
    title: 'Test Post',
    slug: 'test-post',
    content: 'Test content',
    excerpt: 'Test excerpt',
    accessLevel: AccessLevel.PUBLIC,
    status: PostStatus.PUBLISHED,
    authorId: 'test-author-id',
    categoryId: 'test-category-id',
    resourceLinks: [],
    metaTitle: null,
    metaDescription: null,
    featuredImage: null,
    featured: false,
    viewCount: 0,
    commentCount: 0,
    publishedAt: new Date(),
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockPrismaService = {
    post: {
      create: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      count: jest.fn(),
      aggregate: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PostService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<PostService>(PostService);
    prismaService = module.get<PrismaService>(PrismaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('应该成功创建文章', async () => {
      const createInput = {
        title: 'New Post',
        content: 'New content',
        accessLevel: AccessLevel.PUBLIC,
        authorId: 'author-id',
      };

      mockPrismaService.post.create.mockResolvedValue({
        ...mockPost,
        ...createInput,
        slug: 'new-post',
      });

      const result = await service.create(createInput);

      expect(result).toBeDefined();
      expect(result.title).toBe('New Post');
      expect(mockPrismaService.post.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          title: 'New Post',
          content: 'New content',
          accessLevel: AccessLevel.PUBLIC,
          authorId: 'author-id',
          slug: expect.any(String),
        }),
      });
    });

    it('应该自动生成 slug', async () => {
      const createInput = {
        title: 'Test Post Title',
        content: 'Content',
        accessLevel: AccessLevel.PUBLIC,
        authorId: 'author-id',
      };

      mockPrismaService.post.create.mockResolvedValue({
        ...mockPost,
        ...createInput,
        slug: 'test-post-title',
      });

      await service.create(createInput);

      expect(mockPrismaService.post.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          slug: expect.stringMatching(/^test-post-title/),
        }),
      });
    });

    it('应该设置默认状态为 DRAFT', async () => {
      const createInput = {
        title: 'Draft Post',
        content: 'Content',
        accessLevel: AccessLevel.PUBLIC,
        authorId: 'author-id',
      };

      mockPrismaService.post.create.mockResolvedValue({
        ...mockPost,
        ...createInput,
        status: PostStatus.DRAFT,
      });

      const result = await service.create(createInput);

      expect(result.status).toBe(PostStatus.DRAFT);
    });
  });

  describe('findOne', () => {
    it('应该根据 ID 查询文章', async () => {
      mockPrismaService.post.findUnique.mockResolvedValue(mockPost);

      const result = await service.findOne('test-post-id');

      expect(result).toEqual(mockPost);
      expect(mockPrismaService.post.findUnique).toHaveBeenCalledWith({
        where: { id: 'test-post-id' },
        include: expect.any(Object),
      });
    });

    it('应该在文章不存在时返回 null', async () => {
      mockPrismaService.post.findUnique.mockResolvedValue(null);

      const result = await service.findOne('invalid-id');

      expect(result).toBeNull();
    });
  });

  describe('findMany', () => {
    it('应该查询文章列表', async () => {
      const posts = [mockPost, { ...mockPost, id: 'post-2' }];
      mockPrismaService.post.findMany.mockResolvedValue(posts);

      const result = await service.findMany({
        skip: 0,
        take: 10,
      });

      expect(result).toHaveLength(2);
      expect(mockPrismaService.post.findMany).toHaveBeenCalledWith({
        skip: 0,
        take: 10,
        where: {},
        include: expect.any(Object),
        orderBy: expect.any(Object),
      });
    });

    it('应该根据状态过滤', async () => {
      mockPrismaService.post.findMany.mockResolvedValue([mockPost]);

      await service.findMany({
        status: PostStatus.PUBLISHED,
      });

      expect(mockPrismaService.post.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { status: PostStatus.PUBLISHED },
        }),
      );
    });

    it('应该根据访问级别过滤', async () => {
      mockPrismaService.post.findMany.mockResolvedValue([mockPost]);

      await service.findMany({
        accessLevel: AccessLevel.PUBLIC,
      });

      expect(mockPrismaService.post.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { accessLevel: AccessLevel.PUBLIC },
        }),
      });
    });

    it('应该根据作者过滤', async () => {
      mockPrismaService.post.findMany.mockResolvedValue([mockPost]);

      await service.findMany({
        authorId: 'author-id',
      });

      expect(mockPrismaService.post.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { authorId: 'author-id' },
        }),
      });
    });
  });

  describe('update', () => {
    it('应该成功更新文章', async () => {
      const updateInput = {
        title: 'Updated Title',
        content: 'Updated content',
      };

      mockPrismaService.post.update.mockResolvedValue({
        ...mockPost,
        ...updateInput,
      });

      const result = await service.update('test-post-id', updateInput);

      expect(result.title).toBe('Updated Title');
      expect(mockPrismaService.post.update).toHaveBeenCalledWith({
        where: { id: 'test-post-id' },
        data: updateInput,
      });
    });

    it('应该在发布时设置 publishedAt', async () => {
      mockPrismaService.post.update.mockResolvedValue({
        ...mockPost,
        status: PostStatus.PUBLISHED,
        publishedAt: new Date(),
      });

      await service.update('test-post-id', {
        status: PostStatus.PUBLISHED,
      });

      expect(mockPrismaService.post.update).toHaveBeenCalledWith({
        where: { id: 'test-post-id' },
        data: expect.objectContaining({
          status: PostStatus.PUBLISHED,
          publishedAt: expect.any(Date),
        }),
      });
    });
  });

  describe('delete', () => {
    it('应该成功删除文章', async () => {
      mockPrismaService.post.delete.mockResolvedValue(mockPost);

      const result = await service.delete('test-post-id');

      expect(result).toEqual(mockPost);
      expect(mockPrismaService.post.delete).toHaveBeenCalledWith({
        where: { id: 'test-post-id' },
      });
    });
  });

  describe('incrementViewCount', () => {
    it('应该增加浏览量', async () => {
      mockPrismaService.post.update.mockResolvedValue({
        ...mockPost,
        viewCount: 1,
      });

      await service.incrementViewCount('test-post-id');

      expect(mockPrismaService.post.update).toHaveBeenCalledWith({
        where: { id: 'test-post-id' },
        data: {
          viewCount: {
            increment: 1,
          },
        },
      });
    });
  });

  describe('getStats', () => {
    it('应该返回文章统计数据', async () => {
      mockPrismaService.post.count.mockResolvedValueOnce(100); // totalPosts
      mockPrismaService.post.count.mockResolvedValueOnce(75); // publishedPosts
      mockPrismaService.post.count.mockResolvedValueOnce(25); // draftPosts
      mockPrismaService.post.count.mockResolvedValueOnce(10); // newPostsThisMonth
      mockPrismaService.post.aggregate.mockResolvedValue({
        _sum: { viewCount: 12340 },
      });

      const result = await service.getStats();

      expect(result).toEqual({
        totalPosts: 100,
        publishedPosts: 75,
        draftPosts: 25,
        newPostsThisMonth: 10,
        totalViews: 12340,
      });
    });

    it('应该在没有浏览量时返回 0', async () => {
      mockPrismaService.post.count.mockResolvedValue(0);
      mockPrismaService.post.aggregate.mockResolvedValue({
        _sum: { viewCount: null },
      });

      const result = await service.getStats();

      expect(result.totalViews).toBe(0);
    });
  });

  describe('checkAccessLevel', () => {
    it('应该允许访问公开文章', async () => {
      const result = await service.checkAccessLevel(
        AccessLevel.PUBLIC,
        null,
        null,
      );

      expect(result).toBe(true);
    });

    it('应该拒绝未登录用户访问付费文章', async () => {
      const result = await service.checkAccessLevel(
        AccessLevel.PAID,
        null,
        null,
      );

      expect(result).toBe(false);
    });

    it('应该允许作者访问自己的文章', async () => {
      const result = await service.checkAccessLevel(
        AccessLevel.PAID,
        'author-id',
        'author-id',
      );

      expect(result).toBe(true);
    });

    it('应该允许管理员访问所有文章', async () => {
      const result = await service.checkAccessLevel(
        AccessLevel.PAID,
        'user-id',
        'author-id',
        'ADMIN',
      );

      expect(result).toBe(true);
    });
  });
});
