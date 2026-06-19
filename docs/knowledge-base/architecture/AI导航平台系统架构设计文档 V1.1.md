# AI导航平台系统架构设计文档 V1.1

# 一、文档信息

| 项目 | 内容 |
| --- | --- |
| 文档名称 | 系统架构设计文档 |
| 英文名称 | System Architecture Design |
| 项目名称 | AI导航平台 |
| 当前版本 | V1.1 |
| 更新时间 | 2026-06-17 |
| 技术阶段 | MVP + GEO 增强版 |
| 适用对象 | 产品、前端、后端、数据库、运维、SEO、GEO 运营 |

# 二、本次版本更新说明

V1.1 相比 V1.0 的核心调整：

| 模块 | V1.0 | V1.1 |
| --- | --- | --- |
| 搜索方案 | PostgreSQL Full Text 为主 | Typesense 为主，PostgreSQL 为备份 |
| SEO 策略 | 常规 SEO | SEO + Programmatic SEO + GEO + AEO |
| 页面体系 | 工具、分类、标签、资讯、榜单 | 增加场景页、对比页、替代品页、最佳工具页、FAQ页 |
| AI 收录优化 | 未明确 | 增加 llms.txt、结构化答案、AI 问题库 |
| 内容模型 | 工具导航内容 | 工具知识库 + 场景解决方案 + AI 可理解内容 |
| 后台能力 | 工具、分类、SEO 管理 | 增加 GEO 页面管理、AI 问题库、GEO 健康检查 |
| 增长策略 | 搜索引擎流量 | 搜索引擎流量 + AI 问答曝光 |

# 三、架构总目标

本项目不是传统 AI 导航站，也不是 OneNav / WordPress 换皮项目。

系统最终目标是：

构建一个可搜索、可运营、可扩展、可商业化、同时适配搜索引擎和 AI 引擎的 AI 工具内容平台。

系统需要同时服务三类对象：

1. **人类用户**
   让用户快速找到适合自己的 AI 工具。
2. **搜索引擎**
   让 Google、百度、Bing 等搜索引擎可以稳定收录、理解和排名页面。
3. **AI 引擎**
   让 ChatGPT、Claude、Gemini、Perplexity、豆包、DeepSeek、Kimi、通义千问等 AI 平台更容易理解、总结和引用网站内容。

# 四、整体架构

系统采用：

Next.js 前端 + NestJS 后端 + PostgreSQL 数据库 + Typesense 搜索 + Redis 缓存 + 对象存储 + Docker 部署

整体结构：

用户 / 搜索引擎 / AI 爬虫
 ↓
Cloudflare / CDN / DNS
 ↓
Nginx
 ↓
Next.js 前端应用
 ↓
NestJS API 服务
 ↓
PostgreSQL 主数据库
 ↓
Typesense 搜索引擎
 ↓
Redis 缓存
 ↓
对象存储

# 五、核心技术栈

| 层级 | 技术方案 |
| --- | --- |
| 前端框架 | Next.js |
| 前端语言 | TypeScript |
| UI 框架 | Tailwind CSS + shadcn/ui |
| 后端框架 | NestJS |
| 后端语言 | TypeScript |
| ORM | Prisma |
| 主数据库 | PostgreSQL |
| 搜索引擎 | Typesense |
| 缓存 | Redis |
| 文件存储 | S3 兼容对象存储 |
| 内容格式 | Markdown |
| SEO | SSR / SSG / Metadata / JSON-LD / Sitemap |
| GEO | llms.txt / AI 问题库 / 结构化答案 / GEO 页面 |
| 部署 | Docker Compose + Nginx |
| CI/CD | GitHub Actions |
| 监控 | Sentry |
| 日志 | API 日志 + 后台操作日志 + 错误日志 |

# 六、为什么不使用 WordPress / OneNav

本项目明确不使用：

* WordPress；
* OneNav；
* 现成导航主题；
* 传统网址导航模板。

原因：

1. 数据模型不够灵活；
2. GEO 页面体系难以扩展；
3. 程序化 SEO 不好维护；
4. 工具详情页内容结构受限；
5. 搜索体验不够强；
6. 后台运营流程无法深度定制；
7. 后续会员、广告、推荐、AI 问题库、GEO 监测扩展成本高；
8. 性能和安全后期容易成为负担。

结论：

本项目必须采用独立全栈开发。

# 七、架构模式

MVP 阶段采用：

Modular Monolith，模块化单体架构。

不采用微服务。

原因：

* MVP 团队规模小；
* 功能边界虽然多，但业务仍然集中；
* 微服务会增加部署和运维复杂度；
* NestJS 模块化足够支撑中长期扩展；
* 后期如搜索、推荐、采集、GEO 监测有需要，可单独拆服务。

# 八、系统模块划分

## 8.1 前台用户端

面向普通用户。

包含：

* 首页；
* 工具列表页；
* 工具详情页；
* 分类页；
* 标签页；
* 搜索页；
* 排行榜页；
* 资讯页；
* 专题页；
* 场景页；
* 对比页；
* 替代品页；
* 最佳工具页；
* 登录注册页；
* 用户收藏页；
* 用户中心。

## 8.2 后台管理端

面向管理员和运营人员。

包含：

* Dashboard；
* 工具管理；
* 分类管理；
* 标签管理；
* 资讯管理；
* 专题管理；
* 榜单管理；
* SEO 管理；
* GEO 管理；
* AI 问题库；
* 对比页管理；
* 替代品页管理；
* 最佳工具页管理；
* 广告位管理；
* 用户管理；
* 系统设置；
* 操作日志；
* 文件管理。

## 8.3 后端 API 服务

核心模块：

* AuthModule；
* UserModule；
* ToolModule；
* CategoryModule；
* TagModule；
* FavoriteModule；
* RankModule；
* NewsModule；
* TopicModule；
* SeoModule；
* GeoModule；
* SearchModule；
* UploadModule；
* SettingModule；
* AdminModule；
* LogModule；
* SitemapModule。

## 8.4 数据层

数据层由以下部分组成：

* PostgreSQL：主数据存储；
* Typesense：搜索索引；
* Redis：缓存；
* Object Storage：图片和文件；
* 日志表：后台审计和行为记录。

# 九、前端架构设计

## 9.1 Next.js 路由结构

建议使用 App Router。

app/
├── page.tsx
├── tools/
│ └── page.tsx
├── tool/
│ └── [slug]/
│ └── page.tsx
├── category/
│ └── [slug]/
│ └── page.tsx
├── tag/
│ └── [slug]/
│ └── page.tsx
├── rank/
│ └── [slug]/
│ └── page.tsx
├── news/
│ └── [slug]/
│ └── page.tsx
├── topic/
│ └── [slug]/
│ └── page.tsx
├── scene/
│ └── [slug]/
│ └── page.tsx
├── compare/
│ └── [slug]/
│ └── page.tsx
├── alternative/
│ └── [slug]/
│ └── page.tsx
├── best/
│ └── [slug]/
│ └── page.tsx
├── search/
│ └── page.tsx
├── favorites/
│ └── page.tsx
├── admin/
│ └── ...
├── sitemap.xml/
├── robots.txt/
├── llms.txt/
└── llms-full.txt/

## 9.2 页面渲染策略

| 页面 | 渲染方式 |
| --- | --- |
| 首页 | SSR + 缓存 |
| 工具详情页 | SSG / ISR |
| 分类页 | SSG / ISR |
| 标签页 | SSG / ISR |
| 榜单页 | SSR / ISR |
| 资讯页 | SSG / ISR |
| 专题页 | SSG / ISR |
| 场景页 | SSG / ISR |
| 对比页 | SSG / ISR |
| 替代品页 | SSG / ISR |
| 最佳工具页 | SSG / ISR |
| 搜索页 | CSR + API |
| 用户中心 | CSR |
| 后台 | CSR / SSR 混合 |

原则：

* 面向 SEO / GEO 的页面尽量静态化或 ISR；
* 搜索和后台以实时交互为主；
* 登录用户相关页面不参与 SEO。

# 十、后端架构设计

## 10.1 分层结构

Controller
 ↓
Service
 ↓
Repository
 ↓
Prisma
 ↓
PostgreSQL

职责：

| 层级 | 职责 |
| --- | --- |
| Controller | 接收请求、参数校验、返回响应 |
| Service | 业务逻辑、事务、缓存、权限判断 |
| Repository | 数据库访问 |
| Prisma | ORM |
| PostgreSQL | 数据存储 |

## 10.2 后端模块

AuthModule
UserModule
ToolModule
CategoryModule
TagModule
FavoriteModule
RankModule
NewsModule
TopicModule
SeoModule
GeoModule
SearchModule
UploadModule
SettingModule
AdminModule
LogModule
SitemapModule

# 十一、PostgreSQL 数据库架构

PostgreSQL 负责存储系统主数据。

核心表：

* users；
* admins；
* tools；
* categories；
* tags；
* tool\_categories；
* tool\_tags；
* favorites；
* news；
* topics；
* ranks；
* rank\_items；
* seo\_meta；
* geo\_questions；
* geo\_pages；
* geo\_mentions；
* settings；
* admin\_logs；
* banners。

# 十二、Typesense 搜索架构

## 12.1 为什么直接使用 Typesense

搜索是 AI 导航平台的核心体验，不是附属功能。

用户会搜索：

* AI 视频工具；
* 免费 AI 工具；
* 国产 AI 工具；
* ChatGPT 替代品；
* AI 编程；
* AI PPT；
* 支持中文；
* 不需要科学上网；
* 小红书 AI 工具；
* 电商 AI 工具。

PostgreSQL Full Text 可以作为基础搜索，但不适合作为长期主搜索方案。

Typesense 更适合：

* 模糊搜索；
* 拼写容错；
* 高亮；
* 多字段权重；
* 筛选；
* 排序；
* 即时搜索；
* 用户体验优化。

## 12.2 Typesense Collection

### tools collection

字段：

{
 "id": "string",
 "name": "string",
 "slug": "string",
 "shortDescription": "string",
 "description": "string",
 "categories": "string[]",
 "tags": "string[]",
 "pricingType": "string",
 "isFree": "bool",
 "supportChinese": "bool",
 "needVpn": "bool",
 "useCases": "string[]",
 "targetUsers": "string[]",
 "popularityScore": "float",
 "createdAt": "int64",
 "updatedAt": "int64"
}

### news collection

字段：

{
 "id": "string",
 "title": "string",
 "slug": "string",
 "summary": "string",
 "content": "string",
 "publishedAt": "int64"
}

### geo\_pages collection

字段：

{
 "id": "string",
 "title": "string",
 "slug": "string",
 "type": "string",
 "summary": "string",
 "content": "string",
 "targetQuestion": "string",
 "relatedTools": "string[]"
}

## 12.3 数据同步方式

当后台新增或编辑工具时：

后台保存工具
↓
写入 PostgreSQL
↓
触发 Search Sync Service
↓
更新 Typesense index
↓
清除相关 Redis 缓存

## 12.4 搜索降级策略

当 Typesense 异常时：

* 前端提示搜索服务繁忙；
* 后端可降级使用 PostgreSQL 简单模糊搜索；
* 后台记录异常日志；
* Sentry 报警。

# 十三、Redis 缓存架构

Redis 用于提升访问速度。

缓存对象：

| 缓存对象 | Key | TTL |
| --- | --- | --- |
| 首页数据 | home:data | 30 分钟 |
| 工具详情 | tool:{slug} | 24 小时 |
| 分类页 | category:{slug} | 12 小时 |
| 标签页 | tag:{slug} | 12 小时 |
| 榜单页 | rank:{slug} | 1 小时 |
| 资讯列表 | news:list:{page} | 30 分钟 |
| GEO 页面 | geo:{type}:{slug} | 12 小时 |
| 热门搜索 | search:hot | 1 小时 |
| 登录限流 | rate:login:{ip} | 15 分钟 |

# 十四、SEO 架构

系统必须支持传统 SEO。

核心能力：

* SSR / SSG / ISR；
* Metadata；
* Title；
* Description；
* Canonical；
* Open Graph；
* Twitter Card；
* JSON-LD；
* Sitemap；
* Robots；
* 面包屑；
* 友好 404；
* 图片 Alt；
* 页面更新时间。

# 十五、Programmatic SEO 架构

程序化 SEO 是平台长期增长核心。

页面类型：

| 页面类型 | 示例 |
| --- | --- |
| 工具详情页 | /tool/chatgpt |
| 分类页 | /category/ai-video |
| 标签页 | /tag/free |
| 场景页 | /scene/short-video |
| 榜单页 | /rank/top100 |
| 最佳工具页 | /best/free-ai-video-tools |
| 替代品页 | /alternative/chatgpt |
| 对比页 | /compare/chatgpt-vs-claude |
| 行业页 | /best/ai-tools-for-ecommerce |
| 人群页 | /best/ai-tools-for-students |

## 15.1 程序化 SEO 生成逻辑

工具数据
+
分类数据
+
标签数据
+
场景数据
+
AI 问题库
+
模板
=
可发布 SEO 页面

## 15.2 页面质量控制

每个程序化页面必须包含：

* 原创摘要；
* 推荐理由；
* 工具清单；
* 对比表；
* FAQ；
* 更新时间；
* 相关页面；
* 结构化数据；
* 编辑审核状态。

禁止生成低质量空页面。

# 十六、GEO / AEO 架构

GEO 是本项目 V1.1 新增的核心架构能力。

目标：

让网站内容更容易被 AI 搜索、AI 问答、生成式搜索引擎理解、总结和引用。

## 16.1 GEO 核心模块

| 模块 | 说明 |
| --- | --- |
| AI 问题库 | 收集用户可能向 AI 提问的问题 |
| GEO 页面系统 | 生成场景、对比、替代、最佳工具等页面 |
| FAQ 系统 | 为页面提供问答结构 |
| llms.txt | 面向 AI 爬虫的网站说明文件 |
| llms-full.txt | 面向 AI 的完整内容索引 |
| JSON-LD | 结构化数据 |
| GEO 健康检查 | 检查页面是否符合 AI 可理解标准 |
| GEO 监测 | 后续记录 AI 平台是否提及本站 |

## 16.2 AI 问题库架构

AI 问题库用于沉淀用户真实问题。

示例问题：

有哪些好用的 AI 视频工具？
ChatGPT 有哪些替代品？
Cursor 和 Augment 哪个更适合写代码？
做小红书图文用什么 AI 工具？
适合电商商品图的 AI 工具有哪些？
免费的 AI PPT 工具有哪些？

问题库字段：

* question；
* intent；
* category；
* scene；
* related\_tools；
* priority；
* answer\_page\_url；
* status。

## 16.3 GEO 页面类型

| 类型 | URL 示例 | 目标 |
| --- | --- | --- |
| scene | /scene/short-video | 覆盖场景型问题 |
| compare | /compare/chatgpt-vs-claude | 覆盖对比型问题 |
| alternative | /alternative/chatgpt | 覆盖替代品问题 |
| best | /best/free-ai-video-tools | 覆盖最佳工具问题 |
| faq | /faq/ai-video-tools | 覆盖问答型问题 |
| guide | /guide/how-to-use-ai-video-tools | 覆盖教程型问题 |

## 16.4 GEO 页面标准结构

每个 GEO 页面必须包含：

一句话结论
适合谁
推荐工具
对比表
选择建议
详细说明
FAQ
更新时间
数据来源
相关页面

## 16.5 llms.txt 架构

网站根目录需要提供：

/llms.txt
/llms-full.txt

llms.txt 用于告诉 AI 爬虫：

* 网站是什么；
* 核心页面有哪些；
* 推荐引用页面有哪些；
* 重要分类有哪些；
* 内容更新时间；
* 联系方式；
* 数据使用说明。

# 十七、Sitemap 架构

系统需要按页面类型拆分 Sitemap。

sitemap.xml
sitemap-tools.xml
sitemap-categories.xml
sitemap-tags.xml
sitemap-scenes.xml
sitemap-ranks.xml
sitemap-news.xml
sitemap-topics.xml
sitemap-compare.xml
sitemap-alternatives.xml
sitemap-best.xml
sitemap-guides.xml

每次发布、更新或下架内容时，需要触发 Sitemap 更新。

# 十八、内容架构

内容类型包括：

| 内容类型 | 说明 |
| --- | --- |
| Tool | 工具 |
| Category | 分类 |
| Tag | 标签 |
| News | 资讯 |
| Topic | 专题 |
| Scene | 场景 |
| Compare | 对比 |
| Alternative | 替代品 |
| Best | 最佳工具 |
| Guide | 教程 |
| FAQ | 问答 |

# 十九、后台架构更新

后台新增 GEO 相关模块。

## 19.1 GEO 管理

包含：

* AI 问题库；
* GEO 页面管理；
* 场景页管理；
* 对比页管理；
* 替代品页管理；
* 最佳工具页管理；
* FAQ 管理；
* GEO 页面健康检查；
* llms.txt 配置；
* GEO 监测记录。

## 19.2 GEO 页面健康检查

检查项：

| 检查项 | 说明 |
| --- | --- |
| 是否有一句话结论 | 必须 |
| 是否有关联工具 | 必须 |
| 是否有 FAQ | 必须 |
| 是否有对比表 | 推荐 |
| 是否有更新时间 | 必须 |
| 是否有 JSON-LD | 必须 |
| 是否有内部链接 | 必须 |
| 是否有数据来源 | 推荐 |
| 是否加入 Sitemap | 必须 |
| 是否加入 llms.txt | 推荐 |

# 二十、数据流架构

## 20.1 工具发布数据流

后台新增工具
↓
保存 PostgreSQL
↓
生成 SEO 信息
↓
同步 Typesense
↓
清除 Redis 缓存
↓
更新 Sitemap
↓
更新 llms-full.txt
↓
前台可访问

## 20.2 GEO 页面发布数据流

创建 AI 问题
↓
绑定工具 / 分类 / 标签
↓
生成 GEO 页面草稿
↓
编辑审核
↓
发布页面
↓
写入 PostgreSQL
↓
同步 Typesense
↓
生成 JSON-LD
↓
更新 Sitemap
↓
更新 llms.txt / llms-full.txt
↓
前台可访问

## 20.3 搜索数据流

用户输入关键词
↓
前端调用 Search API
↓
后端请求 Typesense
↓
返回工具 / 分类 / GEO 页面 / 资讯
↓
前端展示结果
↓
记录搜索关键词

# 二十一、安全架构

核心安全要求：

* 全站 HTTPS；
* JWT 认证；
* Admin Token 与 User Token 分离；
* RBAC 权限；
* 后台操作日志；
* 登录失败限制；
* 文件上传校验；
* 防 SQL 注入；
* 防 XSS；
* 防 CSRF；
* API 频率限制；
* 敏感配置使用环境变量。

# 二十二、部署架构

MVP 部署采用 Docker Compose。

容器：

nginx
frontend
backend
postgres
redis
typesense

对象存储使用云服务，不放在本机。

生产环境结构：

Cloudflare
↓
Nginx
↓
Next.js Frontend
↓
NestJS Backend
↓
PostgreSQL / Redis / Typesense
↓
Object Storage

# 二十三、定时任务架构

使用 NestJS Schedule。

任务：

| 任务 | 频率 |
| --- | --- |
| Sitemap 更新 | 每天 1 次 + 内容变更触发 |
| llms.txt 更新 | 每天 1 次 + 重点页面变更触发 |
| 榜单生成 | 每天 1 次 |
| 热门工具统计 | 每小时 1 次 |
| 搜索热词统计 | 每小时 1 次 |
| 外链检测 | 每周 1 次 |
| 缓存刷新 | 按需 |
| GEO 健康检查 | 每天 1 次 |

# 二十四、监控架构

监控对象：

* API 错误；
* 500 错误；
* Typesense 状态；
* Redis 状态；
* PostgreSQL 状态；
* Sitemap 生成状态；
* llms.txt 生成状态；
* 文件上传异常；
* 后台登录异常；
* 页面构建失败；
* 搜索响应时间。

工具：

* Sentry；
* UptimeRobot；
* 云服务器监控；
* 后台健康检查页面。

# 二十五、扩展架构

## V1.1

* 评论；
* 评分；
* 工具提交；
* GEO 页面批量生成；
* AI 问题批量导入；
* FAQ 管理。

## V2

* 会员；
* 支付；
* 广告系统；
* AI 推荐；
* GEO 监测；
* 品牌提及分析；
* 多语言。

## V3

* API 开放平台；
* 小程序；
* Agent 工具推荐；
* 企业版工具库；
* SaaS 化服务。

# 二十六、最终架构结论

本项目最终架构为：

Next.js + NestJS + PostgreSQL + Typesense + Redis + Object Storage + Docker + Programmatic SEO + GEO / AEO。

这套架构的核心价值是：

1. 支持普通用户快速查找 AI 工具；
2. 支持搜索引擎大规模收录；
3. 支持 AI 引擎理解和引用内容；
4. 支持后台长期运营；
5. 支持后续商业化扩展；
6. 支持从普通 AI 导航站升级为 AI 工具知识库。

最终目标：

不只是让用户在搜索引擎里找到我们，也要让 AI 在回答“推荐什么 AI 工具”时，有机会引用我们。

# 二十七、版本记录

| 版本 | 日期 | 说明 |
| --- | --- | --- |
| V1.0 | 2026-06-17 | 完成基础系统架构设计 |
| V1.1 | 2026-06-17 | 增加 Typesense、Programmatic SEO、GEO/AEO、llms.txt、AI 问题库与 GEO 页面系统 |