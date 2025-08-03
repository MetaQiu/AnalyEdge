import { Hono } from 'hono';
import { cors } from 'hono/cors';

import { getHomePage } from '../lib/homepage';
import { DatabaseService } from '../services/database';
import { AnalyticsService } from '../services/analytics';
import { JavaScriptService } from '../services/javascript';
import type { Bindings, VisitRequest, HealthResponse } from '../types';

export function createRoutes() {
  const app = new Hono<{ Bindings: Bindings }>();

  // 主页路由 - 返回 AnalyEdge 展示页面
  app.get('/', (c) => {
    const currentUrl = new URL(c.req.url);
    const baseUrl = `${currentUrl.protocol}//${currentUrl.host}`;
    return c.html(getHomePage(baseUrl));
  });

  // 健康检查端点
  app.get('/api/health', (c) => {
    const response: HealthResponse = {
      status: 'healthy',
      service: 'AnalyEdge',
      version: '1.0.0',
      timestamp: new Date().toISOString()
    };
    return c.json(response);
  });

  // 标准版 JS 文件服务
  app.get('/js/index.js', (c) => {
    const currentUrl = new URL(c.req.url);
    const baseUrl = `${currentUrl.protocol}//${currentUrl.host}`;
    
    const jsContent = JavaScriptService.generateStandardScript(baseUrl);
    const headers = JavaScriptService.getJavaScriptHeaders(false);
    
    // 设置响应头
    Object.entries(headers).forEach(([key, value]) => {
      c.header(key, value);
    });
    
    return c.text(jsContent);
  });

  // 压缩版 JS 文件服务
  app.get('/js/index.min.js', (c) => {
    const currentUrl = new URL(c.req.url);
    const baseUrl = `${currentUrl.protocol}//${currentUrl.host}`;
    
    const jsContent = JavaScriptService.generateMinifiedScript(baseUrl);
    const headers = JavaScriptService.getJavaScriptHeaders(true);
    
    // 设置响应头
    Object.entries(headers).forEach(([key, value]) => {
      c.header(key, value);
    });
    
    return c.text(jsContent);
  });

  // API 路由 CORS 配置
  app.use('/api/*', cors());

  // 访问统计 API
  app.post('/api/visit', async (c) => {
    try {
      // 获取请求数据
      const body = await c.req.json() as VisitRequest;
      const visitorIp = AnalyticsService.getVisitorIp(c.req);

      // 初始化服务
      const dbService = new DatabaseService(c.env.DB);
      const analyticsService = new AnalyticsService(dbService);

      // 处理访问统计
      const result = await analyticsService.processVisit(body, visitorIp);
      
      return c.json(result);
    } catch (error) {
      console.error('Visit API error:', error);
      return c.json({
        ret: 'ERROR',
        data: null,
        message: 'Internal server error'
      });
    }
  });

  // 错误处理
  app.onError((err, c) => {
    console.error('Application error:', err);
    return c.json({
      ret: 'ERROR',
      data: null,
      message: 'Internal server error'
    }, 500);
  });

  // 404 处理
  app.notFound((c) => {
    return c.json({
      ret: 'ERROR',
      data: null,
      message: 'Not found'
    }, 404);
  });

  return app;
}
