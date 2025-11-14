import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { User } from './entities/user.entity';
import { UserRole } from './enums/user-role.enum';

@Injectable()
export class UserService {
  constructor(private prisma: PrismaService) {}

  async findById(id: string): Promise<User | null> {
    const user = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      return null;
    }

    return this.mapToEntity(user);
  }

  async findByEmail(email: string): Promise<User | null> {
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return null;
    }

    return this.mapToEntity(user);
  }

  async findByUsername(username: string): Promise<User | null> {
    const user = await this.prisma.user.findUnique({
      where: { username },
    });

    if (!user) {
      return null;
    }

    return this.mapToEntity(user);
  }

  async findAll(): Promise<User[]> {
    const users = await this.prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
    });

    return users.map((user: any) => this.mapToEntity(user));
  }

  /**
   * 批量查询用户（用于 DataLoader）
   * 
   * @param ids 用户 ID 数组
   * @returns 用户数组，顺序与输入 ID 一致
   */
  async findByIds(ids: string[]): Promise<(User | null)[]> {
    // 批量查询用户
    const users = await this.prisma.user.findMany({
      where: {
        id: {
          in: ids,
        },
      },
    });

    // 创建 ID 到用户的映射
    const userMap = new Map(
      users.map((user: any) => [user.id, this.mapToEntity(user)])
    );

    // 按照输入 ID 的顺序返回用户
    // 如果某个 ID 不存在，返回 null
    return ids.map(id => userMap.get(id) ?? null) as (User | null)[];
  }

  /**
   * 获取用户统计数据
   */
  async getUserStats(): Promise<{
    totalUsers: number;
    paidMembers: number;
    newUsersThisMonth: number;
    activeSubscriptions: number;
  }> {
    // 总用户数
    const totalUsers = await this.prisma.user.count();

    // 本月新增用户
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const newUsersThisMonth = await this.prisma.user.count({
      where: {
        createdAt: {
          gte: startOfMonth,
        },
      },
    });

    // 活跃订阅数
    const now = new Date();
    const activeSubscriptions = await this.prisma.userSubscription.count({
      where: {
        isActive: true,
        expiresAt: {
          gt: now,
        },
      },
    });

    // 付费会员数（有活跃订阅的用户）
    const paidMembersResult = await this.prisma.userSubscription.findMany({
      where: {
        isActive: true,
        expiresAt: {
          gt: now,
        },
        tier: {
          level: {
            gt: 0, // 排除免费会员
          },
        },
      },
      select: {
        userId: true,
      },
      distinct: ['userId'],
    });
    
    const paidMembers = paidMembersResult.length;

    return {
      totalUsers,
      paidMembers,
      newUsersThisMonth,
      activeSubscriptions,
    };
  }

  private mapToEntity(user: any): User {
    return {
      id: user.id,
      email: user.email,
      username: user.username,
      role: user.role as UserRole,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}
