import { Module } from '@nestjs/common';
import { PostService } from './post.service';
import { PostResolver } from './post.resolver';
import { AccessControlService } from './services/access-control.service';
import { MonetizationIntegrationModule } from '../monetization/monetization-integration.module';
import { CategoryModule } from '../category/category.module';
import { TagModule } from '../tag/tag.module';
import { AuthorLoader } from './loaders/author.loader';

@Module({
  imports: [
    MonetizationIntegrationModule,
    CategoryModule,
    TagModule,
  ],
  providers: [
    PostService,
    PostResolver,
    AccessControlService,
    AuthorLoader,
  ],
  exports: [PostService, AccessControlService],
})
export class PostModule {}
