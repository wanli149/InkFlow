import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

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

  const port = process.env['MONETIZATION_SERVICE_PORT'] || 4005;
  await app.listen(port);
  
  console.log(`🚀 Monetization Service is running on: http://localhost:${port}/graphql`);
}

bootstrap();


