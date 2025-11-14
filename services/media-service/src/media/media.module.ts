import { Module } from '@nestjs/common';
import { MediaService } from './media.service';
import { MediaResolver } from './media.resolver';
import { ImageProcessorService } from './image-processor.service';
import { StorageModule } from '../storage/storage.module';

@Module({
  imports: [StorageModule],
  providers: [MediaService, MediaResolver, ImageProcessorService],
  exports: [MediaService],
})
export class MediaModule {}
