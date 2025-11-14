import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePageInput } from './dto/create-page.input';
import { UpdatePageInput } from './dto/update-page.input';
import { PageFilterInput } from './dto/page-filter.input';
import { PageOrderUpdateInput } from './dto/page-order.input';
import type { Page as PrismaPage } from '.prisma/content-client';
import { PostStatus } from '.prisma/content-client';

@Injectable()
export class PageService {
  constructor(private prisma: PrismaService) {}

  async createPage(input: CreatePageInput, authorId: string): Promise<PrismaPage> {
    const slug = input.slug || this.generateSlug(input.title);

    const existing = await this.prisma.page.findUnique({ where: { slug } });
    if (existing) {
      throw new BadRequestException(`Slug "${slug}" 已存在`);
    }

    if (input.parentId) {
      const parent = await this.prisma.page.findUnique({ where: { id: input.parentId } });
      if (!parent) {
        throw new NotFoundException('父页面不存在');
      }
    }

    return this.prisma.page.create({
      data: { ...input, slug, authorId },
      include: { parent: true, children: true },
    });
  }

  async updatePage(input: UpdatePageInput, userId: string): Promise<PrismaPage> {
    const page = await this.prisma.page.findUnique({ where: { id: input.id } });
    if (!page) throw new NotFoundException('页面不存在');
    if (page.authorId !== userId) throw new BadRequestException('无权编辑此页面');

    if (input.slug && input.slug !== page.slug) {
      const existing = await this.prisma.page.findUnique({ where: { slug: input.slug } });
      if (existing) throw new BadRequestException(`Slug "${input.slug}" 已存在`);
    }

    if (input.parentId !== undefined) {
      if (input.parentId === input.id) throw new BadRequestException('页面不能设置自己为父页面');
      if (input.parentId) await this.validateNoCircularReference(input.id, input.parentId);
    }

    const { id, ...updateData } = input;
    return this.prisma.page.update({
      where: { id },
      data: updateData,
      include: { parent: true, children: true },
    });
  }

  async deletePage(id: string, userId: string): Promise<boolean> {
    const page = await this.prisma.page.findUnique({ where: { id }, include: { children: true } });
    if (!page) throw new NotFoundException('页面不存在');
    if (page.authorId !== userId) throw new BadRequestException('无权删除此页面');
    if (page.children.length > 0) throw new BadRequestException('请先删除或移动子页面');

    await this.prisma.page.delete({ where: { id } });
    return true;
  }

  async deletePages(ids: string[], userId: string): Promise<number> {
    const pages = await this.prisma.page.findMany({ where: { id: { in: ids } }, include: { children: true } });
    for (const page of pages) {
      if (page.authorId !== userId) throw new BadRequestException(`无权删除页面: ${page.title}`);
      if (page.children.length > 0) throw new BadRequestException(`页面 "${page.title}" 有子页面，请先处理`);
    }

    const result = await this.prisma.page.deleteMany({ where: { id: { in: ids } } });
    return result.count;
  }

  async getPages(filter?: PageFilterInput, limit: number = 20, offset: number = 0): Promise<{ pages: PrismaPage[]; total: number }> {
    const where: any = {};
    if (filter) {
      if (filter.status) where.status = filter.status;
      if (filter.authorId) where.authorId = filter.authorId;
      if (filter.template) where.template = filter.template;
      if (filter.parentId !== undefined) where.parentId = filter.parentId;
      if (filter.search) {
        where.OR = [
          { title: { contains: filter.search, mode: 'insensitive' } },
          { content: { contains: filter.search, mode: 'insensitive' } },
        ];
      }
    }

    const [pages, total] = await Promise.all([
      this.prisma.page.findMany({
        where,
        include: { parent: true, children: true },
        orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
        take: limit,
        skip: offset,
      }),
      this.prisma.page.count({ where }),
    ]);

    return { pages, total };
  }

  async getPageById(id: string): Promise<PrismaPage | null> {
    return this.prisma.page.findUnique({
      where: { id },
      include: { parent: true, children: { orderBy: { order: 'asc' } } },
    });
  }

  async getPageBySlug(slug: string): Promise<PrismaPage | null> {
    return this.prisma.page.findUnique({
      where: { slug },
      include: { parent: true, children: { orderBy: { order: 'asc' } } },
    });
  }

  async getPageTree(): Promise<PrismaPage[]> {
    const pages = await this.prisma.page.findMany({
      where: { status: PostStatus.PUBLISHED, showInMenu: true },
      include: {
        children: {
          where: { status: PostStatus.PUBLISHED, showInMenu: true },
          orderBy: { order: 'asc' },
        },
      },
      orderBy: { order: 'asc' },
    });

    return pages.filter((page: any) => !page.parentId);
  }

  async publishPage(id: string, userId: string): Promise<PrismaPage> {
    const page = await this.prisma.page.findUnique({ where: { id } });
    if (!page) throw new NotFoundException('页面不存在');
    if (page.authorId !== userId) throw new BadRequestException('无权发布此页面');

    return this.prisma.page.update({
      where: { id },
      data: { status: PostStatus.PUBLISHED, publishedAt: page.publishedAt || new Date() },
      include: { parent: true, children: true },
    });
  }

  async duplicatePage(id: string, userId: string): Promise<PrismaPage> {
    const page = await this.prisma.page.findUnique({ where: { id } });
    if (!page) throw new NotFoundException('页面不存在');
    if (page.authorId !== userId) throw new BadRequestException('无权复制此页面');

    const newSlug = `${page.slug}-copy-${Date.now()}`;
    return this.prisma.page.create({
      data: {
        title: `${page.title} (副本)`,
        slug: newSlug,
        content: page.content,
        excerpt: page.excerpt,
        template: page.template,
        accessLevel: page.accessLevel,
        status: PostStatus.DRAFT,
        authorId: userId,
        parentId: page.parentId,
        order: page.order,
        metaTitle: page.metaTitle,
        metaDescription: page.metaDescription,
        metaKeywords: page.metaKeywords,
        featuredImage: page.featuredImage,
        showInMenu: false,
        enableComments: page.enableComments,
        enableSidebar: page.enableSidebar,
      },
      include: { parent: true, children: true },
    });
  }

  async updatePageOrder(updates: PageOrderUpdateInput[]): Promise<boolean> {
    await this.prisma.$transaction(
      updates.map((update) =>
        this.prisma.page.update({
          where: { id: update.id },
          data: { order: update.order, parentId: update.parentId },
        }),
      ),
    );
    return true;
  }

  private generateSlug(title: string): string {
    return title
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();
  }

  private async validateNoCircularReference(pageId: string, parentId: string): Promise<void> {
    let currentId: string | null = parentId;
    const visited = new Set<string>();

    while (currentId) {
      if (currentId === pageId) throw new BadRequestException('不能设置循环引用的父页面');
      if (visited.has(currentId)) throw new BadRequestException('检测到循环引用');
      visited.add(currentId);

      const parent: { parentId: string | null } | null = await this.prisma.page.findUnique({
        where: { id: currentId },
        select: { parentId: true },
      });
      currentId = parent?.parentId || null;
    }
  }
}
