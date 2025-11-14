import { Resolver, Query, Mutation, Args, ID, Int, Context } from '@nestjs/graphql';
import { DonationService } from './donation.service';
import { Donation } from './entities/donation.entity';
import { CreateDonationInput } from './dto/create-donation.input';
import { UnauthorizedException } from '@nestjs/common';

@Resolver(() => Donation)
export class DonationResolver {
  constructor(private donationService: DonationService) {}

  @Query(() => [Donation], { description: '获取文章的打赏列表' })
  async postDonations(
    @Args('postId', { type: () => ID }) postId: string,
    @Args('limit', { type: () => Int, defaultValue: 10 }) limit: number,
  ): Promise<Donation[]> {
    return this.donationService.findByPostId(postId, limit);
  }

  @Query(() => [Donation], { description: '获取用户的打赏记录' })
  async myDonations(
    @Args('limit', { type: () => Int, defaultValue: 10 }) limit: number,
    @Context() context: any,
  ): Promise<Donation[]> {
    const userId = context.req?.user?.id || context.req?.userId;

    if (!userId) {
      throw new UnauthorizedException('需要登录才能查看打赏记录');
    }

    return this.donationService.findByUserId(userId, limit);
  }

  @Mutation(() => Donation, { description: '创建打赏订单' })
  async createDonation(
    @Args('input') input: CreateDonationInput,
    @Context() context: any,
  ): Promise<Donation> {
    const userId = context.req?.user?.id || context.req?.userId;

    if (!userId) {
      throw new UnauthorizedException('需要登录才能打赏');
    }

    return this.donationService.create(input, userId);
  }
}
