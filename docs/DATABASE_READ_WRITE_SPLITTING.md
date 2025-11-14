# 数据库读写分离配置指南

本文档说明如何为墨流 InkFlow 系统配置 PostgreSQL 读写分离，以提升生产环境性能和可用性。

## 概述

读写分离架构：
- **主库（Master）**: 处理所有写操作（INSERT、UPDATE、DELETE）
- **从库（Replica）**: 处理读操作（SELECT）
- **复制**: 主库自动同步数据到从库

## 架构设计

```
┌─────────────────┐
│   Application   │
└────────┬────────┘
         │
    ┌────┴────┐
    │         │
    ▼         ▼
┌────────┐ ┌────────┐
│ Master │ │ Replica│
│  (写)   │ │  (读)  │
└────┬───┘ └───▲────┘
     │         │
     └─────────┘
      复制同步
```

## PostgreSQL 主从复制配置

### 1. 主库配置

编辑 `postgresql.conf`:

```conf
# 启用 WAL 归档
wal_level = replica
max_wal_senders = 10
wal_keep_size = 1GB
hot_standby = on

# 复制槽（可选，推荐）
max_replication_slots = 10
```

编辑 `pg_hba.conf`:

```conf
# 允许从库连接
host replication replicator 192.168.1.0/24 md5
```

创建复制用户:

```sql
CREATE USER replicator WITH REPLICATION ENCRYPTED PASSWORD 'your-secure-password';
```

### 2. 从库配置

在从库服务器上：

```bash
# 停止 PostgreSQL
sudo systemctl stop postgresql

# 清空数据目录
rm -rf /var/lib/postgresql/14/main/*

# 从主库复制数据
pg_basebackup -h master-host -D /var/lib/postgresql/14/main -U replicator -P -v -R -X stream -C -S replica_slot

# 启动从库
sudo systemctl start postgresql
```

验证复制状态:

```sql
-- 在主库执行
SELECT * FROM pg_stat_replication;

-- 在从库执行
SELECT * FROM pg_stat_wal_receiver;
```

## Prisma 读写分离配置

### 方案 1: 多数据源配置（推荐）

#### 1. 更新 Prisma Schema

```prisma
// prisma/schema.prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// 注意：Prisma 原生不支持读写分离
// 需要在应用层实现
```

#### 2. 创建数据库连接管理器

创建 `packages/shared-utils/src/database/prisma-replica.service.ts`:

```typescript
import { Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaReplicaService implements OnModuleInit {
  private masterClient: PrismaClient;
  private replicaClients: PrismaClient[];
  private currentReplicaIndex = 0;

  constructor() {
    // 主库连接
    this.masterClient = new PrismaClient({
      datasources: {
        db: {
          url: process.env['DATABASE_URL'],
        },
      },
    });

    // 从库连接（支持多个从库）
    const replicaUrls = (process.env['DATABASE_REPLICA_URLS'] || '').split(',').filter(Boolean);
    this.replicaClients = replicaUrls.map(
      (url) =>
        new PrismaClient({
          datasources: {
            db: { url },
          },
        }),
    );
  }

  async onModuleInit() {
    await this.masterClient.$connect();
    await Promise.all(this.replicaClients.map((client) => client.$connect()));
  }

  /**
   * 获取主库客户端（用于写操作）
   */
  getMaster(): PrismaClient {
    return this.masterClient;
  }

  /**
   * 获取从库客户端（用于读操作）
   * 使用轮询负载均衡
   */
  getReplica(): PrismaClient {
    if (this.replicaClients.length === 0) {
      // 如果没有配置从库，使用主库
      return this.masterClient;
    }

    const client = this.replicaClients[this.currentReplicaIndex];
    this.currentReplicaIndex = (this.currentReplicaIndex + 1) % this.replicaClients.length;
    return client;
  }

  /**
   * 执行写操作（自动使用主库）
   */
  async write<T>(operation: (client: PrismaClient) => Promise<T>): Promise<T> {
    return operation(this.masterClient);
  }

  /**
   * 执行读操作（自动使用从库）
   */
  async read<T>(operation: (client: PrismaClient) => Promise<T>): Promise<T> {
    return operation(this.getReplica());
  }
}
```

#### 3. 在服务中使用

```typescript
import { Injectable } from '@nestjs/common';
import { PrismaReplicaService } from '@inkflow/shared-utils';

@Injectable()
export class PostService {
  constructor(private prismaReplica: PrismaReplicaService) {}

  /**
   * 读操作 - 使用从库
   */
  async findAll() {
    return this.prismaReplica.read((client) =>
      client.post.findMany({
        where: { status: 'PUBLISHED' },
        orderBy: { createdAt: 'desc' },
      }),
    );
  }

  /**
   * 写操作 - 使用主库
   */
  async create(data: CreatePostInput) {
    return this.prismaReplica.write((client) =>
      client.post.create({
        data,
      }),
    );
  }

  /**
   * 需要最新数据的读操作 - 使用主库
   */
  async findByIdForUpdate(id: string) {
    return this.prismaReplica.write((client) =>
      client.post.findUnique({
        where: { id },
      }),
    );
  }
}
```

### 方案 2: PgBouncer 连接池（推荐生产环境）

#### 1. 安装 PgBouncer

```bash
sudo apt-get install pgbouncer
```

#### 2. 配置 PgBouncer

编辑 `/etc/pgbouncer/pgbouncer.ini`:

```ini
[databases]
inkflow_master = host=master-host port=5432 dbname=inkflow_db
inkflow_replica = host=replica-host port=5432 dbname=inkflow_db

[pgbouncer]
listen_addr = 0.0.0.0
listen_port = 6432
auth_type = md5
auth_file = /etc/pgbouncer/userlist.txt
pool_mode = transaction
max_client_conn = 1000
default_pool_size = 25
```

编辑 `/etc/pgbouncer/userlist.txt`:

```
"inkflow_user" "md5hashed_password"
```

#### 3. 应用配置

```bash
# 主库连接（写操作）
DATABASE_URL="postgresql://inkflow_user:password@localhost:6432/inkflow_master"

# 从库连接（读操作）
DATABASE_REPLICA_URLS="postgresql://inkflow_user:password@localhost:6432/inkflow_replica"
```

## 环境变量配置

### 开发环境

```bash
# 单数据库（不使用读写分离）
DATABASE_URL="postgresql://user:pass@localhost:5432/inkflow_db"
```

### 生产环境

```bash
# 主库（写操作）
DATABASE_URL="postgresql://user:pass@master-host:5432/inkflow_db?connection_limit=20"

# 从库（读操作，支持多个，逗号分隔）
DATABASE_REPLICA_URLS="postgresql://user:pass@replica1-host:5432/inkflow_db?connection_limit=50,postgresql://user:pass@replica2-host:5432/inkflow_db?connection_limit=50"

# 启用读写分离
ENABLE_READ_WRITE_SPLITTING=true
```

## Docker Compose 配置

```yaml
version: '3.8'

services:
  postgres-master:
    image: postgres:14
    environment:
      POSTGRES_USER: inkflow_user
      POSTGRES_PASSWORD: inkflow_password
      POSTGRES_DB: inkflow_db
    volumes:
      - postgres-master-data:/var/lib/postgresql/data
      - ./docker/postgres/master/postgresql.conf:/etc/postgresql/postgresql.conf
    command: postgres -c config_file=/etc/postgresql/postgresql.conf
    ports:
      - "5432:5432"

  postgres-replica:
    image: postgres:14
    environment:
      POSTGRES_USER: inkflow_user
      POSTGRES_PASSWORD: inkflow_password
      PGUSER: replicator
      PGPASSWORD: replicator_password
    volumes:
      - postgres-replica-data:/var/lib/postgresql/data
    command: |
      bash -c "
      until pg_basebackup -h postgres-master -D /var/lib/postgresql/data -U replicator -v -P -R -X stream -C -S replica_slot; do
        echo 'Waiting for master to be ready...'
        sleep 5
      done
      postgres
      "
    depends_on:
      - postgres-master
    ports:
      - "5433:5432"

volumes:
  postgres-master-data:
  postgres-replica-data:
```

## 监控和维护

### 1. 监控复制延迟

```sql
-- 在主库执行
SELECT 
  client_addr,
  state,
  sent_lsn,
  write_lsn,
  flush_lsn,
  replay_lsn,
  sync_state,
  pg_wal_lsn_diff(sent_lsn, replay_lsn) AS replication_lag_bytes
FROM pg_stat_replication;
```

### 2. 告警规则

```yaml
alerts:
  - name: ReplicationLag
    condition: replication_lag > 100MB
    severity: warning
    
  - name: ReplicationBroken
    condition: replica_state != 'streaming'
    severity: critical
```

### 3. 健康检查

```typescript
async checkReplicationHealth() {
  const master = await this.prismaReplica.getMaster().$queryRaw`
    SELECT COUNT(*) as replica_count 
    FROM pg_stat_replication 
    WHERE state = 'streaming'
  `;
  
  if (master[0].replica_count === 0) {
    throw new Error('No active replicas');
  }
}
```

## 最佳实践

### 1. 读写操作分类

**写操作（使用主库）**:
- INSERT、UPDATE、DELETE
- 需要最新数据的 SELECT
- 事务操作
- 关键业务查询

**读操作（使用从库）**:
- 列表查询
- 统计查询
- 报表生成
- 搜索功能
- 非实时数据展示

### 2. 处理复制延迟

```typescript
// 写入后立即读取 - 使用主库
async createAndReturn(data: any) {
  const created = await this.prismaReplica.write((client) =>
    client.post.create({ data }),
  );
  
  // 立即读取刚创建的数据 - 也使用主库
  return this.prismaReplica.write((client) =>
    client.post.findUnique({ where: { id: created.id } }),
  );
}

// 延迟读取 - 可以使用从库
async listRecent() {
  return this.prismaReplica.read((client) =>
    client.post.findMany({
      orderBy: { createdAt: 'desc' },
      take: 10,
    }),
  );
}
```

### 3. 故障转移

```typescript
async executeWithFailover<T>(
  operation: (client: PrismaClient) => Promise<T>,
  useReplica = true,
): Promise<T> {
  try {
    if (useReplica) {
      return await this.prismaReplica.read(operation);
    }
    return await this.prismaReplica.write(operation);
  } catch (error) {
    // 从库失败，回退到主库
    if (useReplica) {
      console.warn('Replica failed, falling back to master');
      return await this.prismaReplica.write(operation);
    }
    throw error;
  }
}
```

### 4. 连接池配置

```bash
# 主库：较少连接（主要处理写操作）
DATABASE_URL="postgresql://user:pass@master:5432/db?connection_limit=20&pool_timeout=20"

# 从库：更多连接（处理大量读操作）
DATABASE_REPLICA_URLS="postgresql://user:pass@replica:5432/db?connection_limit=50&pool_timeout=20"
```

## 性能优化

### 1. 读写比例

- 典型博客系统：读写比 = 90:10
- 建议配置：1 主库 + 2-3 从库

### 2. 缓存策略

结合 Redis 缓存减少数据库压力：

```typescript
async findById(id: string) {
  // 1. 尝试从缓存读取
  const cached = await this.redis.get(`post:${id}`);
  if (cached) return JSON.parse(cached);
  
  // 2. 从从库读取
  const post = await this.prismaReplica.read((client) =>
    client.post.findUnique({ where: { id } }),
  );
  
  // 3. 写入缓存
  await this.redis.setex(`post:${id}`, 3600, JSON.stringify(post));
  
  return post;
}
```

### 3. 批量操作

```typescript
// 批量读取 - 使用从库
async findByIds(ids: string[]) {
  return this.prismaReplica.read((client) =>
    client.post.findMany({
      where: { id: { in: ids } },
    }),
  );
}
```

## 故障排查

### 问题 1: 复制延迟过大

**原因**:
- 主库写入压力大
- 网络带宽不足
- 从库硬件性能差

**解决方案**:
- 增加从库数量
- 优化写入操作
- 升级网络带宽
- 使用 SSD 存储

### 问题 2: 从库数据不一致

**原因**:
- 复制中断
- 配置错误

**解决方案**:
```bash
# 重新同步从库
pg_basebackup -h master-host -D /var/lib/postgresql/14/main -U replicator -P -v -R -X stream -C -S replica_slot
```

### 问题 3: 连接池耗尽

**解决方案**:
- 增加连接池大小
- 使用 PgBouncer
- 优化查询效率

## 相关文档

- [数据库性能优化](./DATABASE_PERFORMANCE_OPTIMIZATION.md)
- [系统架构文档](./ARCHITECTURE.md)
- [生产部署指南](./PRODUCTION_DEPLOYMENT_GUIDE.md)
- [PostgreSQL 复制文档](https://www.postgresql.org/docs/current/high-availability.html)

## 下一步

1. 在测试环境配置主从复制
2. 实现 PrismaReplicaService
3. 更新服务代码使用读写分离
4. 配置监控和告警
5. 性能测试和优化
6. 生产环境部署
