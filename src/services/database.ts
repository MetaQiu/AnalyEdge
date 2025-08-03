import type { Website, VisitStats } from '../types';

export class DatabaseService {
  constructor(private db: D1Database) {}

  /**
   * 执行 SQL 插入操作并返回插入的 ID
   */
  async insertAndReturnId(sql: string, params: unknown[] = []): Promise<number> {
    try {
      let stmt = this.db.prepare(sql);
      if (params.length > 0) {
        stmt = stmt.bind(...params);
      }
      
      const { success } = await stmt.run();
      if (!success) {
        throw new Error('Insert operation failed');
      }

      const lastInsertId = await this.db
        .prepare('SELECT last_insert_rowid() as lastInsertId')
        .first('lastInsertId');
      
      if (lastInsertId === null) {
        throw new Error('Failed to get last insert ID');
      }
      
      return Number(lastInsertId);
    } catch (error) {
      console.error('Database insert error:', error);
      throw error;
    }
  }

  /**
   * 执行 SQL 插入操作
   */
  async insert(sql: string, params: unknown[] = []): Promise<boolean> {
    try {
      let stmt = this.db.prepare(sql);
      if (params.length > 0) {
        stmt = stmt.bind(...params);
      }
      
      const { success } = await stmt.run();
      if (!success) {
        throw new Error('Insert operation failed');
      }
      
      return true;
    } catch (error) {
      console.error('Database insert error:', error);
      throw error;
    }
  }

  /**
   * 根据域名查找网站
   */
  async findWebsiteByDomain(domain: string): Promise<Website | null> {
    try {
      const result = await this.db
        .prepare('SELECT id, name, domain FROM websites WHERE domain = ?')
        .bind(domain)
        .first();
      
      return result as Website | null;
    } catch (error) {
      console.error('Database query error:', error);
      throw error;
    }
  }

  /**
   * 创建新网站记录
   */
  async createWebsite(name: string, domain: string): Promise<number> {
    const sql = 'INSERT INTO websites (name, domain) VALUES (?, ?)';
    return this.insertAndReturnId(sql, [name, domain]);
  }

  /**
   * 记录访客信息
   */
  async recordVisitor(
    websiteId: number,
    urlPath: string,
    referrerDomain: string,
    referrerPath: string,
    visitorIp: string
  ): Promise<boolean> {
    const sql = `
      INSERT INTO page_visits
      (website_id, url_path, referrer_domain, referrer_path, visitor_ip)
      VALUES (?, ?, ?, ?, ?)
    `;
    return this.insert(sql, [websiteId, urlPath, referrerDomain, referrerPath, visitorIp]);
  }

  /**
   * 获取页面访问量 (PV)
   */
  async getPageViews(websiteId: number, urlPath: string): Promise<number> {
    try {
      const result = await this.db
        .prepare('SELECT COUNT(*) AS total FROM page_visits WHERE website_id = ? AND url_path = ?')
        .bind(websiteId, urlPath)
        .first('total');
      
      return Number(result) || 0;
    } catch (error) {
      console.error('Database query error:', error);
      throw error;
    }
  }

  /**
   * 获取独立访客数 (UV)
   */
  async getUniqueVisitors(websiteId: number, urlPath: string): Promise<number> {
    try {
      const sql = `
        SELECT COUNT(*) AS total FROM (
          SELECT DISTINCT visitor_ip
          FROM page_visits
          WHERE website_id = ? AND url_path = ?
        ) t
      `;
      const result = await this.db
        .prepare(sql)
        .bind(websiteId, urlPath)
        .first('total');
      
      return Number(result) || 0;
    } catch (error) {
      console.error('Database query error:', error);
      throw error;
    }
  }

  /**
   * 获取访问统计数据
   */
  async getVisitStats(websiteId: number, urlPath: string, needPv: boolean, needUv: boolean): Promise<VisitStats> {
    const stats: VisitStats = {};
    
    if (needPv) {
      stats.pv = await this.getPageViews(websiteId, urlPath);
    }
    
    if (needUv) {
      stats.uv = await this.getUniqueVisitors(websiteId, urlPath);
    }
    
    return stats;
  }
}
