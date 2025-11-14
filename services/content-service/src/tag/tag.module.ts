import { Module } from '@nestjs/common';
import { TagService } from './tag.service';
import { TagResolver } from './tag.resolver';
import { TagLoader } from './loaders/tag.loader';

@Module({
  providers: [TagService, TagResolver, TagLoader],
  exports: [TagService, TagLoader],
})
export class TagModule {}
