import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Tag } from './entities/tag.entity';
import { CreateTagInput } from './dto/create-tag.input';
import { UpdateTagInput } from './dto/update-tag.input';

@Injectable()
export class TagService {
  constructor(private prisma: PrismaService) {}

  async findAll(): Promise<Tag[]> {
    const tags = await this.prisma.tag.findMany({
      orderBy: { name: 'asc' },
    });

    return tags.map((tag: any) => this.mapToEntity(tag));
  }

  async findById(id: string): Promise<Tag | null> {
    const tag = await this.prisma.tag.findUnique({
      where: { id },
    });

    if (!tag) {
      return null;
    }

    return this.mapToEntity(tag);
  }

  async findBySlug(slug: string): Promise<Tag | null> {
    const tag = await this.prisma.tag.findUnique({
      where: { slug },
    });

    if (!tag) {
      return null;
    }

    return this.mapToEntity(tag);
  }

  async create(input: CreateTagInput): Promise<Tag> {
    // 检查名称是否已存在
    const existingByName = await this.prisma.tag.findUnique({
      where: { name: input.name },
    });

    if (existingByName) {
      throw new ConflictException(`标签名称 "${input.name}" 已存在`);
    }

    // 检查 slug 是否已存在
    const existingBySlug = await this.prisma.tag.findUnique({
      where: { slug: input.slug },
    });

    if (existingBySlug) {
      throw new ConflictException(`Slug "${input.slug}" 已被使用`);
    }

    const tag = await this.prisma.tag.create({
      data: {
        name: input.name,
        slug: input.slug,
      },
    });

    return this.mapToEntity(tag);
  }

  async update(input: UpdateTagInput): Promise<Tag> {
    const existingTag = await this.prisma.tag.findUnique({
      where: { id: input.id },
    });

    if (!existingTag) {
      throw new NotFoundException(`标签 ${input.id} 不存在`);
    }

    // 如果更新名称，检查是否已被使用
    if (input.name && input.name !== existingTag.name) {
      const nameExists = await this.prisma.tag.findUnique({
        where: { name: input.name },
      });

      if (nameExists) {
        throw new ConflictException(`标签名称 "${input.name}" 已存在`);
      }
    }

    // 如果更新 slug，检查是否已被使用
    if (input.slug && input.slug !== existingTag.slug) {
      const slugExists = await this.prisma.tag.findUnique({
        where: { slug: input.slug },
      });

      if (slugExists) {
        throw new ConflictException(`Slug "${input.slug}" 已被使用`);
      }
    }

    const tag = await this.prisma.tag.update({
      where: { id: input.id },
      data: {
        ...(input.name && { name: input.name }),
        ...(input.slug && { slug: input.slug }),
      },
    });

    return this.mapToEntity(tag);
  }

  async delete(id: string): Promise<boolean> {
    const tag = await this.prisma.tag.findUnique({
      where: { id },
    });

    if (!tag) {
      throw new NotFoundException(`标签 ${id} 不存在`);
    }

    // 删除标签（级联删除文章-标签关联）
    await this.prisma.tag.delete({
      where: { id },
    });

    return true;
  }

  private mapToEntity(tag: any): Tag {
    return {
      id: tag.id,
      name: tag.name,
      slug: tag.slug,
      createdAt: tag.createdAt,
      updatedAt: tag.updatedAt,
    };
  }
}
