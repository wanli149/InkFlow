import { BaseEntity } from './common';
export interface AdSlot extends BaseEntity {
    slotId: string;
    name: string;
    adCode?: string;
    isActive: boolean;
}
export interface AdCampaign extends BaseEntity {
    slotId: string;
    campaignName: string;
    startDate?: Date;
    endDate?: Date;
    clickCount: number;
    impressionCount: number;
}
export interface SystemConfig extends BaseEntity {
    key: string;
    value: any;
    description?: string;
    isPublic: boolean;
}
export interface UploadSignature {
    uploadId: string;
    signedUrl: string;
    fields: Record<string, string>;
    expiresAt: Date;
}
export interface SearchFilters {
    categoryIds?: string[];
    tagIds?: string[];
    authorIds?: string[];
    accessLevels?: string[];
    dateRange?: {
        from: Date;
        to: Date;
    };
}
export interface PostSearchResult {
    posts: Array<{
        id: string;
        title: string;
        excerpt: string;
        highlights: string[];
        score: number;
    }>;
    totalCount: number;
    facets: {
        categories: Array<{
            id: string;
            name: string;
            count: number;
        }>;
        tags: Array<{
            id: string;
            name: string;
            count: number;
        }>;
        authors: Array<{
            id: string;
            name: string;
            count: number;
        }>;
    };
}
//# sourceMappingURL=system.d.ts.map