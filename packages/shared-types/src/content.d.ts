import { BaseEntity } from './common';
export declare enum PostStatus {
    DRAFT = "DRAFT",
    PUBLISHED = "PUBLISHED",
    ARCHIVED = "ARCHIVED"
}
export declare enum ResourceType {
    LINK = "LINK",
    DOWNLOAD = "DOWNLOAD",
    VIDEO = "VIDEO",
    AUDIO = "AUDIO",
    DOCUMENT = "DOCUMENT"
}
export interface ResourceLink {
    title: string;
    url: string;
    type: ResourceType;
    description?: string;
}
export interface Post extends BaseEntity {
    title: string;
    content: string;
    excerpt?: string;
    resourceLinks: ResourceLink[];
    authorId: string;
    categoryId?: string;
    tagIds: string[];
    status: PostStatus;
    publishedAt?: Date;
}
export interface Category extends BaseEntity {
    name: string;
    slug: string;
    description?: string;
    parentId?: string;
}
export interface Tag extends BaseEntity {
    name: string;
    slug: string;
    color?: string;
}
export interface MediaFile extends BaseEntity {
    filename: string;
    originalName: string;
    filePath: string;
    mimeType: string;
    fileSize: number;
    uploaderId: string;
    isPublic: boolean;
}
export interface CreatePostInput {
    title: string;
    content: string;
    excerpt?: string;
    categoryId?: string;
    tagIds?: string[];
    resourceLinks?: ResourceLink[];
}
export interface UpdatePostInput {
    title?: string;
    content?: string;
    excerpt?: string;
    categoryId?: string;
    tagIds?: string[];
    resourceLinks?: ResourceLink[];
    status?: PostStatus;
}
export interface PostFilter {
    authorId?: string;
    categoryId?: string;
    tagIds?: string[];
    status?: PostStatus;
    search?: string;
}
//# sourceMappingURL=content.d.ts.map