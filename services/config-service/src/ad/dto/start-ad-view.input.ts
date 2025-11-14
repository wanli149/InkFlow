import { InputType, Field, ID } from '@nestjs/graphql';
import { IsNotEmpty, IsOptional } from 'class-validator';

@InputType()
export class StartAdViewInput {
  @Field(() => ID, { description: '广告位ID' })
  @IsNotEmpty()
  adSlotId: string;

  @Field(() => ID, { nullable: true, description: '关联的资源ID' })
  @IsOptional()
  resourceId?: string;

  @Field({ nullable: true, description: 'IP地址' })
  @IsOptional()
  ipAddress?: string;

  @Field({ nullable: true, description: '用户代理' })
  @IsOptional()
  userAgent?: string;
}
