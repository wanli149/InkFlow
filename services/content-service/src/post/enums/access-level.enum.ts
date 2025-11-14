import { registerEnumType } from '@nestjs/graphql';

export enum AccessLevel {
  PUBLIC = 'PUBLIC',
  PAID = 'PAID',
  TIER_1 = 'TIER_1',
  TIER_2 = 'TIER_2',
  TIER_3 = 'TIER_3',
}

registerEnumType(AccessLevel, {
  name: 'AccessLevel',
  description: '内容访问级别枚举',
});
