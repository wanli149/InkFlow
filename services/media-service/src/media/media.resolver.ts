import { Resolver, Query, Mutation, Args, Context } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { MediaService } from './media.service';
import { Media } from './entities/media.entity';
import { UploadSignature } from './entities/upload-signature.entity';
import { GetUploadSignatureInput } from './dto/get-upload-signature.input';
import { ConfirmUploadInput } from './dto/confirm-upload.input';

@Resolver(() => Media)
export class MediaResolver {
  constructor(private readonly mediaService: MediaService) {}

  @Mutation(() => UploadSignature)
  async getUploadSignature(
    @Args('input') input: GetUploadSignatureInput,
    @Context() context: any,
  ): Promise<UploadSignature> {
    const userId = context.user?.id;
    if (!userId) {
      throw new Error('Authentication required');
    }

    return this.mediaService.getUploadSignature(input, userId);
  }

  @Mutation(() => Media)
  async confirmUpload(
    @Args('input') input: ConfirmUploadInput,
    @Context() context: any,
  ): Promise<Media> {
    const userId = context.user?.id;
    if (!userId) {
      throw new Error('Authentication required');
    }

    return this.mediaService.confirmUpload(input, userId);
  }

  @Query(() => Media, { nullable: true })
  async media(
    @Args('id') id: string,
    @Context() context: any,
  ): Promise<Media | null> {
    const userId = context.user?.id;
    return this.mediaService.findById(id, userId);
  }

  @Query(() => [Media])
  async myMedia(@Context() context: any): Promise<Media[]> {
    const userId = context.user?.id;
    if (!userId) {
      throw new Error('Authentication required');
    }

    return this.mediaService.findByUploader(userId);
  }

  @Query(() => String)
  async getSignedUrl(
    @Args('mediaId') mediaId: string,
    @Context() context: any,
  ): Promise<string> {
    const userId = context.user?.id;
    if (!userId) {
      throw new Error('Authentication required');
    }

    return this.mediaService.getSignedUrl(mediaId, userId);
  }
}
