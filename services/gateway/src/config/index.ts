import { SubgraphConfig } from '@inkflow/shared-types';

interface Config {
  port: number;
  nodeEnv: string;
  cors: {
    origin: string[];
  };
  jwt: {
    accessSecret: string;
    refreshSecret: string;
  };
  rateLimit: {
    windowMs: number;
    maxRequests: number;
  };
  subgraphs: SubgraphConfig[];
  apollo: {
    introspection: boolean;
    playground: boolean;
  };
}

export const config: Config = {
  port: parseInt(process.env['GATEWAY_PORT'] || '4000', 10),
  nodeEnv: process.env['NODE_ENV'] || 'development',
  
  cors: {
    origin: (process.env['CORS_ORIGIN'] || 'http://localhost:3000,http://localhost:3001')
      .split(',')
      .map(origin => origin.trim()),
  },
  
  jwt: {
    accessSecret: process.env['JWT_ACCESS_SECRET'] || 'your-super-secret-jwt-access-key-change-in-production',
    refreshSecret: process.env['JWT_REFRESH_SECRET'] || 'your-super-secret-jwt-refresh-key-change-in-production',
  },
  
  rateLimit: {
    windowMs: parseInt(process.env['RATE_LIMIT_WINDOW_MS'] || '900000', 10), // 15 分钟
    maxRequests: parseInt(process.env['RATE_LIMIT_MAX_REQUESTS'] || '100', 10),
  },
  
  subgraphs: [
    {
      name: 'auth',
      url: process.env['AUTH_SERVICE_URL'] || 'http://localhost:4001/graphql',
    },
    {
      name: 'content',
      url: process.env['CONTENT_SERVICE_URL'] || 'http://localhost:4002/graphql',
    },
    {
      name: 'media',
      url: process.env['MEDIA_SERVICE_URL'] || 'http://localhost:4003/graphql',
    },
    {
      name: 'config',
      url: process.env['CONFIG_SERVICE_URL'] || 'http://localhost:4004/graphql',
    },
    {
      name: 'monetization',
      url: process.env['MONETIZATION_SERVICE_URL'] || 'http://localhost:4005/graphql',
    },
  ],
  
  apollo: {
    introspection: process.env['NODE_ENV'] !== 'production',
    playground: process.env['NODE_ENV'] !== 'production',
  },
};