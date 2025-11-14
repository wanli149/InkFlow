import { Resolver, Query, Mutation, Args, ID, ResolveField, Parent } from '@nestjs/graphql';
import { CategoryService } from './category.service';
import { Category } from './entities/category.entity';
import { CreateCategoryInput } from './dto/create-category.input';
import { UpdateCategoryInput } from './dto/update-category.input';

@Resolver(() => Category)
export class CategoryResolver {
  constructor(private categoryService: CategoryService) {}

  @Query(() => [Category])
  async categories(): Promise<Category[]> {
    return this.categoryService.findAll();
  }

  @Query(() => Category, { nullable: true })
  async category(@Args('id', { type: () => ID }) id: string): Promise<Category | null> {
    return this.categoryService.findById(id);
  }

  @Query(() => Category, { nullable: true })
  async categoryBySlug(@Args('slug') slug: string): Promise<Category | null> {
    return this.categoryService.findBySlug(slug);
  }

  @Mutation(() => Category)
  async createCategory(@Args('input') input: CreateCategoryInput): Promise<Category> {
    return this.categoryService.create(input);
  }

  @Mutation(() => Category)
  async updateCategory(@Args('input') input: UpdateCategoryInput): Promise<Category> {
    return this.categoryService.update(input);
  }

  @Mutation(() => Boolean)
  async deleteCategory(@Args('id', { type: () => ID }) id: string): Promise<boolean> {
    return this.categoryService.delete(id);
  }

  @ResolveField(() => Number)
  async postCount(@Parent() category: Category): Promise<number> {
    return this.categoryService.getPostCount(category.id);
  }
}
