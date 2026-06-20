# Environment Variables Audit — 环境变量生产就绪审计报告

本报告对 API 和 Web 工程所使用的全量环境变量进行审计，校验其完整性、必填性及是否存在安全隐患。

---

## 一、环境变量矩阵清单

| 变量名 | 使用位置 | 用途 | 是否必需 | 开发环境示例 | 生产环境注意事项 |
| :--- | :--- | :--- | :---: | :--- | :--- |
| **`NODE_ENV`** | API / Web | 运行模式切换 | ✅ 必需 | `development` | 生产环境**必须**显式设为 `production` |
| **`SITE_URL`** | API | API 获取前台 URL | ✅ 必需 | `http://localhost:3000` | 设为生产主域名，不可包含末尾斜杠 |
| **`API_URL`** | API | API 获取自身 URL | ✅ 必需 | `http://localhost:3001` | 设为后端生产 API 域名 |
| **`NEXT_PUBLIC_SITE_URL`**| Web | 前台页面路径与 sitemap | ✅ 必需 | `http://localhost:3000` | 设为生产主域名，Next.js 客户端可见 |
| **`NEXT_PUBLIC_API_URL`** | Web | 前端调用后台 API 路径 | ✅ 必需 | `http://localhost:3001/api` | 设为后端生产 API 路径，需公网可达 |
| **`API_PORT`** | API | 后端监听端口 | ✅ 必需 | `3001` | 生产容器内部署可自定义，需与 Compose 对齐 |
| **`CORS_ORIGIN`** | API | CORS 跨域放行白名单 | ✅ 必需 | `http://localhost:3000` | **必须**配置为真实的生产主域名，禁止设为 `*` |
| **`DATABASE_URL`** | API | Prisma 数据库连接串 | ✅ 必需 | `postgresql://...:5433/runtoai` | 生产必须使用真实高强度密码和正确的内网主机及端口 |
| **`REDIS_URL`** | API | Redis 缓存与连接串 | ✅ 必需 | `redis://localhost:6379` | 生产环境建议开启 Redis 密码验证并用密文连接 |
| **`QUEUE_REDIS_URL`** | API | BullMQ 队列连接（备用）| ✅ 必需 | `redis://localhost:6379` | 目前与 `REDIS_URL` 相同，未引入独立队列服务 |
| **`BULLMQ_PREFIX`** | API | BullMQ 键前缀（备用） | 选填 | `runtoai` | 默认即可，暂未引入 BullMQ 实质队列 |
| **`TYPESENSE_HOST`** | API | Typesense 主机名 | ✅ 必需 | `localhost` | 生产应使用 Typesense 容器服务名或内部高可用 IP |
| **`TYPESENSE_PORT`** | API | Typesense 端口 | ✅ 必需 | `8108` | 对应容器的 8108 服务端口 |
| **`TYPESENSE_PROTOCOL`**| API | Typesense 协议 | ✅ 必需 | `http` | 生产环境内网通信可用 `http`，跨公网必须用 `https` |
| **`TYPESENSE_API_KEY`** | API | Typesense 密钥 | ✅ 必需 | `runtoai_typesense_key`| **生产必须更换为高强度随机生成密钥** |
| **`ADMIN_JWT_SECRET`** | API | 后台管理员 JWT 签名密钥 | ✅ 必需 | `change_me` | **生产必须更换为 32 位以上高强度随机密钥** |
| **`ADMIN_JWT_EXPIRES_IN`**| API | 管理员 Token 过期时间 | 选填 | `7d` (默认值) | **缺口**：未在 `.env.example` 中说明，但在 `configuration.ts` 中被引用 |
| **`JWT_SECRET`** | API | 普通用户 JWT 签名密钥 | ❌ 冗余 | `change_me` | **冗余**：目前系统暂无普通用户端，代码中未使用，仅在配置中冗余 |
| **`AI_CONFIG_ENCRYPTION_KEY`**| API | AI 配置明文对称加密密钥| ✅ 必需 | `change_me_32_bytes...`| 生产必须为至少 32 字节高强度随机串，用于加密 AI Key |
| **`CRAWLER_USER_AGENT`**| API | 采集器 UA 头 | 选填 | `RunToAI-Bot/1.0 (+...)` | 生产建议根据合规要求书写，防止被反爬虫策略封锁 |
| **`CRAWLER_TIMEOUT_SECONDS`**| API | 采集超时时长 | 选填 | `20` | 生产建议设为 15~30 秒，防止请求挂起 |
| **`CRAWLER_MAX_BODY_LENGTH`**| API | 采集网页大小限制 | 选填 | `200000` | 默认 200KB 限制，防止内存溢出风险 |
| **`CRAWLER_RESPECT_ROBOTS`**| API | 是否遵守 Robots.txt | 选填 | `true` | 推荐为 `true` 以保持采集合规 |

---

## 二、审计发现与缺口分析

### 1. 缺失项 (Missing in .env.example)
* **`ADMIN_JWT_EXPIRES_IN`**：在 `apps/api/src/config/configuration.ts` 的 `auth.adminJwtExpiresIn` 中被使用且回退到 `'7d'`。此变量未在 `.env.example` 中予以说明，不利于运维人员理解如何更改管理员的会话有效期。

### 2. 冗余项 (Redundant in .env.example)
* **`JWT_SECRET`**：在 `.env.example` 第 35 行被定义，但由于目前 RunToAI 仅开发了管理后台（由 `ADMIN_JWT_SECRET` 控制），代码中并不存在普通用户的 JWT 签名鉴权逻辑，此项目前为冗余字段。

### 3. 敏感信息审计 (Sensitive Information Disclosure Check)
* 走查发现，**`.env.example` 中均使用的是默认的本地开发测试值（如 `change_me`, `runtoai_password`）**，未提交任何正式的 API Key 或生产环境的真实数据库凭据。
* 确认 `.env` 文件已被正确写入两级 `.gitignore` 过滤项中，杜绝了误提交的风险。

---

## 三、上线就绪行动建议 (Action Plan)

1. 在 Phase 10B 中，更新 `.env.example` 补充对 `ADMIN_JWT_EXPIRES_IN` 的说明，并删除冗余的 `JWT_SECRET`。
2. 运维人员在生产环境编写真实的 `.env` 时，**必须使用密码管理器生成高强度的 `DATABASE_URL`、`TYPESENSE_API_KEY`、`ADMIN_JWT_SECRET` 和 `AI_CONFIG_ENCRYPTION_KEY`**，严禁使用 example 中的开发默认值。
