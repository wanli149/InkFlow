/**
 * 文章相关类型定义
 */

export enum PostStatus {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED',
  ARCHIVED = 'ARCHIVED',
}

export enum AccessLevel {
  PUBLIC = 'PUBLIC',
  PAID = 'PAID',
  TIER_1 = 'TIER_1',
  TIER_2 = 'TIER_2',
  TIER_3 = 'TIER_3',
}

export interface Post {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt?: string;
  accessLevel: AccessLevel;
  status: PostStatus;
  authorId: string;
  featuredImage?: string;
  featured: boolean;
  viewCount: number;
  commentCount: number;
  likeCount: number;
  publishedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  category?: {
    id: string;
    name: string;
    slug: string;
  };
  tags?: Array<{
    id: string;
    name: string;
    slug: string;
  }>;
  isRestricted?: boolean;
  isLiked?: boolean;
}
