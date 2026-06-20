# 多阶段 Docker 镜像构建说明

为使 RunToAI API 和 Web 服务具备生产环境的标准化容器部署能力，本阶段新增并验证了 `apps/api/Dockerfile`、`apps/web/Dockerfile` 与 `.dockerignore`。

## 一、API 容器构建设计 (`apps/api/Dockerfile`)

API 使用 NestJS 框架，采用 3 阶段构建以优化镜像体积并确保依赖解析正常：
1. **Base 阶段**: 基于 `node:22-alpine` 启用 corepack 支持 pnpm v11。使用 Node 22 确保 pnpm 依赖的 `node:sqlite` 能正常加载。
2. **Builder 阶段**: 复制整个 monorepo，安装完整依赖并运行 `prisma generate` 和 `nest build`。
3. **Runner 阶段**: 
   - 采用非 root 用户 `nestjs` (UID 1001) 运行。
   - 只复制必要的 `package.json`、`pnpm-workspace.yaml` 及 API 与 types 依赖的 package。
   - 使用 `pnpm install --prod` 过滤掉所有的 `devDependencies`，进一步精简体积。
   - 依赖的 `prisma` cli 被移动到 API 依赖的 `dependencies` 中（非开发依赖），使得在生产的 `pnpm install --prod` 下，依然能通过 `pnpm --filter api prisma generate` 在运行时前夕对生产 `node_modules` 进行数据库 client 的重新生成，防止因软链接丢失导致 module 导入失败。
   - 暴露端口 `3001`，生产命令为 `pnpm --filter api start:prod`。

## 二、Web 容器构建设计 (`apps/web/Dockerfile`)

Web 端使用 Next.js 框架：
1. **Base & Builder 阶段**: 安装完整依赖，复制项目代码并运行 `pnpm --filter web build`。
2. **Runner 阶段**:
   - 采用非 root 用户 `nextjs` (UID 1001)。
   - 不修改 Next.js 配置（未使用 standalone 模式），直接复制打包生成的 `apps/web/.next` 与 `apps/web/public`。
   - 通过 `pnpm install --prod --frozen-lockfile` 获取 Next.js 生产运行所需的核心 node 依赖。
   - 暴露端口 `3000`，默认启动命令为 `pnpm --filter web start`。
   - 可通过环境变量 `API_URL` 动态关联 API 服务。

## 三、Docker Ignore 配置 (`.dockerignore`)

在项目根目录新增了 `.dockerignore` 以过滤大体积文件、本地构建缓存和敏感凭证，防止其进入镜像：
- `node_modules`
- `.next` 和 `dist` 目录
- `.env` 及所有 `.env.*` 环境配置文件（绝对不在构建时硬编码环境信息）
- `docs/current/**/raw*` 等测试日志和临时文件
- `.git` 目录
