import { Resolver, Query, Mutation, Args, ID, ResolveField, Parent, Int } from '@nestjs/graphql';
import { TagService } from './tag.service';
import { Tag } from './entities/tag.entity';
import { CreateTagInput } from './dto/create-tag.input';
import { UpdateTagInput } from './dto/update-tag.input';
import { PrismaService } from '../prisma/prisma.service';

@Resolver(() => Tag)
export class TagResolver {
  constructor(
    private tagService: TagService,
    private prisma: PrismaService,
  ) {}

  @Query(() => [Tag])
  async tags(): Promise<Tag[]> {
    return this.tagService.findAll();
  }

  @Query(() => Tag, { nullable: true })
  async tag(@Args('id', { type: () => ID }) id: string): Promise<Tag | null> {
    return this.tagService.findById(id);
  }

  @Query(() => Tag, { nullable: true })
  async tagBySlug(@Args('slug') slug: string): Promise<Tag | null> {
    return this.tagService.findBySlug(slug);
  }

  @Mutation(() => Tag)
  async createTag(@Args('input') input: CreateTagInput): Promise<Tag> {
    return this.tagService.create(input);
  }

  @Mutation(() => Tag)
  async updateTag(@Args('input') input: UpdateTagInput): Promise<Tag> {
    return this.tagService.update(input);
  }

  @Mutation(() => Boolean)
  async deleteTag(@Args('id', { type: () => ID }) id: string): Promise<boolean> {
    return this.tagService.delete(id);
  }

  @ResolveField(() => Int, { nullable: true })
  async postCount(@Parent() tag: Tag): Promise<number> {
    const count = await (this.prisma as any).postTag.count({
      where: {
        tagId: tag.id,
        post: {
          status: 'PUBLISHED',
        },
      },
    });
    return count;
  }
}
