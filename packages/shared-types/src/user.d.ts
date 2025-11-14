import { BaseEntity } from './common';
export declare enum UserRole {
    ADMIN = "ADMIN",
    EDITOR = "EDITOR",
    AUTHOR = "AUTHOR",
    USER = "USER",
    GUEST = "GUEST"
}
export interface User extends BaseEntity {
    email: string;
    username: string;
    displayName?: string;
    bio?: string;
    avatar?: string;
    role: UserRole;
    membershipTier?: MembershipTier;
    membership?: UserSubscription;
    isActive: boolean;
}
export interface MembershipTier extends BaseEntity {
    name: string;
    level: number;
    price: number;
    features: string[];
    isActive: boolean;
}
export interface UserSubscription extends BaseEntity {
    userId: string;
    tierId: string;
    startsAt: Date;
    expiresAt: Date;
    isActive: boolean;
}
export interface AuthTokens {
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
}
export interface LoginInput {
    email: string;
    password: string;
}
export interface RegisterInput {
    email: string;
    username: string;
    password: string;
}
//# sourceMappingURL=user.d.ts.map