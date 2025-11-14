import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { FriendLink } from './entities/friend-link.entity';
import { CreateFriendLinkInput } from './dto/create-friend-link.input';
import { UpdateFriendLinkInput } from './dto/update-friend-link.input';

@Injectable()
export class FriendLinkService {
  constructor(private prisma: PrismaService) {}

  /**
   * 创建友情链接
   */
  async create(input: CreateFriendLinkInput): Promise<FriendLink> {
    const friendLink = await this.prisma.friendLink.create({
      data: {
        name: input.name,
        url: input.url,
        description: input.description,
        logo: input.logo,
        order: input.order || 0,
      },
    });

    return friendLink;
  }

  /**
   * 获取所有友情链接
   */
  async findAll(activeOnly: boolean = true): Promise<FriendLink[]> {
    const where = activeOnly ? { isActive: true } : {};

    const friendLinks = await this.prisma.friendLink.findMany({
      where,
      orderBy: {
        order: 'asc',
      },
    });

    return friendLinks;
  }

  /**
   * 根据 ID 获取友情链接
   */
  async findById(id: string): Promise<FriendLink | null> {
    const friendLink = await this.prisma.friendLink.findUnique({
      where: { id },
    });

    return friendLink;
  }

  /**
   * 更新友情链接
   */
  async update(input: UpdateFriendLinkInput): Promise<FriendLink> {
    const existingLink = await this.prisma.friendLink.findUnique({
      where: { id: input.id },
    });

    if (!existingLink) {
      throw new NotFoundException(`友情链接 ${input.id} 不存在`);
    }

    const friendLink = await this.prisma.friendLink.update({
      where: { id: input.id },
      data: {
        ...(input.name && { name: input.name }),
        ...(input.url && { url: input.url }),
        ...(input.description !== undefined && { description: input.description }),
        ...(input.logo !== undefined && { logo: input.logo }),
        ...(input.order !== undefined && { order: input.order }),
        ...(input.isActive !== undefined && { isActive: input.isActive }),
      },
    });

    return friendLink;
  }

  /**
   * 删除友情链接
   */
  async delete(id: string): Promise<boolean> {
    const existingLink = await this.prisma.friendLink.findUnique({
      where: { id },
    });

    if (!existingLink) {
      throw new NotFoundException(`友情链接 ${id} 不存在`);
    }

    await this.prisma.friendLink.delete({
      where: { id },
    });

    return true;
  }

  /**
   * 切换友情链接状态
   */
  async toggleActive(id: string): Promise<FriendLink> {
    const existingLink = await this.prisma.friendLink.findUnique({
      where: { id },
    });

    if (!existingLink) {
      throw new NotFoundException(`友情链接 ${id} 不存在`);
    }

    const friendLink = await this.prisma.friendLink.update({
      where: { id },
      data: {
        isActive: !existingLink.isActive,
      },
    });

    return friendLink;
  }
}
