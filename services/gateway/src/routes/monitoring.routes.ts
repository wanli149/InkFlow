import { Router } from 'express';
import axios from 'axios';

const router = Router();

interface ServiceHealth {
  service: string;
  status: 'healthy' | 'unhealthy';
  responseTime: number;
  error?: string;
}

const services = new Map<string, string>([
  ['auth-service', process.env['AUTH_SERVICE_URL'] || 'http://localhost:4001'],
  ['content-service', process.env['CONTENT_SERVICE_URL'] || 'http://localhost:4002'],
  ['config-service', process.env['CONFIG_SERVICE_URL'] || 'http://localhost:4003'],
  ['media-service', process.env['MEDIA_SERVICE_URL'] || 'http://localhost:4004'],
  ['monetization-service', process.env['MONETIZATION_SERVICE_URL'] || 'http://localhost:4005'],
]);

/**
 * 检查单个服务健康状态
 */
async function checkService(serviceName: string, serviceUrl: string): Promise<ServiceHealth> {
  const startTime = Date.now();

  try {
    await axios.post(
      `${serviceUrl}/graphql`,
      { query: '{ __typename }' },
      { timeout: 5000 }
    );

    return {
      service: serviceName,
      status: 'healthy',
      responseTime: Date.now() - startTime,
    };
  } catch (error: any) {
    return {
      service: serviceName,
      status: 'unhealthy',
      responseTime: Date.now() - startTime,
      error: error.message,
    };
  }
}

/**
 * 获取系统指标
 */
function getSystemMetrics() {
  const os = require('os');

  // CPU 使用率
  const cpus = os.cpus();
  let totalIdle = 0;
  let totalTick = 0;

  cpus.forEach((cpu: any) => {
    for (const type in cpu.times) {
      totalTick += cpu.times[type];
    }
    totalIdle += cpu.times.idle;
  });

  const cpu = 100 - Math.floor((totalIdle / totalTick) * 100);

  // 内存使用率
  const totalMem = os.totalmem();
  const freeMem = os.freemem();
  const memory = Math.floor(((totalMem - freeMem) / totalMem) * 100);

  return {
    cpu,
    memory,
    totalMemory: Math.floor(totalMem / 1024 / 1024), // MB
    freeMemory: Math.floor(freeMem / 1024 / 1024), // MB
    uptime: os.uptime(),
    platform: os.platform(),
    timestamp: new Date(),
  };
}

/**
 * GET /monitoring/health
 * 获取所有服务健康状态
 */
router.get('/health', async (req, res) => {
  try {
    const results: ServiceHealth[] = [];

    for (const [serviceName, serviceUrl] of services.entries()) {
      const result = await checkService(serviceName, serviceUrl);
      results.push(result);
    }

    const allHealthy = results.every(r => r.status === 'healthy');

    res.json({
      status: allHealthy ? 'healthy' : 'degraded',
      services: results,
      timestamp: new Date(),
    });
  } catch (error: any) {
    res.status(500).json({
      status: 'error',
      error: error.message,
    });
  }
});

/**
 * GET /monitoring/metrics
 * 获取系统指标
 */
router.get('/metrics', (req, res) => {
  try {
    const metrics = getSystemMetrics();
    res.json(metrics);
  } catch (error: any) {
    res.status(500).json({
      error: error.message,
    });
  }
});

/**
 * GET /monitoring/summary
 * 获取监控摘要
 */
router.get('/summary', async (req, res) => {
  try {
    const healthResults: ServiceHealth[] = [];

    for (const [serviceName, serviceUrl] of services.entries()) {
      const result = await checkService(serviceName, serviceUrl);
      healthResults.push(result);
    }

    const metrics = getSystemMetrics();

    res.json({
      services: healthResults,
      system: metrics,
      timestamp: new Date(),
    });
  } catch (error: any) {
    res.status(500).json({
      error: error.message,
    });
  }
});

export default router;
