import { Module } from '@nestjs/common';
import { CategoryService } from './category.service';
import { CategoryResolver } from './category.resolver';
import { CategoryLoader } from './loaders/category.loader';

@Module({
  providers: [CategoryService, CategoryResolver, CategoryLoader],
  exports: [CategoryService, CategoryLoader],
})
export class CategoryModule {}
