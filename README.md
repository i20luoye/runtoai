# RunToAI

RunToAI 是一个 AI 工具导航和应用发现平台，品牌定位是“快速找到适合你的 AI 工具”。

## 技术栈

- 前端：Next.js App Router、TypeScript、Tailwind CSS、shadcn/ui 风格组件
- 后端：NestJS、TypeScript、Prisma、PostgreSQL、Redis、Typesense
- 工程：pnpm workspace、Turborepo、Docker Compose、ESLint、Prettier

## 本地启动

```bash
pnpm install
cp .env.example .env
pnpm docker:up
pnpm db:generate
pnpm db:migrate
pnpm db:seed
pnpm dev
```

也可以分别启动：

```bash
pnpm dev:web
pnpm dev:api
```

## 访问地址

```text
Frontend: http://localhost:3000
API: http://localhost:3001/api/health
Swagger: http://localhost:3001/api/docs
Typesense: http://localhost:8108
```

## 环境变量

复制根目录环境变量模板：

```bash
cp .env.example .env
```

关键变量：

- `DATABASE_URL`：PostgreSQL 连接地址。本地开发默认使用 `postgresql://runtoai:runtoai_password@localhost:5433/runtoai`，对应 `docker-compose.yml` 的 `5433:5432` 端口映射；如果你的本机 `5432` 未被占用，也可以自行把 Docker 映射和 `DATABASE_URL` 改成 `5432`。
- `REDIS_URL`：Redis 连接地址
- `TYPESENSE_HOST` / `TYPESENSE_PORT` / `TYPESENSE_PROTOCOL` / `TYPESENSE_API_KEY`
- `NEXT_PUBLIC_API_URL`：前端访问后端 API 的地址
- `CORS_ORIGIN`：后端允许的前端来源
- `ADMIN_JWT_SECRET`：后台管理员 JWT 签名密钥

## Prisma

```bash
pnpm db:generate
pnpm db:migrate
pnpm db:seed
```

Seed 会写入 18 个一级分类、约 50 个基础标签、10 个测试工具，以及 1 个 super_admin 测试账号。

## Admin Test Account

```text
Email: superadmin@runtoai.cn
Password: change_me_super_admin_password
```

密码在 `admins` 表中以 bcrypt hash 存储。非本地环境部署前请务必修改密码和 `ADMIN_JWT_SECRET`。

## 核心 API

```text
POST /api/admin/auth/login
GET /api/admin/auth/me
GET /api/categories
GET /api/categories/:slug
GET /api/tags
GET /api/tags/:slug
GET /api/tools
GET /api/tools/:slug
GET /api/admin/tools
GET /api/admin/tools/:id
POST /api/admin/tools
PATCH /api/admin/tools/:id
POST /api/admin/categories
PATCH /api/admin/categories/:id
POST /api/admin/tags
PATCH /api/admin/tags/:id
```

后台 `/api/admin/*` 接口需要 Admin JWT。
