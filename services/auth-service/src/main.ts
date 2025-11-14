import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import {
  createServiceEnvValidator,
  getDatabaseEnvRules,
  getJWTEnvRules,
  createLogger,
} from '@inkflow/shared-utils';

// 创建日志实例
const logger = createLogger('auth-service');

async function bootstrap() {
  try {
    // 验证环境变量
    const envValidator = createServiceEnvValidator('auth-service');
    envValidator.addRules([
      ...getDatabaseEnvRules('AUTH'),
      ...getJWTEnvRules(),
      {
        key: 'AUTH_SERVICE_PORT',
        required: false,
        type: 'number',
      },
    ]);
    envValidator.validateOrThrow();

    const app = await NestFactory.create(AppModule, {
      logger: false, // 使用自定义日志
    });

    // 启用全局验证管道
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );

    // 配置 CORS
    app.enableCors({
      origin: process.env['CORS_ORIGIN']?.split(',') || '*',
      credentials: true,
    });

    const port = process.env['AUTH_SERVICE_PORT'] || 4001;
    await app.listen(port);

    logger.info('Auth Service started', {
      port,
      environment: process.env['NODE_ENV'],
      graphqlEndpoint: `http://localhost:${port}/graphql`,
    });
  } catch (error) {
    logger.error('Failed to start Auth Service', error as Error);
    process.exit(1);
  }
}

bootstrap();




 
