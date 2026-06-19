# AI导航平台后端设计文档 V1.1

# 一、文档信息

| 项目 | 内容 |
| --- | --- |
| 文档名称 | 后端设计文档 |
| 英文名称 | Backend Design Specification |
| 项目名称 | AI导航平台 |
| 当前版本 | V1.1 |
| 更新时间 | 2026-06-17 |
| 后端框架 | NestJS |
| ORM | Prisma |
| 数据库 | PostgreSQL |
| 搜索引擎 | Typesense |
| 缓存 | Redis |
| 内容策略 | SEO + Programmatic SEO + GEO / AEO |
| 适用对象 | 后端开发、前端开发、测试、运维、SEO/GEO 运营 |

# 二、本次版本更新说明

V1.1 相比 V1.0 的核心更新：

| 模块 | V1.0 | V1.1 |
| --- | --- | --- |
| 搜索 | PostgreSQL Full Text Search | Typesense 为主，PostgreSQL 为降级方案 |
| SEO | 常规 SEO | 增加 Programmatic SEO |
| GEO / AEO | 无 | 增加 GeoModule、AI 问题库、GEO 页面、llms.txt |
| 后台 | 工具/分类/标签管理 | 增加 GEO 管理、搜索索引管理、llms 管理 |
| 页面类型 | 工具、分类、标签、资讯、榜单 | 增加场景页、对比页、替代品页、最佳工具页、指南页 |
| 数据同步 | 数据库读写 | 增加 PostgreSQL → Typesense 同步 |
| 内容质量 | 基础字段 | 增加 GEO 健康检查、SEO 健康检查 |
| 日志 | 后台操作日志 | 增加搜索日志、索引同步日志、GEO 检查日志 |
| 定时任务 | Sitemap、榜单 | 增加 llms.txt 更新、GEO 健康检查、搜索索引校验 |

# 三、后端总体目标

后端不只是 API 服务，而是整个平台的内容与数据中枢。

它需要支撑：

1. 用户认证；
2. 工具管理；
3. 分类管理；
4. 标签管理；
5. 搜索；
6. 收藏；
7. 排行榜；
8. 资讯；
9. 专题；
10. 后台管理；
11. SEO 管理；
12. Programmatic SEO 页面；
13. GEO / AEO 页面；
14. AI 问题库；
15. llms.txt；
16. Sitemap；
17. Typesense 搜索索引；
18. Redis 缓存；
19. 后台操作日志；
20. 数据统计与后续商业化扩展。

最终目标：

后端要支撑一个可运营、可搜索、可扩展、可被 AI 引擎理解的 AI 工具知识库。

# 四、后端架构模式

采用：

## Modular Monolith

即：

模块化单体架构。

原因：

* MVP 阶段开发效率高；
* NestJS 模块边界清晰；
* 不需要微服务带来的复杂部署；
* 适合 AI 辅助开发；
* 未来可将搜索、采集、GEO 监测、推荐系统独立拆分。

# 五、整体分层结构

Controller
↓
Service
↓
Repository
↓
Prisma
↓
PostgreSQL

同时新增搜索同步链路：

Service
↓
SearchSyncService
↓
Typesense

缓存链路：

Service
↓
CacheService
↓
Redis

生成链路：

Content Change
↓
SitemapService
↓
LlmsService
↓
Static SEO/GEO Files

# 六、项目目录结构

建议目录：

src/
├── main.ts
├── app.module.ts
│
├── config/
│ ├── app.config.ts
│ ├── database.config.ts
│ ├── redis.config.ts
│ ├── typesense.config.ts
│ ├── jwt.config.ts
│ └── storage.config.ts
│
├── common/
│ ├── decorators/
│ ├── guards/
│ ├── interceptors/
│ ├── filters/
│ ├── pipes/
│ ├── exceptions/
│ ├── dto/
│ └── constants/
│
├── database/
│ ├── prisma.service.ts
│ └── prisma.module.ts
│
├── cache/
│ ├── cache.module.ts
│ ├── cache.service.ts
│ └── cache.keys.ts
│
├── search/
│ ├── search.module.ts
│ ├── search.service.ts
│ ├── search-sync.service.ts
│ ├── typesense.service.ts
│ └── collections/
│
├── jobs/
│ ├── jobs.module.ts
│ ├── sitemap.job.ts
│ ├── llms.job.ts
│ ├── rank.job.ts
│ ├── geo-check.job.ts
│ └── link-check.job.ts
│
├── modules/
│ ├── auth/
│ ├── user/
│ ├── admin/
│ ├── tool/
│ ├── category/
│ ├── tag/
│ ├── favorite/
│ ├── rank/
│ ├── news/
│ ├── topic/
│ ├── seo/
│ ├── geo/
│ ├── sitemap/
│ ├── llms/
│ ├── upload/
│ ├── setting/
│ ├── log/
│ └── analytics/

# 七、核心模块清单

| 模块 | 说明 | MVP |
| --- | --- | --- |
| AuthModule | 用户注册、登录、JWT | 是 |
| UserModule | 用户资料、用户中心 | 是 |
| AdminModule | 管理员登录、权限 | 是 |
| ToolModule | 工具管理、详情、统计 | 是 |
| ToolContentModule | 工具内容扩展、FAQ | 是 |
| CategoryModule | 分类管理 | 是 |
| TagModule | 标签管理 | 是 |
| FavoriteModule | 收藏 | 是 |
| SearchModule | Typesense 搜索 | 是 |
| SearchSyncModule | 搜索索引同步 | 是 |
| RankModule | 榜单 | 是 |
| NewsModule | 资讯 | 是 |
| TopicModule | 专题 | 是 |
| SeoModule | SEO 元信息 | 是 |
| GeoModule | GEO 页面、AI 问题库 | 是 |
| SitemapModule | Sitemap 生成 | 是 |
| LlmsModule | llms.txt / llms-full.txt | 是 |
| UploadModule | 文件上传 | 是 |
| SettingModule | 系统设置 | 是 |
| LogModule | 后台日志 | 是 |
| AnalyticsModule | 访问、搜索、点击统计 | 是 |
| JobsModule | 定时任务 | 是 |

# 八、AuthModule 认证模块

## 8.1 职责

负责：

* 用户注册；
* 用户登录；
* JWT 生成；
* 当前用户识别；
* 密码加密；
* 登录限流；
* 用户 Token 校验。

## 8.2 接口

POST /auth/register
POST /auth/login
GET /auth/me
POST /auth/logout

## 8.3 核心 Service

register(dto: RegisterDto)
login(dto: LoginDto)
validateUser(email: string, password: string)
generateAccessToken(user: User)
getCurrentUser(userId: string)

## 8.4 安全要求

* 密码使用 Argon2 或 BCrypt；
* 密码不允许明文存储；
* 登录失败需要限流；
* JWT Secret 使用环境变量；
* Token 不记录在日志中。

# 九、AdminModule 管理员模块

## 9.1 职责

负责：

* 管理员登录；
* 管理员 Token；
* 管理员角色；
* 后台权限校验；
* 后台菜单权限；
* 管理员操作日志。

## 9.2 接口

POST /admin/auth/login
GET /admin/auth/me

## 9.3 管理员角色

super\_admin
admin
editor
reviewer

## 9.4 Guard

AdminJwtGuard
AdminRoleGuard

# 十、ToolModule 工具模块

ToolModule 是后端最核心模块。

## 10.1 职责

负责：

* 工具列表；
* 工具详情；
* 工具新增；
* 工具编辑；
* 工具删除；
* 工具发布；
* 工具下架；
* 工具点击统计；
* 工具访问统计；
* 工具替代品；
* 工具 FAQ；
* 工具 SEO；
* 工具 GEO 健康检查；
* 工具同步到 Typesense；
* 工具更新后清除 Redis 缓存；
* 工具更新后触发 Sitemap / llms 更新。

## 10.2 前台接口

GET /tools
GET /tools/:slug
POST /tools/:id/click

## 10.3 后台接口

GET /admin/tools
POST /admin/tools
GET /admin/tools/:id
PATCH /admin/tools/:id
DELETE /admin/tools/:id
PATCH /admin/tools/:id/status
POST /admin/tools/:id/geo-check

## 10.4 核心 Service

getPublicToolList(query: ToolQueryDto)
getPublicToolDetail(slug: string)
createTool(dto: CreateToolDto, adminId: string)
updateTool(id: string, dto: UpdateToolDto, adminId: string)
deleteTool(id: string, adminId: string)
updateToolStatus(id: string, status: ToolStatus, adminId: string)
recordToolClick(id: string, req: Request)
checkToolGeoHealth(id: string)

## 10.5 创建工具流程

接收 CreateToolDto
↓
校验 slug 是否唯一
↓
校验 website 是否重复
↓
写入 tools
↓
写入 tool\_contents
↓
写入 tool\_faqs
↓
写入 tool\_categories
↓
写入 tool\_tags
↓
写入 seo\_meta
↓
同步 Typesense
↓
清理 Redis 缓存
↓
更新 Sitemap
↓
更新 llms\_entries
↓
记录 admin\_logs

## 10.6 工具详情缓存

Redis Key：

tool:{slug}

TTL：

24 小时

工具更新后必须清理：

tool:{slug}
home:data
category:{slug}
tag:{slug}
rank:\*

# 十一、ToolContentModule 工具内容模块

## 11.1 职责

负责工具内容扩展：

* what\_is；
* description；
* features；
* pros；
* cons；
* pricing\_summary；
* best\_for；
* not\_for；
* usage\_tips；
* geo\_summary；
* answer\_snippet；
* source\_notes；
* last\_verified\_at。

## 11.2 设计原则

tools 表只放核心字段。

长内容、结构化内容、GEO/AEO 内容放入 tool\_contents。

## 11.3 GEO 内容要求

每个高质量工具详情页至少要有：

* geo\_summary；
* answer\_snippet；
* pros；
* cons；
* pricing\_summary；
* best\_for；
* FAQ；
* alternatives\_text。

# 十二、CategoryModule 分类模块

## 12.1 职责

负责：

* 分类列表；
* 分类详情；
* 分类管理；
* 父子分类；
* 分类 SEO；
* 分类 GEO 内容；
* 分类页推荐工具；
* 分类页 FAQ。

## 12.2 接口

GET /categories
GET /categories/:slug

GET /admin/categories
POST /admin/categories
PATCH /admin/categories/:id
DELETE /admin/categories/:id

## 12.3 分类页返回内容

分类详情页需要返回：

* 分类基础信息；
* intro\_content；
* choosing\_guide；
* 工具列表；
* FAQ；
* relatedGeoPages；
* SEO；
* JSON-LD。

# 十三、TagModule 标签模块

## 13.1 职责

负责：

* 标签列表；
* 标签详情；
* 标签管理；
* 标签 SEO；
* 标签介绍内容；
* 标签关联工具。

## 13.2 接口

GET /tags
GET /tags/:slug

GET /admin/tags
POST /admin/tags
PATCH /admin/tags/:id
DELETE /admin/tags/:id

# 十四、FavoriteModule 收藏模块

## 14.1 职责

负责：

* 添加收藏；
* 取消收藏；
* 收藏列表；
* 收藏数量统计；
* 预留匿名收藏合并。

## 14.2 接口

GET /user/favorites
POST /user/favorites
DELETE /user/favorites/:toolId

## 14.3 收藏流程

校验用户登录
↓
校验工具存在
↓
检查是否已收藏
↓
写入 favorites
↓
tools.favorite\_count + 1
↓
清理工具缓存

# 十五、SearchModule 搜索模块

搜索从 V1.1 开始直接使用 Typesense。

## 15.1 职责

负责：

* 综合搜索；
* 工具搜索；
* GEO 页面搜索；
* 资讯搜索；
* 搜索建议；
* 热门搜索；
* 搜索日志；
* 搜索降级；
* 搜索结果排序。

## 15.2 接口

GET /search
GET /search/suggest
GET /search/hot
POST /search/log

## 15.3 搜索范围

Typesense Collections：

tools
geo\_pages
news

## 15.4 综合搜索流程

接收关键词 q
↓
判断搜索类型 type
↓
请求 Typesense
↓
组合 tools / geo\_pages / news 结果
↓
记录 search\_logs
↓
返回前端

## 15.5 搜索降级

当 Typesense 不可用：

Typesense 异常
↓
记录错误日志
↓
触发 Sentry
↓
降级到 PostgreSQL ILIKE 简单搜索
↓
返回基础结果

# 十六、SearchSyncModule 搜索索引同步模块

## 16.1 职责

负责 PostgreSQL 到 Typesense 的数据同步。

## 16.2 同步实体

tools
geo\_pages
news

## 16.3 同步触发场景

| 场景 | 操作 |
| --- | --- |
| 新增工具 | create index document |
| 编辑工具 | update index document |
| 删除工具 | delete index document |
| 发布 GEO 页面 | create/update index document |
| 下架 GEO 页面 | delete index document |
| 发布资讯 | create/update index document |
| 删除资讯 | delete index document |

## 16.4 接口

GET /admin/search/sync-status
POST /admin/search/reindex
POST /admin/search/reindex/:entityType/:entityId
GET /admin/search/sync-logs

## 16.5 同步日志

每次同步写入：

search\_sync\_logs

记录：

* entity\_type；
* entity\_id；
* action；
* status；
* error\_message；
* synced\_at。

# 十七、GeoModule GEO / AEO 模块

GeoModule 是 V1.1 新增核心模块。

## 17.1 职责

负责：

* AI 问题库；
* GEO 页面；
* 场景页；
* 对比页；
* 替代品页；
* 最佳工具页；
* 指南页；
* GEO FAQ；
* GEO 页面健康检查；
* GEO 分数计算；
* GEO 页面与工具绑定；
* GEO 页面同步 Typesense；
* GEO 页面加入 Sitemap；
* GEO 页面加入 llms\_entries。

## 17.2 公开接口

GET /geo/:type/:slug
GET /scene/:slug
GET /compare/:slug
GET /alternative/:slug
GET /best/:slug
GET /guide/:slug
GET /geo/questions/hot
GET /geo/questions/:slug

## 17.3 后台接口

GET /admin/geo/questions
POST /admin/geo/questions
PATCH /admin/geo/questions/:id
DELETE /admin/geo/questions/:id

GET /admin/geo/pages
POST /admin/geo/pages
GET /admin/geo/pages/:id
PATCH /admin/geo/pages/:id
DELETE /admin/geo/pages/:id
PATCH /admin/geo/pages/:id/status
POST /admin/geo/pages/:id/check

## 17.4 GEO 页面类型

scene
compare
alternative
best
faq
guide
industry
persona
pricing

## 17.5 GEO 页面发布流程

创建 GEO 页面草稿
↓
绑定 AI 问题
↓
绑定工具
↓
填写结论、正文、FAQ、推荐逻辑
↓
生成 SEO 信息
↓
生成 JSON-LD
↓
GEO 健康检查
↓
发布
↓
同步 Typesense
↓
更新 Sitemap
↓
更新 llms\_entries
↓
清理 Redis 缓存
↓
记录 admin\_logs

## 17.6 GEO 健康检查规则

| 检查项 | 权重 |
| --- | --- |
| 是否有一句话结论 | 15 |
| 是否有目标问题 | 10 |
| 是否有关联工具 | 15 |
| 是否有推荐理由 | 10 |
| 是否有 FAQ | 15 |
| 是否有对比表 | 10 |
| 是否有 SEO Title / Description | 10 |
| 是否有 JSON-LD | 10 |
| 是否有更新时间 | 5 |

总分：

100

低于 70 分不建议发布。

# 十八、SeoModule SEO 模块

## 18.1 职责

负责：

* SEO 元信息；
* Title；
* Description；
* Keywords；
* Canonical；
* OG；
* JSON-LD；
* robots；
* SEO 健康检查；
* 实体 SEO 查询。

## 18.2 接口

GET /admin/seo
PUT /admin/seo
POST /admin/seo/check

## 18.3 支持实体

home
tool
category
tag
news
topic
rank
geo\_page

## 18.4 JSON-LD 生成

按页面类型生成：

| 页面 | Schema |
| --- | --- |
| 工具详情 | SoftwareApplication + FAQPage + BreadcrumbList |
| 资讯 | NewsArticle + BreadcrumbList |
| 专题 | Article + ItemList + FAQPage |
| 榜单 | ItemList |
| GEO 页面 | WebPage + ItemList + FAQPage |
| 对比页 | WebPage + FAQPage |
| 替代品页 | ItemList + FAQPage |

# 十九、SitemapModule Sitemap 模块

## 19.1 职责

负责生成：

sitemap.xml
sitemap-tools.xml
sitemap-categories.xml
sitemap-tags.xml
sitemap-news.xml
sitemap-topics.xml
sitemap-ranks.xml
sitemap-geo.xml
sitemap-scenes.xml
sitemap-compare.xml
sitemap-alternatives.xml
sitemap-best.xml
sitemap-guides.xml

## 19.2 接口

GET /sitemap.xml
GET /sitemap-tools.xml
GET /sitemap-geo.xml
POST /admin/sitemap/regenerate

## 19.3 触发更新

内容变更时触发：

* 工具发布；
* 工具下架；
* 分类更新；
* 标签更新；
* 资讯发布；
* 专题发布；
* GEO 页面发布；
* GEO 页面下架。

# 二十、LlmsModule llms.txt 模块

## 20.1 职责

负责：

* 生成 /llms.txt；
* 生成 /llms-full.txt；
* 管理 llms\_entries；
* 控制 AI 爬虫优先理解的页面；
* 为 AI 引擎提供站点结构说明。

## 20.2 接口

GET /llms.txt
GET /llms-full.txt

GET /admin/llms/entries
POST /admin/llms/entries
PATCH /admin/llms/entries/:id
DELETE /admin/llms/entries/:id
POST /admin/llms/regenerate

## 20.3 llms.txt 生成内容

必须包含：

* 网站简介；
* 核心页面；
* 推荐引用页面；
* 分类入口；
* 榜单入口；
* GEO 页面入口；
* 联系方式；
* 更新时间。

# 二十一、RankModule 榜单模块

## 21.1 职责

负责：

* 榜单列表；
* 榜单详情；
* 榜单管理；
* 榜单工具排序；
* 混合评分；
* 榜单重新生成。

## 21.2 接口

GET /ranks
GET /ranks/:slug

GET /admin/ranks
POST /admin/ranks
PATCH /admin/ranks/:id
PUT /admin/ranks/:id/items
POST /admin/ranks/:id/regenerate

## 21.3 榜单评分公式

初始公式：

score = view\_score \* 0.2
 + click\_score \* 0.3
 + favorite\_score \* 0.3
 + editor\_score \* 0.2

后续可加入：

* 搜索热度；
* GEO 分；
* 新增权重；
* 时间衰减。

# 二十二、NewsModule 资讯模块

## 22.1 职责

负责：

* 资讯列表；
* 资讯详情；
* 后台发布；
* 来源管理；
* 与工具关联；
* 采集内容人工审核；
* 同步 Typesense；
* 生成 SEO / JSON-LD。

## 22.2 接口

GET /news
GET /news/:slug

GET /admin/news
POST /admin/news
PATCH /admin/news/:id
DELETE /admin/news/:id
PATCH /admin/news/:id/status

## 22.3 资讯原则

* AIBase 等站点只作为参考；
* 不直接无脑采集发布；
* 必须保留来源；
* 必须人工审核；
* 可关联工具；
* 可进入搜索索引。

# 二十三、TopicModule 专题模块

## 23.1 职责

负责：

* 专题列表；
* 专题详情；
* 专题管理；
* 专题关联工具；
* 专题 SEO；
* 专题 FAQ；
* 专题加入 Sitemap 和 llms。

## 23.2 接口

GET /topics
GET /topics/:slug

GET /admin/topics
POST /admin/topics
PATCH /admin/topics/:id
DELETE /admin/topics/:id
PATCH /admin/topics/:id/status

# 二十四、UploadModule 文件上传模块

## 24.1 职责

负责：

* Logo 上传；
* 截图上传；
* 封面上传；
* 广告图上传；
* 图片格式校验；
* 图片压缩；
* WebP 转换；
* 上传到对象存储。

## 24.2 接口

POST /admin/upload/image

## 24.3 安全限制

* 单文件 ≤ 5MB；
* 只允许 jpg / png / webp / gif；
* 文件名改为 UUID；
* 不允许上传可执行文件；
* 必须校验 MIME 类型。

# 二十五、SettingModule 系统设置模块

## 25.1 职责

负责：

* 网站名称；
* Logo；
* 默认 SEO；
* ICP；
* 统计代码；
* Footer；
* llms 简介；
* 联系方式；
* robots 配置。

## 25.2 接口

GET /admin/settings
PUT /admin/settings
PUT /admin/robots

# 二十六、AnalyticsModule 数据统计模块

## 26.1 职责

负责：

* 工具浏览；
* 官网点击；
* 搜索日志；
* 热门关键词；
* 热门工具；
* 分类热度；
* 榜单数据来源；
* GEO 页面访问统计。

## 26.2 数据表

tool\_visit\_logs
search\_logs

# 二十七、LogModule 日志模块

## 27.1 职责

负责：

* 后台操作日志；
* 登录日志；
* 内容变更日志；
* 搜索索引同步日志；
* GEO 检查记录；
* 安全事件记录。

## 27.2 接口

GET /admin/logs

## 27.3 必须记录的操作

* 登录；
* 新增工具；
* 编辑工具；
* 删除工具；
* 发布工具；
* 修改 SEO；
* 新增 GEO 页面；
* 发布 GEO 页面；
* 重建 Typesense 索引；
* 重新生成 Sitemap；
* 重新生成 llms.txt；
* 修改系统设置。

# 二十八、CacheService 缓存服务

## 28.1 缓存 Key

home:data
tool:{slug}
category:{slug}
tag:{slug}
rank:{slug}
news:{slug}
topic:{slug}
geo:{type}:{slug}
search:hot

## 28.2 TTL

| 对象 | TTL |
| --- | --- |
| 首页 | 30 分钟 |
| 工具详情 | 24 小时 |
| 分类页 | 12 小时 |
| 标签页 | 12 小时 |
| 榜单页 | 1 小时 |
| 资讯详情 | 12 小时 |
| GEO 页面 | 12 小时 |
| 热门搜索 | 1 小时 |

## 28.3 缓存清理原则

内容变更后必须清除：

* 当前实体缓存；
* 首页缓存；
* 相关分类缓存；
* 相关标签缓存；
* 相关榜单缓存；
* 相关 GEO 页面缓存。

# 二十九、JobsModule 定时任务模块

## 29.1 任务清单

| 任务 | 频率 | 说明 |
| --- | --- | --- |
| Sitemap 更新 | 每日 + 内容变更触发 | 更新 Sitemap |
| llms.txt 更新 | 每日 + 内容变更触发 | 更新 AI 引擎索引文件 |
| 榜单生成 | 每日 | 重新计算排行榜 |
| 热门搜索统计 | 每小时 | 汇总 search\_logs |
| 热门工具统计 | 每小时 | 汇总访问与点击 |
| GEO 健康检查 | 每日 | 扫描低质量 GEO 页面 |
| Typesense 索引校验 | 每日 | 检查索引数量一致性 |
| 外链检测 | 每周 | 检查工具官网可用性 |
| 数据备份 | 每日 | 数据库备份 |

# 三十、异常处理设计

## 30.1 统一异常格式

{
 "success": false,
 "code": 40001,
 "message": "参数错误",
 "data": null
}

## 30.2 自定义异常

BusinessException
NotFoundException
ForbiddenException
SearchServiceException
CacheServiceException
SeoGenerationException
LlmsGenerationException

## 30.3 全局异常过滤器

GlobalExceptionFilter

负责：

* 捕获异常；
* 统一返回；
* 记录日志；
* 上报 Sentry。

# 三十一、权限设计

## 31.1 用户角色

guest
user
admin
super\_admin
editor
reviewer

## 31.2 Guards

JwtAuthGuard
AdminJwtGuard
RolesGuard
OptionalJwtGuard

## 31.3 权限规则

| 操作 | 权限 |
| --- | --- |
| 浏览公开页面 | guest |
| 收藏工具 | user |
| 管理工具 | editor / admin |
| 发布工具 | admin / super\_admin |
| 管理 GEO 页面 | editor / admin |
| 修改系统设置 | super\_admin |
| 重建搜索索引 | admin / super\_admin |
| 查看日志 | admin / super\_admin |

# 三十二、DTO 设计规范

所有请求必须使用 DTO。

示例：

CreateToolDto
UpdateToolDto
CreateGeoPageDto
UpdateGeoPageDto
CreateGeoQuestionDto
SearchQueryDto
CreateSeoMetaDto
CreateRankDto
LoginDto
RegisterDto

DTO 要求：

* class-validator 校验；
* class-transformer 转换；
* Swagger 注解；
* 禁止直接使用 any；
* 敏感字段不返回。

# 三十三、事务设计

必须使用 Prisma Transaction 的场景：

* 创建工具；
* 更新工具；
* 删除工具；
* 发布 GEO 页面；
* 更新榜单；
* 用户收藏；
* 删除分类；
* 删除标签；
* 更新 SEO；
* 批量导入工具。

示例：

await prisma.$transaction(async (tx) => {
 // 1. create tool
 // 2. create content
 // 3. bind categories
 // 4. bind tags
 // 5. create seo
})

# 三十四、Typesense 集成设计

## 34.1 TypesenseService

负责：

createCollection()
upsertDocument()
deleteDocument()
search()
multiSearch()
reindexCollection()

## 34.2 SearchSyncService

负责：

syncTool(toolId: string)
syncGeoPage(pageId: string)
syncNews(newsId: string)
deleteToolIndex(toolId: string)
deleteGeoPageIndex(pageId: string)
reindexAll()

## 34.3 同步失败处理

同步失败时：

写入 search\_sync\_logs
↓
记录 error\_message
↓
Sentry 上报
↓
后台显示失败状态
↓
允许手动重试

# 三十五、llms.txt 生成设计

## 35.1 LlmsService

负责：

generateLlmsTxt()
generateLlmsFullTxt()
addEntry()
updateEntry()
removeEntry()
regenerate()

## 35.2 生成逻辑

读取 settings.llms\_intro
↓
读取 llms\_entries
↓
按 priority 排序
↓
生成 Markdown 文本
↓
输出 /llms.txt
↓
输出 /llms-full.txt

# 三十六、Sitemap 生成设计

## 36.1 SitemapService

负责：

generateMainSitemap()
generateToolsSitemap()
generateCategoriesSitemap()
generateGeoSitemap()
generateNewsSitemap()
regenerateAll()

## 36.2 Sitemap 数据来源

* tools；
* categories；
* tags；
* news；
* topics；
* ranks；
* geo\_pages；
* seo\_meta。

# 三十七、Swagger / OpenAPI

Swagger 路径：

/api/docs

必须支持：

* 用户接口；
* 管理员接口；
* GEO 接口；
* 搜索接口；
* SEO 接口；
* Sitemap / llms 接口。

# 三十八、环境变量

必须配置：

NODE\_ENV
PORT
DATABASE\_URL
REDIS\_URL
TYPESENSE\_HOST
TYPESENSE\_PORT
TYPESENSE\_PROTOCOL
TYPESENSE\_API\_KEY
JWT\_SECRET
ADMIN\_JWT\_SECRET
S3\_ENDPOINT
S3\_BUCKET
S3\_ACCESS\_KEY
S3\_SECRET\_KEY
SENTRY\_DSN
SITE\_URL

# 三十九、MVP 后端交付清单

MVP 必须完成：

* AuthModule；
* AdminModule；
* UserModule；
* ToolModule；
* ToolContentModule；
* CategoryModule；
* TagModule；
* FavoriteModule；
* SearchModule；
* SearchSyncModule；
* GeoModule；
* SeoModule；
* SitemapModule；
* LlmsModule；
* RankModule；
* NewsModule；
* TopicModule；
* UploadModule；
* SettingModule；
* LogModule；
* CacheService；
* JobsModule；
* Swagger；
* Prisma Schema；
* Redis；
* Typesense；
* Sentry。

# 四十、后端验收标准

后端验收通过条件：

* 用户可注册登录；
* 管理员可登录后台；
* 工具可新增、编辑、删除、发布；
* 工具详情返回完整 GEO / SEO 字段；
* 分类、标签可管理；
* 用户可收藏工具；
* Typesense 搜索可用；
* 搜索建议可用；
* 热门搜索可用；
* GEO 页面可创建、发布、访问；
* AI 问题库可管理；
* GEO 页面可做健康检查；
* Sitemap 可生成；
* llms.txt 可生成；
* 工具变更后能同步 Typesense；
* 工具变更后能更新 Sitemap / llms；
* 后台操作有日志；
* Redis 缓存正常；
* Swagger 文档可访问；
* 敏感接口有权限控制；
* 全局异常格式统一。

# 四十一、最终结论

V1.1 后端不再只是一个普通导航站 API，而是：

AI 工具数据中台 + 搜索服务 + SEO 页面生成服务 + GEO 内容管理服务 + 后台运营系统。

最终后端架构为：

NestJS
+
Prisma
+
PostgreSQL
+
Typesense
+
Redis
+
Sitemap
+
llms.txt
+
GEO / AEO
+
Swagger
+
Sentry

它的核心价值是：

1. 管理 AI 工具；
2. 管理 AI 问题；
3. 管理 GEO 页面；
4. 提供高质量搜索；
5. 支撑程序化 SEO；
6. 支撑 AI 引擎理解；
7. 支撑后台长期运营；
8. 支撑未来商业化。

# 四十二、版本记录

| 版本 | 日期 | 说明 |
| --- | --- | --- |
| V1.0 | 2026-06-17 | 完成基础后端设计 |
| V1.1 | 2026-06-17 | 增加 Typesense、GEO/AEO、Programmatic SEO、llms.txt、AI 问题库、搜索同步与 GEO 健康检查 |