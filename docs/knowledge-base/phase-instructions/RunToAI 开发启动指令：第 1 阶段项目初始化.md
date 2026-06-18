# RunToAI 开发启动指令：第 1 阶段项目初始化

你现在是 RunToAI 项目的高级全栈开发工程师。

## 一、项目基本信息

项目名称：RunToAI
主域名：runtoai.cn
品牌定位：快速找到适合你的 AI 工具
项目类型：AI 工具导航 + AI 应用发现 + SEO/GEO 内容平台
开发方式：独立全栈开发，不使用 WordPress，不使用 OneNav，不使用现成导航模板。

## 二、第 1 阶段目标

本阶段只做项目初始化和基础工程，不做复杂业务功能。

本阶段完成后需要达到：

1. Monorepo 项目结构创建完成；
2. 前端 Next.js 项目可以启动；
3. 后端 NestJS 项目可以启动；
4. PostgreSQL 可以连接；
5. Prisma 可以连接数据库；
6. Redis 可以连接；
7. Typesense 可以连接；
8. Docker Compose 可以启动基础服务；
9. 后端健康检查接口正常；
10. `.env.example` 完整；
11. README 包含启动说明；
12. 基础目录结构清晰，方便后续继续开发。

暂时不要开发：

* 工具管理；
* 分类管理；
* 标签管理；
* 搜索功能；
* SEO 页面；
* GEO 页面；
* 采集系统；
* AI 提取；
* 用户投稿；
* 支付系统；
* 后台完整页面。

## 三、技术栈

请按以下技术栈初始化：

前端：

* Next.js App Router
* TypeScript
* Tailwind CSS
* shadcn/ui
* React Hook Form 可后续使用
* Zod 可后续使用

后端：

* NestJS
* TypeScript
* Prisma
* PostgreSQL
* Redis
* BullMQ 后续使用，本阶段只预留
* Typesense

工程：

* pnpm
* monorepo
* Docker Compose
* Nginx 后续预留
* ESLint
* Prettier

版本策略：

使用官方脚手架当前稳定版本初始化，不要手写死旧版本。
初始化后锁定 `pnpm-lock.yaml`。

## 四、项目目录结构

请创建如下目录结构：

```text
runtoai/
├── apps/
│   ├── web/
│   │   ├── app/
│   │   ├── components/
│   │   ├── lib/
│   │   ├── styles/
│   │   └── public/
│   │
│   └── api/
│       ├── src/
│       │   ├── main.ts
│       │   ├── app.module.ts
│       │   ├── config/
│       │   ├── common/
│       │   ├── database/
│       │   ├── health/
│       │   └── modules/
│       ├── prisma/
│       │   └── schema.prisma
│       └── test/
│
├── packages/
│   ├── types/
│   ├── config/
│   └── ui/
│
├── docker-compose.yml
├── .env.example
├── README.md
├── package.json
├── pnpm-workspace.yaml
└── turbo.json
```

说明：

* `apps/web` 是前台和后台共用的 Next.js 应用；
* `apps/api` 是 NestJS 后端；
* `packages/types` 预留共享类型；
* `packages/config` 预留共享配置；
* `packages/ui` 预留共享 UI，MVP 初期可以简单保留目录，不必复杂实现。

## 五、前端初始化要求

在 `apps/web` 中初始化 Next.js App Router 项目。

要求：

1. 使用 TypeScript；
2. 使用 Tailwind CSS；
3. 接入 shadcn/ui；
4. 配置基础主题色；
5. 创建基础首页；
6. 创建基础后台占位页；
7. 创建基础投稿占位页；
8. 创建全局 Layout；
9. 创建基础 Header；
10. 创建基础 Footer；
11. 创建 API Client 封装文件。

前端路由先创建：

```text
/                  首页
/tools             工具列表占位
/categories        分类页占位
/tags              标签页占位
/submit            投稿页占位
/admin             后台首页占位
```

首页先展示品牌信息：

```text
RunToAI
快速找到适合你的 AI 工具
```

首页副标题：

```text
收录 AI 写作、AI 绘画、AI 视频、AI 编程、AI 搜索、AI Agent 等实用工具，帮你按场景快速发现值得使用的 AI 应用。
```

## 六、UI 基础规范

整体风格参考 Augment Code：

* 极简；
* 干净；
* 现代；
* 科技感；
* 留白充足；
* 不做花哨导航站；
* 卡片清晰；
* 后台效率优先。

颜色：

```text
主背景色：#f7f3ef
卡片背景：#fffdf9
主色：lab(57.8793% -49.8967 34.7702)
文字主色：#111111
文字次色：#5f5f5f
边框色：#e6ded6
```

组件风格：

* 大圆角卡片；
* 轻边框；
* 轻阴影；
* 主按钮使用绿色；
* 次按钮使用浅色描边；
* 标签使用浅底色；
* 后台表格使用 shadcn/ui 风格。

## 七、后端初始化要求

在 `apps/api` 中初始化 NestJS 项目。

需要完成：

1. NestJS 基础项目；
2. ConfigModule；
3. PrismaModule；
4. RedisModule 基础连接；
5. TypesenseModule 基础连接；
6. HealthModule；
7. 全局异常过滤器；
8. 统一响应格式；
9. 基础日志；
10. Swagger；
11. CORS 配置。

本阶段先创建以下健康检查接口：

```text
GET /api/health
GET /api/health/db
GET /api/health/redis
GET /api/health/typesense
```

返回示例：

```json
{
  "success": true,
  "data": {
    "status": "ok",
    "service": "api",
    "timestamp": "2026-06-17T00:00:00.000Z"
  }
}
```

## 八、Prisma 初始化

初始化 Prisma，并配置 PostgreSQL。

本阶段只需要创建最基础模型，保证数据库连接和 migration 可用。

先创建：

```prisma
model User {
  id        String   @id @default(uuid())
  email     String   @unique
  name      String?
  password  String?
  role      String   @default("user")
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@map("users")
}

model Admin {
  id        String   @id @default(uuid())
  email     String   @unique
  name      String?
  password  String
  role      String   @default("admin")
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@map("admins")
}
```

后续业务表在第 2 阶段再补，不要本阶段一次性创建全部业务表。

## 九、Docker Compose

请创建 `docker-compose.yml`，包含以下服务：

```text
postgres
redis
typesense
```

可以先不把 frontend / backend 放入 Docker，开发阶段可以本地启动。
但需要预留后续服务配置注释。

PostgreSQL：

* image: postgres:16
* db: runtoai
* user: runtoai
* password 从环境变量读取

Redis：

* image: redis:7

Typesense：

* image: typesense/typesense:latest
* port: 8108
* api key 从环境变量读取

## 十、环境变量

创建根目录 `.env.example`。

需要包含：

```text
# App
NODE_ENV=development
SITE_NAME=RunToAI
SITE_URL=http://localhost:3000
API_URL=http://localhost:3001

# Web
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:3001/api

# API
API_PORT=3001
CORS_ORIGIN=http://localhost:3000

# Database
POSTGRES_USER=runtoai
POSTGRES_PASSWORD=runtoai_password
POSTGRES_DB=runtoai
DATABASE_URL=postgresql://runtoai:runtoai_password@localhost:5432/runtoai

# Redis
REDIS_URL=redis://localhost:6379
QUEUE_REDIS_URL=redis://localhost:6379
BULLMQ_PREFIX=runtoai

# Typesense
TYPESENSE_HOST=localhost
TYPESENSE_PORT=8108
TYPESENSE_PROTOCOL=http
TYPESENSE_API_KEY=runtoai_typesense_key

# Auth
JWT_SECRET=change_me
ADMIN_JWT_SECRET=change_me

# AI Config
AI_CONFIG_ENCRYPTION_KEY=change_me_32_bytes_minimum

# Crawler
CRAWLER_USER_AGENT=RunToAI-Bot/1.0 (+https://runtoai.cn/bot)
CRAWLER_TIMEOUT_SECONDS=20
CRAWLER_MAX_BODY_LENGTH=200000
CRAWLER_RESPECT_ROBOTS=true
```

## 十一、首批分类 seed 预留

本阶段不需要实现分类功能，但请在 README 或 seed 预留中记录 MVP 首批一级分类。

分类如下：

```text
AI 聊天助手
AI 写作文本
AI 图像绘画
AI 图片处理
AI 视频动画
AI 数字人
AI 音频语音
AI 音乐创作
AI 编程开发
AI 搜索研究
AI 办公效率
AI PPT 演示
AI 设计创意
AI 营销 SEO
AI 电商运营
AI 自动化 Agent
AI 数据分析
AI 模型平台
```

首页未来优先展示：

```text
AI 聊天助手
AI 写作文本
AI 图像绘画
AI 视频动画
AI 编程开发
AI 搜索研究
AI 办公效率
AI PPT 演示
AI 自动化 Agent
AI 营销 SEO
```

## 十二、package scripts

根目录 `package.json` 需要提供：

```json
{
  "scripts": {
    "dev": "pnpm -r dev",
    "dev:web": "pnpm --filter web dev",
    "dev:api": "pnpm --filter api start:dev",
    "build": "pnpm -r build",
    "lint": "pnpm -r lint",
    "format": "pnpm -r format",
    "db:generate": "pnpm --filter api prisma generate",
    "db:migrate": "pnpm --filter api prisma migrate dev",
    "db:studio": "pnpm --filter api prisma studio",
    "docker:up": "docker compose up -d",
    "docker:down": "docker compose down"
  }
}
```

## 十三、README 要求

README 需要包含：

1. 项目介绍；
2. 技术栈；
3. 目录结构；
4. 环境变量说明；
5. 本地启动步骤；
6. Docker 启动步骤；
7. Prisma migration 步骤；
8. 前端访问地址；
9. 后端健康检查地址；
10. 下一阶段开发说明。

本地启动流程写清楚：

```bash
pnpm install
cp .env.example .env
pnpm docker:up
pnpm db:generate
pnpm db:migrate
pnpm dev
```

访问地址：

```text
Frontend: http://localhost:3000
API: http://localhost:3001/api/health
Swagger: http://localhost:3001/api/docs
Typesense: http://localhost:8108
```

## 十四、第 1 阶段验收标准

完成后必须满足：

1. `pnpm install` 成功；
2. `pnpm docker:up` 成功；
3. PostgreSQL 正常启动；
4. Redis 正常启动；
5. Typesense 正常启动；
6. `pnpm dev:web` 可以启动前端；
7. `pnpm dev:api` 可以启动后端；
8. 首页可以访问；
9. `/admin` 占位页可以访问；
10. `/submit` 占位页可以访问；
11. `/api/health` 返回正常；
12. `/api/health/db` 返回正常；
13. `/api/health/redis` 返回正常；
14. `/api/health/typesense` 返回正常；
15. Swagger 可以访问；
16. Prisma migration 可执行；
17. README 完整；
18. `.env.example` 完整；
19. 无 TypeScript 报错；
20. 无明显 ESLint 错误。

## 十五、输出要求

完成后请输出：

1. 创建了哪些文件；
2. 修改了哪些文件；
3. 项目如何启动；
4. 健康检查接口如何测试；
5. 下一阶段建议做什么；
6. 是否有未完成或需要人工确认的地方。

不要开发第 2 阶段业务功能。
不要提前实现工具、分类、标签、搜索、采集和 AI 提取。
本阶段只做项目初始化和基础工程。
