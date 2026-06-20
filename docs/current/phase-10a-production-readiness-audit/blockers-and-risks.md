# Blockers & Risks — 上线阻碍与风险审计问题清单

本报告将本次就绪审计发现的问题划分为三类：**Blocker (上线阻碍)**、**Non-blocking Risk (非阻塞风险)**、**Future Improvement (未来改进)**，以提供精准的修复决策。

---

## 一、Blocker (上线阻碍) — 必须在正式环境上线前予以修复

### 1. 缺少应用容器化构建配置 (Missing App Dockerfiles)
* **问题**：`apps/api` 和 `apps/web` 目录下缺少 Dockerfile 镜像构建配置，且根目录下的 `docker-compose.yml` 缺少 API 和 Web 容器定义。
* **影响**：无法以统一的容器化方式将前端和后端服务打包并上线生产，不能进行自动镜像部署。
* **证据**：走查代码库发现没有 `Dockerfile` 或 `.dockerignore`。
* **建议**：为 API 和 Web 项目各编写一个高效的多阶段构建 Dockerfile，并在根目录下补充 `docker-compose.prod.yml` 生产配置。
* **是否需要 Phase 10B 修复**：**是**。

### 2. 根目录缺少生产环境 Prisma 迁移专用脚本 (Missing production DDL command)
* **问题**：根目录 `package.json` 中的 `db:migrate` 绑定的是 `prisma migrate dev` 命令。
* **影响**：如果运维人员误在生产环境运行 `pnpm db:migrate`，Prisma 在遇到 schema 不匹配时会强制提示重置（Reset）数据库，导致**生产数据被一键全量清空**，极度危险。
* **证据**：`package.json` 的第 14 行配置为 `"db:migrate": "pnpm --filter api prisma migrate dev"`。
* **建议**：在根目录下新增专用只读迁移部署命令 `"db:migrate:deploy": "pnpm --filter api prisma migrate deploy"`。
* **是否需要 Phase 10B 修复**：**是**。

### 3. 硬编码初始超级管理员密码哈希与种子脚本的安全漏洞 (Hardcoded Seeding Password)
* **问题**：`seed.ts` 中硬编码了默认超级管理员 `superadmin@runtoai.cn` 的 bcrypt 密码哈希值，且 seed 脚本对关系表执行全量覆盖性 deleteMany，容易在非冷启动环境造成灾难性数据清除。
* **影响**：当在生产环境执行 seed 初始化时，会自动产生固定弱口令的超级管理员账户，具有高危安全隐患。
* **证据**：`seed.ts` 第 23-24 行硬编码了密码哈希，且在初始化前删除了关系表的数据。
* **建议**：将超管初始化分离为一个独立的初始化脚本，禁止全表 deleteMany；并且支持从环境变量 `ADMIN_INITIAL_PASSWORD` 读取密码哈希进行初始化，禁止硬编码。
* **是否需要 Phase 10B 修复**：**是**。

---

## 二、Non-blocking Risk (非阻塞风险) — 建议修复，但可通过运维规程先行规避

### 1. Typesense 失败不回滚引发的前后台搜索偏离 (Typesense Sync Discrepancy)
* **问题**：在网络超时发生时，Typesense 搜索引擎写入失败不会导致数据库回滚，可能造成搜索引擎中的数据过期或偏离。
* **影响**：前台搜索结果和后台数据库不一致，例如下架的工具仍被搜到。
* **证据**：走查 `tools.service.ts` 中的 `syncSearchIndex` 调用是在数据库事务外部执行的，且捕获报错后仅做日志打印。
* **建议**：在后台管理中补充一个一键索引重建功能（Global Reindex），或引入定时对账脚本进行补偿同步。
* **是否需要 Phase 10B 修复**：**否**，可在 Staging/Production 上线后通过单独任务补充。

### 2. JWT Expires 变量缺少文档说明 (Missing JWT Expiration Configuration Docs)
* **问题**：配置使用了 `ADMIN_JWT_EXPIRES_IN`，但 `.env.example` 未对此说明。
* **影响**：运维不知道如何调整 Token 的有效期。
* **证据**：`configuration.ts` 引用了 `auth.adminJwtExpiresIn`，但 `.env.example` 无此变量。
* **建议**：在 `.env.example` 补充此变量定义。
* **是否需要 Phase 10B 修复**：**否**，可延后修改。

### 3. 后台登录接口未做访问限流 (No rate limit for Admin login API)
* **问题**：后台管理登录接口无 Throttler 限制，存在被穷举密码的暴力破解风险。
* **影响**：管理员账户可能被黑客暴力破解。
* **证据**：`admin-auth.controller.ts` 的 `login` 端点上未绑定任何限流守卫。
* **建议**：引入 NestJS 官方的 `ThrottlerGuard` 限制登录尝试频率。
* **是否需要 Phase 10B 修复**：**否**，建议在未来版本补全。

---

## 三、Future Improvement (未来改进) — 系统正常，供后续规划参考

### 1. Typesense 前后台密钥混用风险
* **问题**：目前前台和后台使用的是相同的 `TYPESENSE_API_KEY`（具有增删改查完整 Admin 权限）。
* **影响**：如果前端被抓包逆向泄露了 API Key，攻击者可直接通过 HTTP API 对 Typesense 索引执行清空或恶意插入。
* **建议**：未来应区分配置，后端使用 Admin Key，而 Next.js 客户端通过后端 API 转发或仅发放 Scope 级的 Search-only 只读 Key。
* **是否需要 Phase 10B 修复**：**否**。
