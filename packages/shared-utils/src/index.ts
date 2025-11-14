// Authentication utilities
export * from './auth';

// Validation utilities
export * from './validation';

// Rate limiting
export * from './rate-limit/rate-limiter.service';

// Two-factor authentication
export * from './two-factor/two-factor.service';

// Guards
export { RateLimitGuard } from './guards/rate-limit.guard';
export { PermissionGuard } from './guards/permission.guard';
export { TwoFactorGuard } from './guards/two-factor.guard';
export { RolesGuard } from './guards/roles.guard';

// Decorators
export { RequirePermissions, RequireRoles, PERMISSIONS_KEY, ROLES_KEY } from './decorators/permissions.decorator';
export { RateLimit, RATE_LIMIT_KEY } from './decorators/rate-limit.decorator';
export { RequireTwoFactor, TWO_FACTOR_KEY } from './decorators/two-factor.decorator';

// Cache utilities
export * from './cache/redis-cache.service';
export * from './cache/redis-cache.module';
export * from './cache/cache-keys';

// DataLoader utilities
export * from './dataloader/base-dataloader.service';

// Tracing utilities (APM)
export * from './tracing/apm-tracer';

// Monitoring utilities
export * from './monitoring/metrics.service';
export * from './monitoring/alert.service';
export * from './monitoring/health-check.service';

// Logging utilities
export * from './logging/structured-logger';

// Email utilities
export { SharedEmailService } from './email/shared-email.service';
export { SharedEmailModule } from './email/shared-email.module';
export { EmailTemplateService } from './email/email-template.service';
export * from './email/email.types';

// Config utilities
export { ServiceRegistry } from './config/service-registry';
export type { ServiceEndpoint } from './config/service-registry';

// Database utilities
export { createPrismaService } from './database/base-prisma.service';
export * from './database/cache-sync.service';

// Error handling
export * from './errors';

// Apollo Client utilities
export * from './apollo';

// Environment validation
export * from './env-validator';

// GraphQL utilities
export * from './graphql/pagination-helper';
export * from './graphql/batch-operations';