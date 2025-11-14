/**
 * 服务注册表
 * 统一管理所有微服务的 URL 和配置
 */

export interface ServiceEndpoint {
  name: string;
  url: string;
  healthCheck?: string;
  timeout?: number;
}

export class ServiceRegistry {
  private static services: Map<string, ServiceEndpoint> = new Map();
  private static initialized = false;

  /**
   * 注册服务
   */
  static register(service: ServiceEndpoint): void {
    this.services.set(service.name, service);
  }

  /**
   * 获取服务配置
   */
  static get(name: string): ServiceEndpoint {
    const service = this.services.get(name);
    if (!service) {
      throw new Error(`服务 ${name} 未在注册表中找到`);
    }
    return service;
  }

  /**
   * 获取服务 URL
   */
  static getUrl(name: string): string {
    return this.get(name).url;
  }

  /**
   * 检查服务是否已注册
   */
  static has(name: string): boolean {
    return this.services.has(name);
  }

  /**
   * 获取所有已注册的服务
   */
  static getAll(): ServiceEndpoint[] {
    return Array.from(this.services.values());
  }

  /**
   * 初始化服务注册表
   * 从环境变量读取服务配置
   */
  static initialize(): void {
    if (this.initialized) {
      return;
    }

    // Gateway
    this.register({
      name: 'gateway',
      url: process.env['GATEWAY_URL'] || 'http://gateway:4000',
      healthCheck: '/health',
      timeout: 5000,
    });

    // Auth Service
    this.register({
      name: 'auth',
      url: process.env['AUTH_SERVICE_URL'] || 'http://auth-service:4001',
      healthCheck: '/health',
      timeout: 5000,
    });

    // Content Service
    this.register({
      name: 'content',
      url: process.env['CONTENT_SERVICE_URL'] || 'http://content-service:4002',
      healthCheck: '/health',
      timeout: 5000,
    });

    // Config Service
    this.register({
      name: 'config',
      url: process.env['CONFIG_SERVICE_URL'] || 'http://config-service:4003',
      healthCheck: '/health',
      timeout: 5000,
    });

    // Media Service
    this.register({
      name: 'media',
      url: process.env['MEDIA_SERVICE_URL'] || 'http://media-service:4004',
      healthCheck: '/health',
      timeout: 5000,
    });

    // Monetization Service
    this.register({
      name: 'monetization',
      url: process.env['MONETIZATION_SERVICE_URL'] || 'http://monetization-service:4005',
      healthCheck: '/health',
      timeout: 5000,
    });

    // Frontend URLs
    this.register({
      name: 'theme-client',
      url: process.env['FRONTEND_URL'] || 'http://localhost:3000',
    });

    this.register({
      name: 'admin-client',
      url: process.env['ADMIN_URL'] || 'http://localhost:3001',
    });

    this.initialized = true;
  }

  /**
   * 重置注册表（主要用于测试）
   */
  static reset(): void {
    this.services.clear();
    this.initialized = false;
  }
}

// 自动初始化
ServiceRegistry.initialize();
