import { DatabaseService } from './database';
import { checkUrl, getUrlData } from '../lib/util';
import type { VisitRequest, VisitStats, ApiResponse } from '../types';

export class AnalyticsService {
  constructor(private dbService: DatabaseService) {}

  /**
   * 处理访问统计请求
   */
  async processVisit(request: VisitRequest, visitorIp: string): Promise<ApiResponse<VisitStats>> {
    try {
      const {
        hostname = 'localhost',
        url: urlPath = '/',
        referrer = '',
        pv = false,
        uv = false
      } = request;

      // 解析 referrer 信息
      const { referrerDomain, referrerPath } = this.parseReferrer(referrer);

      // 获取或创建网站记录
      const websiteId = await this.getOrCreateWebsite(hostname);

      // 记录访客信息
      await this.dbService.recordVisitor(
        websiteId,
        urlPath,
        referrerDomain,
        referrerPath,
        visitorIp
      );

      // 获取统计数据
      const stats = await this.dbService.getVisitStats(websiteId, urlPath, pv, uv);

      return {
        ret: 'OK',
        data: stats
      };
    } catch (error) {
      console.error('Analytics service error:', error);
      return {
        ret: 'ERROR',
        data: null,
        message: 'Internal server error'
      };
    }
  }

  /**
   * 解析 referrer 信息
   */
  private parseReferrer(referrer: string): { referrerDomain: string; referrerPath: string } {
    if (!referrer || !checkUrl(referrer)) {
      return { referrerDomain: '', referrerPath: '' };
    }

    try {
      const referrerData = getUrlData(referrer);
      return {
        referrerDomain: referrerData.hostname,
        referrerPath: referrerData.pathname
      };
    } catch (error) {
      console.error('Failed to parse referrer:', error);
      return { referrerDomain: '', referrerPath: '' };
    }
  }

  /**
   * 获取或创建网站记录
   */
  private async getOrCreateWebsite(hostname: string): Promise<number> {
    // 尝试查找现有网站
    const existingWebsite = await this.dbService.findWebsiteByDomain(hostname);
    
    if (existingWebsite) {
      return existingWebsite.id;
    }

    // 创建新网站记录
    const websiteName = hostname.split('.').join('_');
    return this.dbService.createWebsite(websiteName, hostname);
  }

  /**
   * 获取访客 IP 地址
   */
  static getVisitorIp(request: any): string {
    // 优先使用 Cloudflare 提供的真实 IP
    return request.header('CF-Connecting-IP') || 
           request.header('X-Forwarded-For')?.split(',')[0]?.trim() ||
           request.header('X-Real-IP') ||
           '127.0.0.1';
  }
}
