# 🚀 AnalyEdge：基于 Cloudflare + Hono + D1 的网页访客统计服务

一个完全免费、轻量级的网页访客统计服务，基于 Cloudflare Workers + D1 数据库实现。

## 🛠️ 技术栈

- **运行时**: Cloudflare Workers (Edge Runtime)
- **框架**: Hono (轻量级 Web 框架)
- **数据库**: Cloudflare D1 (SQLite 兼容)
- **部署工具**: Wrangler CLI (官方命令行工具)
- **语言**: TypeScript + JavaScript

## ✨ 特性

- ⚡ **极速响应**：基于 Cloudflare Workers 全球边缘网络
- 🔒 **隐私保护**：无 Cookie 追踪，仅记录必要统计信息
- 💰 **完全免费**：基于 Cloudflare 免费套餐
- 🎯 **轻量集成**：仅需一行代码即可集成
- 📊 **实时统计**：支持 PV（页面访问量）和 UV（独立访客）统计
- 🌐 **多站点支持**：自动识别和管理不同域名

## 🚀 部署指南

### 📋 部署架构

- **平台**: Cloudflare Workers + D1 数据库
- **部署工具**: Wrangler CLI (官方命令行工具)
- **运行时**: Edge Runtime (全球边缘节点)
- **数据库**: Cloudflare D1 (SQLite 兼容)

### 🛠️ 环境准备

#### 1. 安装 Wrangler CLI

```bash
# 全局安装 Wrangler (推荐)
npm install -g wrangler

# 或使用 npx (无需全局安装)
npx wrangler --version
```

#### 2. 安装项目依赖

```bash
# 克隆项目后安装依赖
npm install
```

#### 3. Cloudflare 账户认证

```bash
# 浏览器授权登录 (推荐)
npx wrangler login

```

> 💡 首次使用需要在浏览器中完成 Cloudflare 账户授权

### 🗄️ 数据库配置

#### 1. 创建 D1 数据库

```bash
# 创建名为 analyedge_analytics 的 D1 数据库
npx wrangler d1 create analyedge_analytics
```

**成功输出示例：**
```bash
✅ Successfully created DB analyedge_analytics

Add the following to your wrangler.toml to connect to it from a Worker:

[[d1_databases]]
binding = "DB" # available in your Worker on env.DB
database_name = "analyedge_analytics"
database_id = "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
```

> 📝 **重要**: 请保存输出中的 `database_id`，下一步需要用到

#### 2. 配置数据库绑定

编辑 `wrangler.toml` 文件，将上一步获得的 `database_id` 替换到配置中：

```toml
name = "analyedge"
main = "src/index.ts"
compatibility_date = "2024-12-01"

# D1 数据库配置
[[d1_databases]]
binding = "DB" # 在代码中通过 env.DB 访问
database_name = "analyedge_analytics"
database_id = "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"  # 替换为实际的 database_id
```

> ⚠️ **注意**: 请确保 `database_id` 与创建数据库时返回的 ID 完全一致

#### 3. 初始化数据库表结构

```bash
# 在远程数据库中创建表结构
npm run initSql

# 或直接使用 wrangler 命令
npx wrangler d1 execute analyedge_analytics --file=./schema.sql --remote
```

### 🚀 部署到生产环境

#### 使用 npm 脚本部署 (推荐)

```bash
npm run deploy
```

#### 或直接使用 Wrangler CLI

```bash
npx wrangler deploy
```

**成功部署输出示例：**
```bash
 ⛅️ wrangler 3.114.12
---------------------

Your worker has access to the following bindings:
- D1 Databases:
  - DB: analyedge_analytics (xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx)

Total Upload: 52.34 KiB / gzip: 13.45 KiB
Uploaded analyedge (1.24 sec)
Published analyedge (3.87 sec)
  https://analyedge.your-subdomain.workers.dev
Current Deployment ID: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
```

> 🎉 **部署成功！** 您的 AnalyEdge 服务现已在全球边缘节点上运行



## 🚀 快速开始

部署完成后，访问您的 Worker 地址即可看到美观的管理界面，包含完整的使用说明和实时测试功能。

### 1. 引入脚本

在 HTML 的 `</body>` 标签前添加以下代码：

```html
<!-- 基础集成 -->
<script defer src="https://your-worker-domain.workers.dev/js/index.min.js"></script>

<!-- 自定义配置 -->
<script defer
  src="https://your-worker-domain.workers.dev/js/index.min.js"
  data-base-url="https://your-worker-domain.workers.dev"
  data-page-pv-id="page_pv"
  data-page-uv-id="page_uv">
</script>
```

### 2. 显示统计数据

在需要显示统计的位置添加以下元素：

```html
本页访问人次: <span id="page_pv"></span>
本页访问人数: <span id="page_uv"></span>
```

### 3. 配置参数

| 参数 | 默认值 | 说明 |
|------|--------|------|
| `data-base-url` | 当前域名 | API 服务地址 |
| `data-page-pv-id` | `page_pv` | PV 显示元素的 ID |
| `data-page-uv-id` | `page_uv` | UV 显示元素的 ID |

## 📊 API 接口

### 访问统计 API
```
POST /api/visit
Content-Type: application/json

{
  "hostname": "example.com",
  "url": "/page-path",
  "referrer": "https://google.com",
  "pv": true,
  "uv": true
}
```

### 健康检查 API
```
GET /api/health
```

## 🎨 管理界面

部署后访问根路径即可看到：
- 📋 完整的集成说明
- 🧪 实时 API 测试功能
- 📊 当前页面统计展示
- 🔗 快速复制集成代码

## 📁 项目结构

```
analyedge/
├── README.md              # 📚 完整的项目文档
├── LICENSE                # 📄 MIT许可证
├── package.json           # 📦 项目配置和依赖
├── wrangler.toml          # ⚙️ Cloudflare Workers配置
├── tsconfig.json          # 🔧 TypeScript配置
├── schema.sql             # 🗄️ 数据库表结构
└── src/                   # 💻 源代码目录
    ├── index.ts           # 🚀 主入口文件
    ├── types/             # 📝 TypeScript 类型定义
    │   └── index.ts       # 🔧 统一类型定义
    ├── services/          # 🛠️ 业务服务层
    │   ├── database.ts    # 🗄️ 数据库操作服务
    │   ├── analytics.ts   # 📊 访问统计业务逻辑
    │   └── javascript.ts  # 📜 JS文件生成服务
    ├── routes/            # 🛣️ 路由定义
    │   └── index.ts       # 🚦 应用路由配置
    └── lib/               # 📚 工具库
        ├── util.ts        # 🔧 URL处理工具
        └── homepage.ts    # 🎨 管理界面生成器
```

### 🔄 动态资源

- **JS脚本**：通过 `/js/index.min.js` 路由动态生成，自动适配当前域名
- **管理界面**：通过 `/` 路由动态生成，包含实时配置和测试功能

## 🔧 本地开发

### 快速启动

```bash
# 1. 初始化本地数据库 (首次运行)
npm run initSqlLocal

# 2. 启动本地开发服务器
npm run dev
# 或
npm run start

# 3. 访问本地服务
# 浏览器打开: http://localhost:8787
```


## 🎨 自定义

你可以修改以下文件来自定义服务：

- `src/lib/homepage.ts` - 管理界面样式和内容
- `src/routes/index.ts` - 路由定义和配置
- `src/services/analytics.ts` - 访问统计业务逻辑
- `src/services/database.ts` - 数据库操作方法
- `src/services/javascript.ts` - 客户端脚本生成
- `schema.sql` - 数据库结构

## 📄 许可证

MIT License
