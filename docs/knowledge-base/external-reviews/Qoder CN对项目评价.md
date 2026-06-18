# RunToAI 项目审查报告

## 项目画像

RunToAI 是一个 **AI 工具导航 + 应用发现平台**，域名 runtoai.cn，品牌定位为"快速找到适合你的 AI 工具"。这是一份由 AI 辅助开发的全栈 Monorepo 项目，文档量惊人（40+ 份 .docx 设计文档），代码结构清晰，工程化程度较高。

---

## 亮点

### 1. 文档体系极度完整
项目根目录下至少有 40+ 份 .docx 设计文档，覆盖了：
- 项目章程/愿景、PRD、功能规格、竞品分析
- 信息架构、系统架构（3 个迭代版本）
- 前端设计、后端设计、数据库设计、API 设计（各有 2-3 个版本）
- UI 设计系统、部署运维、开发路线、验收测试
- SEO/GEO 策略、运营增长计划、商业化方案
- MVP 任务拆解、开发提示词库、采集系统设计、ADR 补充

这是一份非常罕见的"先设计再开发"的全套文档。但需要注意：文档版本迭代（V1.0 → V1.1 → V1.2）产生的文件数量较多，后续维护同步成本高。

### 2. 工程化基础扎实
- **Monorepo 结构**：pnpm workspace + Turborepo，`apps/web`（Next.js）+ `apps/api`（NestJS）+ `packages/*`（共享类型/配置）分离清晰
- **基础设施**：Docker Compose 一键启动 PostgreSQL 16 + Redis 7 + Typesense 30.1，带健康检查
- **开发脚本**：`pnpm dev` / `dev:web` / `dev:api` / `db:*` / `docker:*` 一应俱全
- **环境变量管理**：`.env.example` 覆盖全面，含 App/Web/API/DB/Redis/Typesense/Auth/AI/Crawler 所有配置

### 3. 后端架构设计合理
- NestJS 模块化设计：ConfigModule → PrismaModule → RedisModule → TypesenseModule → 业务模块
- 全局异常过滤器 + 统一响应拦截器 (`{success: true, data: T}`)
- Admin 认证体系：JWT Guard + Roles Guard，职责分离
- Swagger 自动文档
- 公开 API 和管理 API 分离（`/api/categories` vs `/api/admin/categories`）

### 4. 数据库设计规整
Prisma Schema 11 个模型，设计考虑周全：
- `Tool` 主表支持状态机（draft → pending_review → published → rejected → archived）
- 价格模式枚举（free/freemium/paid/unknown）
- `ToolContent` 一对一拆分（overview/features/useCases/pros/cons），避免主表膨胀
- `Category` 自引用树形结构（parentId）
- `SeoMeta` 多态关联（通过 nullable FK 关联 Tool/Category/Tag）
- 合理的索引设计（status+sortOrder, publishedAt, toolId+sortOrder）
- Cascade 删除配置正确

### 5. 前端首页设计有品位
- 参考 Augment Code 极简风格，配色克制（`#f7f3ef` 背景，`lab()` 主色）
- 两栏响应式布局（Hero + 热门分类卡片）
- 搜索栏 + 分类速览 + 推荐工具 + 热门标签，信息架构合理
- shadcn/ui (new-york 风格) 组件统一视觉

---

## 值得注意的问题

### 1. Docker PostgreSQL 端口不一致
- `docker-compose.yml` 将 PostgreSQL 映射到宿主机 **5433** 端口
- `.env.example` 中 `DATABASE_URL` 指向 **5432**
- 如果按 `.env.example` 直接复制为 `.env`，本地启动时会连不上数据库

### 2. "User" 模型基本是占位
当前 `users` 表只有基础字段（email/name/password/role），没有任何 Auth 模块使用它。PRD 中规划的用户投稿、收藏、评论等功能都依赖完善的用户体系，但目前完全未开发。Admin 体系已经就绪，但普通用户体系是零。

### 3. 缺少自动化测试
`apps/api/test/` 下只有 e2e 骨架文件（`app.e2e-spec.ts`, `catalog.e2e-spec.ts`），没有单元测试。对于一个已进入第 2 阶段开发的项目来说，测试覆盖需要尽快补齐。

### 4. 文档与代码同步风险
40+ 份 .docx 设计文档分布在项目根目录下，没有版本管理友好格式（如 Markdown in Git）。随着代码迭代，这些二进制文档很容易与代码实际状态脱节。

### 5. packages/ 目录利用率低
`packages/types/` 只定义了一个简单的 `ApiResponse<T>` 类型，`packages/config/` 只有站点名称和 URL，`packages/ui/` 完全为空。前后端之间的共享代码几乎没有，目前 type 定义在前端 `lib/api/types.ts` 和后端 DTO 里各自维护，容易出现类型不一致。

### 6. 前端 API Client 层可以改进
`apps/web/lib/api/` 下的封装偏薄（直接 fetch + JSON 解析），缺少请求去重、缓存策略、错误重试等生产级能力。对于 SEO 敏感的导航站，服务端渲染时的 API 调用性能和容错很重要。

### 7. 核心业务功能尚未触及
当前完成的是基础 CRUD（工具/分类/标签/搜索索引），但 PRD 中规划的核心差异化能力大多未实现：
- **GEO/AEO 内容页面**（SEO 文档已设计但未开发）
- **工具采集系统**（爬虫设计文档已有，代码未开始）
- **AI 提取和自动填充**（工具信息自动补全）
- **用户投稿和审核工作流**
- **商业化付费提交**

### 8. 缺少日志系统
后端当前没有结构化的日志方案（如 NestJS Logger 集成、Winston/Pino），只有依赖 NestJS 默认 Logger。对于生产环境的调试和监控来说不够。

---

## 总体评价

这是一个**规划非常充分、工程基础扎实、但距离上线还有显著距离**的项目。文档驱动的开发方式值得肯定，前期思考非常深入。技术选型务实（Next.js + NestJS + PostgreSQL + Typesense），没有过度引入微服务或 Kubernetes 等重型基础设施。

当前最大的挑战不是技术，而是**开发节奏**：文档已经迭代到 V1.2，但代码实现的进度只有约 30%（基础 CRUD 完成，差异化功能全未启动）。建议接下来聚焦 MVP 核心闭环体验，把有限的开发资源投入到用户能感知的功能上，而不是继续完善文档。

---

## 建议的下一步优先级

1. **修复 Docker 端口不匹配问题**（低成本 bug 修复）
2. **补齐核心页面的 SSR 数据获取和 SEO meta**（对导航站的生命线）
3. **实现 GEO 内容页面模板**（这是该项目的核心差异化策略）
4. **搭建用户认证体系**（为投稿、收藏等功能铺路）
5. **建立 CI/CD 和自动化测试**（保障持续交付质量）
6. **将关键 .docx 文档转为 Markdown 纳入 Git**（方便追踪变更）
