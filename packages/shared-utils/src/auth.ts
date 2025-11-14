import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { User, UserRole } from '@inkflow/shared-types';

export interface JWTPayload {
  userId: string;
  email: string;
  role: UserRole;
  membershipTier?: string;
  iat?: number;
  exp?: number;
}

export class AuthUtils {
  static async hashPassword(password: string): Promise<string> {
    const saltRounds = 12;
    return bcrypt.hash(password, saltRounds);
  }

  static async verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
    return bcrypt.compare(password, hashedPassword);
  }

  static generateAccessToken(user: User, secret: string, expiresIn = '15m'): string {
    const payload: Omit<JWTPayload, 'iat' | 'exp'> = {
      userId: user.id,
      email: user.email,
      role: user.role,
      ...(user.membershipTier?.name && { membershipTier: user.membershipTier.name }),
    };

    return jwt.sign(payload, secret, { expiresIn } as jwt.SignOptions);
  }

  static generateRefreshToken(userId: string, secret: string, expiresIn = '7d'): string {
    return jwt.sign({ userId }, secret, { expiresIn } as jwt.SignOptions);
  }

  static verifyToken(token: string, secret: string): JWTPayload {
    return jwt.verify(token, secret) as JWTPayload;
  }

  static decodeToken(token: string): JWTPayload | null {
    try {
      return jwt.decode(token) as JWTPayload;
    } catch {
      return null;
    }
  }

  static hasPermission(userRole: UserRole, requiredRole: UserRole): boolean {
    const roleHierarchy = {
      [UserRole.GUEST]: 0,
      [UserRole.USER]: 1,
      [UserRole.AUTHOR]: 2,
      [UserRole.EDITOR]: 3,
      [UserRole.ADMIN]: 4,
    };

    return roleHierarchy[userRole] >= roleHierarchy[requiredRole];
  }
}