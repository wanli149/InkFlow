import { InputType, Field, Float, Int, PartialType } from '@nestjs/graphql';
import { IsOptional, IsBoolean, IsNumber, Min, IsEnum } from 'class-validator';
import { ResourceLinkStatus } from '.prisma/content-client';
import { CreateResourceLinkInput } from './create-resource-link.input';

@InputType()
export class UpdateResourceLinkInput extends PartialType(CreateResourceLinkInput) {
  @Field(() => String, { nullable: true, description: '链接状态' })
  @IsOptional()
  @IsEnum(ResourceLinkStatus)
  linkStatus?: ResourceLinkStatus;
}
