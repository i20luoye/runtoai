# RunToAI

RunToAI 是一个 AI 工具导航、AI 应用发现与 SEO/GEO 内容平台，品牌定位是“快速找到适合你的 AI 工具”。本仓库第 1 阶段只完成项目初始化和基础工程，不实现工具、分类、标签、搜索、采集、AI 提取等业务功能。

## 技术栈

- 前端：Next.js App Router、TypeScript、Tailwind CSS、shadcn/ui 风格组件
- 后端：NestJS、TypeScript、Prisma、PostgreSQL、Redis、Typesense
- 工程：pnpm workspace、Turborepo、Docker Compose、ESLint、Prettier

## 目录结构

```text
runtoai/
├── apps/
│   ├── web/
│   │   ├── app/
│   │   ├── components/
│   │   ├── lib/
│   │   ├── styles/
│   │   └── public/
│   └── api/
│       ├── src/
│       │   ├── common/
│       │   ├── config/
│       │   ├── database/
│       │   ├── health/
│       │   ├── modules/
│       │   ├── redis/
│       │   └── typesense/
│       ├── prisma/
│       └── test/
├── packages/
│   ├── config/
│   ├── types/
│   └── ui/
├── docker-compose.yml
├── .env.example
├── package.json
├── pnpm-workspace.yaml
└── turbo.json
```

## 环境变量

复制根目录环境变量模板：

```bash
cp .env.example .env
```

关键变量包括：

- `DATABASE_URL`：PostgreSQL 连接地址
- `REDIS_URL`：Redis 连接地址
- `TYPESENSE_HOST` / `TYPESENSE_PORT` / `TYPESENSE_PROTOCOL` / `TYPESENSE_API_KEY`：Typesense 连接信息
- `NEXT_PUBLIC_API_URL`：前端访问后端的 API 地址
- `CORS_ORIGIN`：后端允许的前端来源

## 本地启动

```bash
pnpm install
cp .env.example .env
pnpm docker:up
pnpm db:generate
pnpm db:migrate
pnpm dev
```

也可以分别启动：

```bash
pnpm dev:web
pnpm dev:api
```

## Docker 基础服务

启动 PostgreSQL、Redis、Typesense：

```bash
pnpm docker:up
```

PostgreSQL 容器内部仍使用 `5432`，本机访问端口为 `5433`，用于避开本机已有 PostgreSQL 服务的端口冲突。

停止服务：

```bash
pnpm docker:down
```

当前阶段暂不把 frontend/backend 放入 Docker，开发时使用本地 Node 进程启动。

## Prisma

生成客户端：

```bash
pnpm db:generate
```

执行 migration：

```bash
pnpm db:migrate
```

执行 seed：

```bash
pnpm db:seed
```

当前阶段包含用户与管理员基础模型，以及工具、工具内容、FAQ、分类、标签、SEO 元信息和后台日志等核心业务模型。Seed 会写入 18 个一级分类、50 个基础标签、1 个 `super_admin` 测试账号和 10 个测试工具。

## 访问地址

```text
Frontend: http://localhost:3000
API: http://localhost:3001/api/health
Swagger: http://localhost:3001/api/docs
Typesense: http://localhost:8108
```

健康检查接口：

```text
GET /api/health
GET /api/health/db
GET /api/health/redis
GET /api/health/typesense
```

第 2 阶段核心 API：

```text
GET /api/categories
GET /api/tags
GET /api/tools
GET /api/tools/:slug
GET /api/admin/tools
POST /api/admin/tools
PATCH /api/admin/tools/:id
```

## MVP 首批一级分类预留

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

## 下一阶段

第 2 阶段建议开始设计工具、分类、标签的数据模型与后台最小管理流程，再补搜索索引同步和公开列表页。不要在第 1 阶段提前实现采集、AI 提取、支付或完整后台。
