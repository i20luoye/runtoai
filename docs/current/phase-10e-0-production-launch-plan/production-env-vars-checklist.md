# 生产环境变量核对清单

本清单详细说明了 RunToAI 生产环境部署所需的所有环境变量。**所有敏感数据在配置时必须使用强随机生成器产生，绝不可提交到 Git 代码库。**

> [!IMPORTANT]
> 如果 Next.js 对 `NEXT_PUBLIC_*` 变量在 build time 读取，则生产构建阶段也必须通过 build args 或服务器本地 `.env` 确保变量可用；Phase 10E-1 执行前需要验证前端实际请求的 API 地址是否为生产域名。

---

## 1. 变量概览与安全分类

| 变量分组 | 变量名称 | 是否必须 | 敏感级别 | 推荐生成方式 | 示例值 (占位符) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Postgres** | `POSTGRES_USER` | 是 | 低 | 手动指定 | `runtoai` |
| | `POSTGRES_PASSWORD` | 是 | **极高** | 强随机密码 | `<your-production-password>` |
| | `POSTGRES_DB` | 是 | 低 | 手动指定 | `runtoai_production` |
| | `DATABASE_URL` | 是 | **极高** | 组合拼接 | `postgresql://${POSTGRES_USER}:${POSTGRES_PASSWORD}@postgres:5432/${POSTGRES_DB}?schema=public` |
| **Redis** | `REDIS_HOST` | 是 | 低 | 固定主机名 | `redis` |
| | `REDIS_PORT` | 是 | 低 | 默认端口 | `6379` |
| | `REDIS_PASSWORD` | 是 | **极高** | 强随机密码 | `<your-production-password>` |
| **Typesense** | `TYPESENSE_HOST` | 是 | 低 | 固定主机名 | `typesense` |
| | `TYPESENSE_PORT` | 是 | 低 | 默认端口 | `8108` |
| | `TYPESENSE_PROTOCOL` | 是 | 低 | 默认协议 | `http` |
| | `TYPESENSE_API_KEY` | 是 | **高** | 强随机 Key | `<your-production-secret>` |
| **API** | `NODE_ENV` | 是 | 低 | 显式声明 | `production` |
| | `PORT` | 是 | 低 | 默认端口 | `3001` |
| | `ADMIN_JWT_SECRET` | 是 | **极高** | 32位Hex/Base64 | `<your-production-secret>` |
| | `ADMIN_JWT_EXPIRES_IN`| 否 | 低 | 默认配置 | `7d` |
| | `CORS_ORIGIN` | 是 | 低 | 匹配生产域名 | `https://runtoai.cn,https://www.runtoai.cn` |
| | `PUBLIC_WEB_URL` | 是 | 低 | 匹配生产域名 | `https://runtoai.cn` |
| **Admin Init**| `ADMIN_INITIAL_EMAIL` | 是 | 低 | 手动指定 | `superadmin@runtoai.cn` |
| | `ADMIN_INITIAL_PASSWORD`| 是 | **极高** | 强随机密码 | `<your-production-password>` |
| | `ADMIN_INITIAL_NAME` | 否 | 低 | 手动指定 | `RunToAI Super Admin` |
| | `ADMIN_INITIAL_FORCE_RESET`| 否 | 低 | 默认配置 | `false` |
| **Web** | `NEXT_PUBLIC_API_BASE_URL`| 是 | 低 | 匹配生产子域名 | `https://api.runtoai.cn` |
| | `API_URL` | 是 | 低 | SSR 容器解析 | `http://api:3001` |
| | `NEXT_PUBLIC_SITE_URL`| 是 | 低 | 匹配生产主域名 | `https://runtoai.cn` |

---

## 2. 环境变量详细说明

### 2.1 PostgreSQL 变量
1.  **`POSTGRES_USER`**: PostgreSQL 数据库初始化的用户名。默认使用 `runtoai`。不敏感。
2.  **`POSTGRES_PASSWORD`**: Postgres 超级用户密码。**高敏感**。不可提交。建议通过 `openssl rand -base64 18` 生成至少 24 位随机字符。
3.  **`POSTGRES_DB`**: 初始化的数据库名称。建议配置为 `runtoai_production`。不敏感。
4.  **`DATABASE_URL`**: Prisma 客户端连接数据库的物理 URL。由于其包含 `POSTGRES_PASSWORD`，**属极高敏感变量**。格式必须严格遵守：`postgresql://<user>:<password>@postgres:5432/<db_name>?schema=public`。其中主机名必须是 Docker 内部网络解析的 `postgres` 容器服务名，而不能是 `localhost`。

### 2.2 Redis 变量
1.  **`REDIS_HOST`**: Redis 的连接主机名，使用 docker-compose 中定义的 `redis`。不敏感。
2.  **`REDIS_PORT`**: Redis 端口，默认 `6379`。不敏感。
3.  **`REDIS_PASSWORD`**: Redis 鉴权密码。由于 Redis 默认命令的极高权限，**此密码极为敏感**。建议使用 `openssl rand -base64 20` 生成。

### 2.3 Typesense 变量
1.  **`TYPESENSE_HOST`**: 搜索引擎的主机名，使用 docker-compose 中的 `typesense`。
2.  **`TYPESENSE_PORT`**: 搜索引擎端口，默认 `8108`。
3.  **`TYPESENSE_PROTOCOL`**: 网络协议，容器内使用 `http`。
4.  **`TYPESENSE_API_KEY`**: 读写和管理索引的 API KEY。**高敏感**。Typesense 不走用户名/密码，只读写此 Key。建议使用至少 32 位的强随机字符串。

### 2.4 API (NestJS) 变量
1.  **`NODE_ENV`**: 必须明确声明为 `production`。它将启用 NestJS 各项依赖的生产级性能优化，并触发 seed.ts 源码层的生产硬拦截。
2.  **`PORT`**: 容器内监听端口，固定为 `3001`。
3.  **`ADMIN_JWT_SECRET`**: 后台管理系统 JWT 校验密钥。**极高敏感**。如果密钥泄漏，攻击者可在不需要密码的情况下伪造超管身份直接越权操作。建议使用 `openssl rand -hex 32` 生成 64 位十六进制密钥。
4.  **`ADMIN_JWT_EXPIRES_IN`**: Token 过期时间，默认配置为 `7d`。
5.  **`CORS_ORIGIN`**: 跨域访问白名单，只包含前端的 HTTPS 域名。如有多个可用逗号隔开。**重要：必须精确填入 HTTPS 前缀，不要包含斜杠。**
6.  **`PUBLIC_WEB_URL`**: 前端页面的公网主域名，用于生成绝对路径链接。

### 2.5 管理员初始化变量 (Admin Init)
1.  **`ADMIN_INITIAL_EMAIL`**: 首次启动用于初始化超级管理员的邮箱。
2.  **`ADMIN_INITIAL_PASSWORD`**: 初始超管密码。**极高敏感**。首次运行 `pnpm admin:init` 将该密码哈希化后写入数据库。**要求：管理员登录后必须立即在后台修改密码，或者删除此环境变量，以防宿主机配置文件被黑客刺探。**
3.  **`ADMIN_INITIAL_NAME`**: 初始管理员姓名，默认 `RunToAI Super Admin`。
4.  **`ADMIN_INITIAL_FORCE_RESET`**: 是否强制重置密码。若为 `true`，每次执行 `pnpm admin:init` 都会强制用此密码覆盖库中现有该邮箱管理员的密码。生产环境建议保持 `false`。

### 2.6 Web (Next.js) 变量
1.  **`NEXT_PUBLIC_API_BASE_URL`**: 客户端（用户浏览器）向 API 发送接口请求的地址。**必须使用公网子域名** `https://api.runtoai.cn`。
2.  **`API_URL`**: Next.js 进行服务端渲染 (SSR) 时在服务器内网调用后端 API 的地址。为获得最佳网络延迟，使用 Docker 内网连接 `http://api:3001`，省去公网 DNS 绕行和 SSL 握手开销。
3.  **`NEXT_PUBLIC_SITE_URL`**: 前端主站域名，通常配置为 `https://runtoai.cn`。
