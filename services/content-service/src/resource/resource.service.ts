import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateResourceLinkInput } from './dto/create-resource-link.input';
import { UpdateResourceLinkInput } from './dto/update-resource-link.input';
import { ResourceLinkStatus } from '.prisma/content-client';

@Injectable()
export class ResourceService {
  constructor(private prisma: PrismaService) {}

  /**
   * 创建资源链接
   */
  async createResourceLink(input: CreateResourceLinkInput) {
    // 验证文章是否存在
    const post = await this.prisma.post.findUnique({
      where: { id: input.postId },
    });

    if (!post) {
      throw new NotFoundException('文章不存在');
    }

    // 验证定价设置
    if (!input.isFree && !input.directPrice && !input.pointsPrice) {
      throw new BadRequestException('付费资源必须设置直接付款价格或积分价格');
    }

    return await this.prisma.resourceLink.create({
      data: {
        postId: input.postId,
        title: input.title,
        description: input.description,
        platform: input.platform,
        url: input.url,
        password: input.password,
        fileSize: input.fileSize,
        fileType: input.fileType,
        isFree: input.isFree,
        requireAd: input.requireAd,
        requireAdForRepeat: input.requireAdForRepeat,
        directPrice: input.directPrice,
        pointsPrice: input.pointsPrice,
        dailyViewLimit: input.dailyViewLimit,
        linkStatus: ResourceLinkStatus.ACTIVE,
      },
    });
  }

  /**
   * 更新资源链接
   */
  async updateResourceLink(id: string, input: UpdateResourceLinkInput) {
    const resource = await this.prisma.resourceLink.findUnique({
      where: { id },
    });

    if (!resource) {
      throw new NotFoundException('资源不存在');
    }

    // 验证定价设置
    const isFree = input.isFree !== undefined ? input.isFree : resource.isFree;
    const directPrice = input.directPrice !== undefined ? input.directPrice : resource.directPrice;
    const pointsPrice = input.pointsPrice !== undefined ? input.pointsPrice : resource.pointsPrice;

    if (!isFree && !directPrice && !pointsPrice) {
      throw new BadRequestException('付费资源必须设置直接付款价格或积分价格');
    }

    return await this.prisma.resourceLink.update({
      where: { id },
      data: {
        title: input.title,
        description: input.description,
        platform: input.platform,
        url: input.url,
        password: input.password,
        fileSize: input.fileSize,
        fileType: input.fileType,
        isFree: input.isFree,
        requireAd: input.requireAd,
        requireAdForRepeat: input.requireAdForRepeat,
        directPrice: input.directPrice,
        pointsPrice: input.pointsPrice,
        dailyViewLimit: input.dailyViewLimit,
        linkStatus: input.linkStatus,
      },
    });
  }

  /**
   * 删除资源链接
   */
  async deleteResourceLink(id: string) {
    const resource = await this.prisma.resourceLink.findUnique({
      where: { id },
    });

    if (!resource) {
      throw new NotFoundException('资源不存在');
    }

    await this.prisma.resourceLink.delete({
      where: { id },
    });

    return true;
  }

  /**
   * 获取单个资源链接
   */
  async getResourceLink(id: string) {
    const resource = await this.prisma.resourceLink.findUnique({
      where: { id },
    });

    if (!resource) {
      throw new NotFoundException('资源不存在');
    }

    return resource;
  }

  /**
   * 获取文章的所有资源链接
   */
  async getPostResourceLinks(postId: string) {
    return await this.prisma.resourceLink.findMany({
      where: { postId },
      orderBy: { createdAt: 'asc' },
    });
  }

  /**
   * 获取所有资源链接（管理后台）
   */
  async getAllResourceLinks(
    limit: number = 20,
    offset: number = 0,
    platform?: string,
    linkStatus?: ResourceLinkStatus,
  ) {
    const where: any = {};

    if (platform) {
      where.platform = platform;
    }

    if (linkStatus) {
      where.linkStatus = linkStatus;
    }

    const [resources, total] = await Promise.all([
      this.prisma.resourceLink.findMany({
        where,
        take: limit,
        skip: offset,
        orderBy: { createdAt: 'desc' },
        include: {
          post: {
            select: {
              id: true,
              title: true,
              slug: true,
            },
          },
        },
      }),
      this.prisma.resourceLink.count({ where }),
    ]);

    return {
      resources,
      total,
      hasMore: offset + limit < total,
    };
  }

  /**
   * 增加查看次数
   */
  async incrementViewCount(id: string) {
    return await this.prisma.resourceLink.update({
      where: { id },
      data: {
        viewCount: { increment: 1 },
      },
    });
  }

  /**
   * 增加访问次数
   */
  async incrementAccessCount(id: string) {
    return await this.prisma.resourceLink.update({
      where: { id },
      data: {
        accessCount: { increment: 1 },
      },
    });
  }

  /**
   * 更新收入
   */
  async updateRevenue(id: string, amount: number) {
    return await this.prisma.resourceLink.update({
      where: { id },
      data: {
        revenue: { increment: amount },
      },
    });
  }

  /**
   * 检查链接状态
   */
  async checkLinkStatus(id: string) {
    return await this.prisma.resourceLink.update({
      where: { id },
      data: {
        linkStatus: ResourceLinkStatus.CHECKING,
        lastCheckedAt: new Date(),
      },
    });
  }

  /**
   * 更新链接状态
   */
  async updateLinkStatus(id: string, status: ResourceLinkStatus) {
    return await this.prisma.resourceLink.update({
      where: { id },
      data: {
        linkStatus: status,
        lastCheckedAt: new Date(),
      },
    });
  }
}
