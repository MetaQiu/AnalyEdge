// 应用绑定类型
export type Bindings = {
  DB: D1Database;
};

// API 响应类型
export interface ApiResponse<T = any> {
  ret: 'OK' | 'ERROR';
  data: T | null;
  message?: string;
}

// 访问请求类型
export interface VisitRequest {
  hostname: string;
  url: string;
  referrer?: string;
  pv?: boolean;
  uv?: boolean;
}

// 访问统计数据类型
export interface VisitStats {
  pv?: number;
  uv?: number;
}

// 网站信息类型
export interface Website {
  id: number;
  name: string;
  domain: string;
}

// URL 解析结果类型
export interface UrlData {
  pathname: string;
  hostname: string;
}

// 健康检查响应类型
export interface HealthResponse {
  status: string;
  service: string;
  version: string;
  timestamp: string;
}
