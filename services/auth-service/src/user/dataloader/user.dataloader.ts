import { Injectable } from '@nestjs/common';
import { BaseDataLoaderService } from '@inkflow/shared-utils';
import { PrismaService } from '../../prisma/prisma.service';
import { User } from '../entities/user.entity';

@Injectable()
export class UserDataLoader extends BaseDataLoaderService<User, string> {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  protected async batchLoad(userIds: readonly string[]): Promise<(User | null)[]> {
    // 批量查询所有用户
    const users = await this.prisma.user.findMany({
      where: {
        id: {
          in: [...userIds],
        },
      },
    });

    // 创建 ID 到用户的映射
    const userMap = new Map<string, User>();
    users.forEach((user: User) => {
      userMap.set(user.id, user);
    });

    // 按照请求的顺序返回结果
    return userIds.map(id => userMap.get(id) || null);
  }
}

@Injectable()
export class UserByEmailDataLoader extends BaseDataLoaderService<User, string> {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  protected async batchLoad(emails: readonly string[]): Promise<(User | null)[]> {
    // 批量查询所有用户
    const users = await this.prisma.user.findMany({
      where: {
        email: {
          in: [...emails],
        },
      },
    });

    // 创建 email 到用户的映射
    const userMap = new Map<string, User>();
    users.forEach((user: User) => {
      userMap.set(user.email, user);
    });

    // 按照请求的顺序返回结果
    return emails.map(email => userMap.get(email) || null);
  }
}
