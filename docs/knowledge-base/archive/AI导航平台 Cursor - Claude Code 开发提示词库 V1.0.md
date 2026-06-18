# AI导航平台 Cursor / Claude Code 开发提示词库 V1.0

# 一、文档信息

| 项目 | 内容 |
| --- | --- |
| 文档名称 | Cursor / Claude Code 开发提示词库 |
| 项目名称 | AI导航平台 |
| 当前版本 | V1.0 |
| 更新时间 | 2026-06-17 |
| 适用阶段 | MVP 开发执行 |
| 适用对象 | Cursor、Claude Code、ChatGPT、全栈开发、外包团队 |
| 技术栈 | Next.js + NestJS + PostgreSQL + Prisma + Redis + Typesense |
| 核心目标 | 把开发任务转化为可直接执行的 AI 编程提示词 |

# 二、使用原则

使用 Cursor / Claude Code 开发时，不能只说：

帮我做一个 AI 导航站

这种提示词太模糊，容易生成垃圾代码。

必须明确：

1. 当前任务名称；
2. 所属模块；
3. 技术栈；
4. 文件结构；
5. 数据库表；
6. API 路径；
7. 权限要求；
8. 返回格式；
9. 验收标准；
10. 不允许做什么。

# 三、全局开发约束提示词

每次开启新开发会话，可以先给 AI 编程工具输入这段。

你现在是本项目的高级全栈开发工程师。

项目名称：
AI导航平台。

项目定位：
独立全栈开发的 AI 工具导航 + AI 工具知识库 + SEO/GEO 内容平台，不使用 WordPress，不使用 OneNav，不使用现成导航模板。

技术栈：
前端：Next.js App Router + TypeScript + Tailwind CSS + shadcn/ui
后端：NestJS + TypeScript + Prisma
数据库：PostgreSQL
缓存：Redis
搜索：Typesense
部署：Docker Compose + Nginx
SEO/GEO：Sitemap + robots.txt + JSON-LD + llms.txt + Programmatic SEO

开发原则：
1. 所有代码必须 TypeScript 化；
2. 不要写死数据；
3. 页面数据必须来自 API；
4. 后端使用 Controller / Service / Repository 分层；
5. 所有请求必须有 DTO；
6. 所有接口必须有 Swagger 注解；
7. 所有接口返回统一结构；
8. 后台接口必须校验管理员权限；
9. 后台重要操作必须写入 admin\_logs；
10. 工具、资讯、GEO 页面变更后必须考虑 Typesense 同步；
11. 公开页面变更后必须考虑 Sitemap 和 llms.txt；
12. SEO 页面必须服务端渲染核心内容；
13. 不要破坏现有目录结构；
14. 不要引入不必要的大型依赖；
15. 每次修改后说明改了哪些文件、如何测试。

请严格按照以上规则执行后续任务。

# 四、项目初始化提示词

## 4.1 初始化 Next.js 前端

请初始化 AI导航平台的前端项目。

技术要求：
- Next.js App Router
- TypeScript
- Tailwind CSS
- shadcn/ui
- ESLint
- Prettier

目录要求：
app/
components/
components/ui/
components/layout/
components/tool/
components/search/
lib/
services/
types/
styles/

视觉要求：
- 页面背景：#f7f3ef
- 主色：#1AA049
- 卡片背景：#FFFDF9
- 主文字：#111111
- 次级文字：#5F5A54
- 边框：#DED8D0
- Footer 深色：#101510

请完成：
1. 初始化项目结构；
2. 配置 Tailwind 主题；
3. 创建全局 Layout；
4. 创建 Header；
5. 创建 Footer；
6. 创建首页占位；
7. 创建基础 Button、Card、Tag 组件；
8. 输出所有新增文件和运行方式。

验收标准：
- pnpm dev 可启动；
- 首页可访问；
- Tailwind 生效；
- Header/Footer 正常显示；
- 没有 TypeScript 报错。

## 4.2 初始化 NestJS 后端

请初始化 AI导航平台的 NestJS 后端项目。

技术要求：
- NestJS
- TypeScript
- Prisma
- PostgreSQL
- Redis
- Typesense
- Swagger
- class-validator
- class-transformer

目录要求：
src/
 common/
 config/
 database/
 cache/
 search/
 modules/
 jobs/
 main.ts

请完成：
1. 配置 ConfigModule；
2. 配置 PrismaService；
3. 配置 Redis CacheService；
4. 配置 TypesenseService；
5. 配置 Swagger；
6. 配置全局异常过滤器；
7. 配置统一返回结构；
8. 创建 /api/health；
9. 创建 /api/health/db；
10. 创建 /api/health/redis；
11. 创建 /api/health/typesense。

验收标准：
- pnpm start:dev 可启动；
- /api/docs 可访问；
- /api/health 正常；
- PostgreSQL、Redis、Typesense 连接失败时有清晰错误；
- 所有响应格式统一。

# 五、数据库开发提示词

## 5.1 生成 Prisma Schema

请根据以下业务设计生成 Prisma Schema。

项目：
AI导航平台。

数据库：
PostgreSQL。

需要包含以下模型：
- User
- Admin
- Tool
- ToolContent
- ToolFAQ
- ToolScreenshot
- ToolAlternative
- Category
- Tag
- ToolCategory
- ToolTag
- Favorite
- AnonymousFavorite
- News
- NewsTool
- Topic
- TopicTool
- Rank
- RankItem
- GeoQuestion
- GeoPage
- GeoPageTool
- GeoPageFAQ
- GeoMention
- SeoMeta
- SearchLog
- SearchSyncLog
- LlmsEntry
- Setting
- AdminLog
- Banner

要求：
1. 所有主键使用 UUID；
2. 所有公开页面实体必须有 slug；
3. slug 必须唯一；
4. 支持软删除的表添加 deletedAt；
5. createdAt / updatedAt 必须完整；
6. 工具支持多分类、多标签；
7. 用户收藏不能重复；
8. SEO 使用通用 SeoMeta 表；
9. GEO 页面统一使用 GeoPage 表；
10. ToolContent 存放工具长内容；
11. search\_sync\_logs 用于 Typesense 同步日志；
12. llms\_entries 用于生成 llms.txt；
13. 字段命名采用 camelCase；
14. 表名使用 @@map 映射为 snake\_case；
15. 关联关系完整；
16. 添加必要索引。

请输出：
- 完整 schema.prisma；
- 关键模型说明；
- migration 执行命令；
- 注意事项。

## 5.2 生成种子数据脚本

请为 AI导航平台生成 Prisma seed 脚本。

要求：
1. 创建默认超级管理员；
2. 导入首批一级分类；
3. 导入首批标签；
4. 导入 5 个示例工具；
5. 为示例工具绑定分类和标签；
6. 为示例工具创建 ToolContent；
7. 为示例工具创建 FAQ；
8. 创建 5 个 AI 问题；
9. 创建 3 个 GEO 页面；
10. 创建 llms\_entries；
11. 创建默认系统设置；
12. 密码必须加密；
13. seed 可重复执行，不应重复插入相同数据。

默认管理员：
email: admin@example.com
password: Admin123456

请输出：
- seed.ts 完整代码；
- package.json 中 prisma seed 配置；
- 执行命令；
- 如何验证数据导入成功。

# 六、认证与权限提示词

## 6.1 用户注册登录模块

请开发 AI导航平台的用户认证模块 AuthModule。

技术栈：
NestJS + Prisma + JWT + Argon2 / BCrypt。

需要实现接口：
POST /auth/register
POST /auth/login
GET /auth/me
POST /auth/logout

要求：
1. 使用 DTO 校验邮箱和密码；
2. 注册时检查邮箱是否重复；
3. 密码必须加密存储；
4. 登录成功返回 JWT；
5. JWT payload 包含 userId、email、role；
6. GET /auth/me 需要 JwtAuthGuard；
7. 返回统一结构；
8. Swagger 注解完整；
9. 错误信息清晰；
10. 不要返回 passwordHash。

请输出：
- 新增/修改文件；
- DTO；
- Controller；
- Service；
- Guard；
- JWT Strategy；
- 测试方法。

## 6.2 管理员认证模块

请开发 AI导航平台的管理员认证模块 AdminAuthModule。

接口：
POST /admin/auth/login
GET /admin/auth/me

要求：
1. 管理员使用 admins 表；
2. 管理员 Token 使用 ADMIN\_JWT\_SECRET；
3. 普通用户 Token 不能访问后台；
4. 登录成功写入 admin\_logs；
5. 支持角色：super\_admin、admin、editor、reviewer；
6. 实现 AdminJwtGuard；
7. 实现 RolesGuard；
8. Swagger 注解完整；
9. 返回时不要包含 passwordHash。

请输出完整代码和测试方法。

# 七、工具模块开发提示词

## 7.1 后台新增工具接口

请开发后台新增工具接口。

接口：
POST /admin/tools

技术栈：
NestJS + Prisma。

请求内容包括：
- name
- slug
- website
- logo
- shortDescription
- pricingType
- isFree
- supportChinese
- needVpn
- isOpenSource
- platforms
- aiModels
- targetUsers
- useCases
- categoryIds
- tagIds
- content
- faqs
- seo

要求：
1. 需要管理员权限；
2. 使用 CreateToolDto；
3. 校验 slug 唯一；
4. 校验 website 是否重复；
5. 使用 Prisma transaction；
6. 同时写入 tools、tool\_contents、tool\_faqs、tool\_categories、tool\_tags、seo\_meta；
7. 写入 admin\_logs；
8. 保存成功后调用 SearchSyncService.syncTool；
9. 清理 Redis 首页缓存；
10. 触发 Sitemap / llms 更新任务，可先预留 service 调用；
11. 返回完整工具详情；
12. Swagger 注解完整。

请输出完整代码，包括 Controller、Service、Repository、DTO。

## 7.2 前台工具详情接口

请开发前台工具详情接口。

接口：
GET /tools/:slug

要求：
1. 只返回 status=published 的工具；
2. slug 不存在返回 404；
3. 返回工具基础信息；
4. 返回 ToolContent；
5. 返回 FAQ；
6. 返回分类；
7. 返回标签；
8. 返回截图；
9. 返回替代工具；
10. 返回 SEO 信息；
11. 返回 JSON-LD 数据；
12. 使用 Redis 缓存，key 为 tool:{slug}，TTL 24 小时；
13. 返回字段适合前端工具详情页直接渲染；
14. Swagger 注解完整。

请输出完整代码和测试方法。

## 7.3 后台工具管理页面

请开发 AI导航平台后台工具管理页面。

前端技术：
Next.js App Router + TypeScript + Tailwind CSS + shadcn/ui。

页面路径：
/admin/tools

功能：
1. 工具列表；
2. 关键词搜索；
3. 状态筛选；
4. 分类筛选；
5. 标签筛选；
6. 是否免费筛选；
7. 是否支持中文筛选；
8. 表格展示工具 Logo、名称、分类、标签、状态、浏览量、收藏量、更新时间；
9. 新增工具按钮；
10. 编辑按钮；
11. 上下架按钮；
12. 删除按钮；
13. 分页。

要求：
1. 使用后台 Admin Layout；
2. 调用 /admin/tools API；
3. Token 从管理员登录状态读取；
4. 无权限跳转后台登录；
5. 移动端可基础适配；
6. 表格组件可复用；
7. 删除操作需要确认弹窗。

请输出：
- 页面文件；
- 组件文件；
- API service；
- 类型定义；
- 测试方法。

## 7.4 前台 ToolCard 组件

请开发 AI导航平台的 ToolCard 组件。

技术：
React + TypeScript + Tailwind CSS。

设计要求：
- 背景：#FFFDF9
- 边框：#DED8D0
- 圆角：16px
- Hover 边框变为 #1AA049
- Hover 轻微上浮
- 支持响应式

组件展示：
1. Logo；
2. 工具名称；
3. 一句话简介；
4. 分类；
5. 标签；
6. 是否免费；
7. 是否支持中文；
8. 收藏按钮；
9. 官网访问按钮。

Props：
ToolCardProps {
 tool: ToolCardItem
 showFavorite?: boolean
 onFavorite?: (toolId: string) => void
}

要求：
1. 不写死数据；
2. 图片必须有 alt；
3. 支持 logo 缺失占位；
4. 标签最多显示 3 个，多余显示 +N；
5. 点击卡片进入 /tool/{slug}；
6. 官网按钮点击不影响卡片跳转。

请输出组件代码、类型定义和使用示例。

# 八、分类与标签提示词

## 8.1 分类管理接口

请开发 AI导航平台分类管理模块 CategoryModule。

接口：
GET /categories
GET /categories/:slug
GET /admin/categories
POST /admin/categories
PATCH /admin/categories/:id
DELETE /admin/categories/:id

要求：
1. 分类支持父子结构；
2. slug 唯一；
3. 删除分类前检查是否有关联工具；
4. 分类详情返回该分类下工具列表；
5. 分类详情返回 SEO 信息；
6. 分类详情返回 introContent 和 choosingGuide；
7. 后台操作写入 admin\_logs；
8. 分类变更后清理 Redis 缓存；
9. 分类变更后触发 Sitemap 更新；
10. Swagger 注解完整。

请输出完整代码。

## 8.2 标签管理接口

请开发 AI导航平台标签管理模块 TagModule。

接口：
GET /tags
GET /tags/:slug
GET /admin/tags
POST /admin/tags
PATCH /admin/tags/:id
DELETE /admin/tags/:id

要求：
1. slug 唯一；
2. 标签详情返回关联工具；
3. 标签详情返回 SEO 信息；
4. 删除标签前检查是否有关联工具；
5. 支持标签颜色；
6. 后台操作写入 admin\_logs；
7. 标签变更后同步 Typesense 相关工具索引；
8. Swagger 注解完整。

请输出完整代码。

# 九、搜索模块提示词

## 9.1 Typesense Collection 创建

请为 AI导航平台实现 Typesense Collection 初始化逻辑。

需要创建：
1. tools collection；
2. geo\_pages collection；
3. news collection。

tools 字段：
- id string
- name string
- slug string
- shortDescription string
- description string optional
- categories string[] facet
- tags string[] facet
- pricingType string facet
- isFree bool facet
- supportChinese bool facet
- needVpn bool facet
- isOpenSource bool facet
- useCases string[] facet
- targetUsers string[] facet
- popularityScore float
- geoScore float
- createdAt int64
- updatedAt int64

geo\_pages 字段：
- id
- title
- slug
- type facet
- summary
- content
- targetQuestion
- relatedTools string[] facet
- geoScore float
- publishedAt int64

news 字段：
- id
- title
- slug
- summary
- content
- publishedAt int64

要求：
1. 如果 collection 已存在，不重复创建；
2. 提供 createCollections() 方法；
3. 提供 healthCheck()；
4. 错误写入日志；
5. 可在应用启动时调用，也可后台手动调用。

请输出完整代码。

## 9.2 综合搜索接口

请开发 AI导航平台综合搜索接口。

接口：
GET /search

参数：
- q
- type: all / tools / geo\_pages / news
- page
- pageSize
- category
- tag
- isFree
- supportChinese
- needVpn
- sortBy

要求：
1. 使用 Typesense 搜索；
2. type=all 时同时搜索 tools、geo\_pages、news；
3. 支持工具 facet 筛选；
4. 支持分页；
5. 支持搜索高亮；
6. 搜索后写入 search\_logs；
7. Typesense 异常时降级 PostgreSQL ILIKE；
8. 返回统一结构；
9. Swagger 注解完整。

请输出 Controller、Service、DTO、Typesense 查询代码和测试方法。

## 9.3 搜索建议接口

请开发搜索建议接口。

接口：
GET /search/suggest?q=

要求：
1. 根据输入关键词返回建议词；
2. 返回匹配工具；
3. 返回匹配 GEO 页面；
4. 最多返回 10 条建议；
5. 使用 Redis 缓存热门建议；
6. q 为空时返回热门搜索；
7. 响应时间尽量低于 300ms。

请输出完整代码。

## 9.4 搜索索引重建后台接口

请开发后台搜索索引管理接口。

接口：
GET /admin/search/sync-status
POST /admin/search/reindex
POST /admin/search/reindex/:entityType/:entityId
GET /admin/search/sync-logs

要求：
1. 只有 admin / super\_admin 可访问；
2. 可查看 tools、geo\_pages、news 的索引数量；
3. 可重建全部索引；
4. 可重建单个实体；
5. 每次同步写入 search\_sync\_logs；
6. 重建失败要返回失败原因；
7. 后台操作写入 admin\_logs。

请输出完整代码。

# 十、SEO 模块提示词

## 10.1 SEO Meta 模块

请开发 SEO Meta 管理模块 SeoModule。

接口：
GET /admin/seo
PUT /admin/seo
POST /admin/seo/check

支持 entityType：
home
tool
category
tag
news
topic
rank
geo\_page

字段：
- title
- description
- keywords
- canonicalUrl
- ogTitle
- ogDescription
- ogImage
- jsonLd
- robots
- priority
- changeFreq

要求：
1. entityType + entityId 唯一；
2. 保存时 upsert；
3. SEO check 返回评分；
4. 检查 title、description、canonical、jsonLd 是否存在；
5. 后台操作写入 admin\_logs；
6. Swagger 注解完整。

请输出完整代码。

## 10.2 JSON-LD 生成器

请开发 JSON-LD 生成工具。

需要支持：
1. SoftwareApplication；
2. FAQPage；
3. BreadcrumbList；
4. ItemList；
5. Article；
6. NewsArticle；
7. WebPage；
8. HowTo。

要求：
1. 输入页面类型和页面数据；
2. 返回合法 JSON-LD；
3. 工具详情页生成 SoftwareApplication + FAQPage + BreadcrumbList；
4. 榜单页生成 ItemList；
5. GEO 页面生成 WebPage + ItemList + FAQPage；
6. 指南页生成 HowTo + FAQPage；
7. 不要生成空字段；
8. 提供 TypeScript 类型。

请输出完整工具函数和使用示例。

## 10.3 Sitemap 模块

请开发 SitemapModule。

需要生成：
- sitemap.xml
- sitemap-tools.xml
- sitemap-categories.xml
- sitemap-tags.xml
- sitemap-news.xml
- sitemap-topics.xml
- sitemap-ranks.xml
- sitemap-geo.xml
- sitemap-scenes.xml
- sitemap-compare.xml
- sitemap-alternatives.xml
- sitemap-best.xml
- sitemap-guides.xml

要求：
1. 只包含 published 内容；
2. 每个 URL 包含 loc、lastmod、changefreq、priority；
3. 支持后台手动重新生成；
4. 内容发布后可触发更新；
5. Sitemap XML 格式正确；
6. 大量 URL 时支持拆分；
7. 生成失败写日志并上报 Sentry。

请输出完整代码。

# 十一、GEO / AEO 模块提示词

## 11.1 AI 问题库模块

请开发 AI导航平台 AI 问题库模块 GeoQuestionModule。

接口：
GET /admin/geo/questions
POST /admin/geo/questions
PATCH /admin/geo/questions/:id
DELETE /admin/geo/questions/:id
GET /geo/questions/hot
GET /geo/questions/:slug

字段：
- question
- slug
- intent
- categoryId
- tagId
- priority
- source
- answerPageUrl
- searchVolume
- aiQueryHeat
- status

要求：
1. slug 唯一；
2. question 不允许重复；
3. 支持按 intent、status、keyword、priority 筛选；
4. 热门问题只返回 published；
5. 后台操作写入 admin\_logs；
6. Swagger 注解完整。

请输出完整代码。

## 11.2 GEO 页面模块

请开发 AI导航平台 GEO 页面模块 GeoPageModule。

公开接口：
GET /geo/:type/:slug
GET /scene/:slug
GET /compare/:slug
GET /alternative/:slug
GET /best/:slug
GET /guide/:slug

后台接口：
GET /admin/geo/pages
POST /admin/geo/pages
GET /admin/geo/pages/:id
PATCH /admin/geo/pages/:id
DELETE /admin/geo/pages/:id
PATCH /admin/geo/pages/:id/status
POST /admin/geo/pages/:id/check

页面类型：
scene
compare
alternative
best
faq
guide
industry
persona
pricing

要求：
1. slug 唯一；
2. type + slug 能定位页面；
3. 公开接口只返回 published 页面；
4. 页面可绑定多个工具；
5. 页面可绑定多个 FAQ；
6. 页面可配置 SEO；
7. 页面发布后同步 Typesense；
8. 页面发布后更新 Sitemap；
9. 页面发布后更新 llms\_entries；
10. 后台操作写入 admin\_logs；
11. 返回 JSON-LD；
12. 使用 Redis 缓存 geo:{type}:{slug}。

请输出完整代码。

## 11.3 GEO 健康检查

请开发 GEO 页面健康检查功能。

接口：
POST /admin/geo/pages/:id/check

检查项和分值：
- conclusion 是否存在：15 分
- targetQuestion 是否存在：10 分
- relatedTools 是否不少于 3 个：15 分
- recommendationLogic 是否存在：10 分
- FAQ 是否不少于 5 个：15 分
- comparisonData 是否存在：10 分
- SEO Title / Description 是否存在：10 分
- JSON-LD 是否正常：10 分
- lastReviewedAt / updatedAt 是否存在：5 分

要求：
1. 返回 geoScore；
2. 返回每一项检查结果；
3. 更新 geo\_pages.geo\_score；
4. 低于 70 分标记 warning；
5. 后台可显示检查结果。

请输出完整代码。

## 11.4 llms.txt 模块

请开发 LlmsModule。

公开接口：
GET /llms.txt
GET /llms-full.txt

后台接口：
GET /admin/llms/entries
POST /admin/llms/entries
PATCH /admin/llms/entries/:id
DELETE /admin/llms/entries/:id
POST /admin/llms/regenerate

要求：
1. llms\_entries 用于管理条目；
2. /llms.txt 输出 Markdown 文本；
3. /llms-full.txt 输出更完整的站点索引；
4. 内容包含网站简介、核心页面、重点分类、榜单、GEO 页面、更新时间；
5. 支持后台手动重新生成；
6. 重点工具、重点 GEO 页面可加入 llms\_entries；
7. 生成失败写日志；
8. 后台操作写入 admin\_logs。

请输出完整代码。

# 十二、GEO 页面前端提示词

## 12.1 场景页模板

请开发 AI导航平台场景页模板。

页面路径：
/scene/[slug]

技术：
Next.js App Router + TypeScript + Tailwind CSS。

数据来源：
GET /scene/:slug

页面结构：
1. H1；
2. 一句话结论；
3. 目标问题；
4. 适合人群；
5. 推荐工具组合；
6. 免费方案；
7. 进阶方案；
8. 推荐工作流；
9. FAQ；
10. 相关页面；
11. 更新时间。

SEO 要求：
1. 使用 generateMetadata；
2. 渲染 JSON-LD；
3. HTML 中必须包含正文内容；
4. 支持 404；
5. 移动端适配。

设计要求：
- 背景 #f7f3ef；
- 卡片 #FFFDF9；
- 主色 #1AA049；
- 内容宽度 1280px；
- ToolCard 复用。

请输出完整页面代码、组件和类型定义。

## 12.2 对比页模板

请开发 AI导航平台对比页模板。

页面路径：
/compare/[slug]

数据来源：
GET /compare/:slug

页面结构：
1. H1；
2. 一句话结论；
3. 核心区别总览；
4. 对比表；
5. 工具 A 更适合谁；
6. 工具 B 更适合谁；
7. 功能对比；
8. 价格对比；
9. 使用体验对比；
10. 最终选择建议；
11. FAQ；
12. 相关页面。

要求：
- 支持 comparisonData 渲染；
- 支持多个工具对比；
- SEO metadata 正常；
- JSON-LD 正常；
- 移动端表格可横向滚动；
- 工具卡片可点击进入详情页。

请输出完整代码。

## 12.3 替代品页模板

请开发 AI导航平台替代品页模板。

页面路径：
/alternative/[slug]

数据来源：
GET /alternative/:slug

页面结构：
1. H1；
2. 一句话结论；
3. 为什么需要替代品；
4. 替代工具总览；
5. 免费替代品；
6. 国产替代品；
7. 开源替代品；
8. 选择建议；
9. FAQ；
10. 相关页面。

要求：
- 使用 ToolCard；
- 推荐理由清晰展示；
- 支持 role 字段；
- SEO metadata 正常；
- JSON-LD 正常；
- 移动端适配。

请输出完整代码。

## 12.4 最佳工具页模板

请开发 AI导航平台最佳工具页模板。

页面路径：
/best/[slug]

数据来源：
GET /best/:slug

页面结构：
1. H1；
2. 一句话结论；
3. 推荐工具总览；
4. 推荐标准；
5. 工具详细介绍；
6. 怎么选择适合自己的工具；
7. FAQ；
8. 相关页面；
9. 更新时间。

要求：
- 支持排名；
- 支持推荐理由；
- 支持对比表；
- 使用 ToolCard；
- SEO metadata 正常；
- JSON-LD 正常；
- 移动端适配。

请输出完整代码。

# 十三、后台 GEO 管理提示词

## 13.1 AI 问题库后台页面

请开发后台 AI 问题库管理页面。

路径：
/admin/geo/questions

功能：
1. 问题列表；
2. 关键词搜索；
3. intent 筛选；
4. status 筛选；
5. priority 排序；
6. 新增问题；
7. 编辑问题；
8. 删除问题；
9. 关联分类；
10. 关联标签；
11. 绑定 answerPageUrl。

接口：
GET /admin/geo/questions
POST /admin/geo/questions
PATCH /admin/geo/questions/:id
DELETE /admin/geo/questions/:id

要求：
- 使用后台 Layout；
- 使用 DataTable；
- 表单用 Drawer 或 Dialog；
- 删除需要确认；
- 只有管理员/编辑可访问。

请输出完整代码。

## 13.2 GEO 页面后台管理

请开发后台 GEO 页面管理页面。

路径：
/admin/geo/pages

功能：
1. GEO 页面列表；
2. type 筛选；
3. status 筛选；
4. geoScore 筛选；
5. 新增 GEO 页面；
6. 编辑 GEO 页面；
7. 绑定工具；
8. 编辑 FAQ；
9. 编辑 SEO；
10. 执行 GEO 健康检查；
11. 发布 / 下架；
12. 删除。

接口：
GET /admin/geo/pages
POST /admin/geo/pages
PATCH /admin/geo/pages/:id
POST /admin/geo/pages/:id/check
PATCH /admin/geo/pages/:id/status

要求：
- 页面类型包括 scene、compare、alternative、best、guide；
- geoScore 低于 70 分显示警告；
- 发布前必须执行健康检查；
- 表单支持 Markdown；
- 支持工具多选；
- 支持 FAQ 动态增删；
- 支持 SEO 编辑。

请输出完整代码。

# 十四、排行榜与内容模块提示词

## 14.1 榜单模块

请开发 AI导航平台榜单模块 RankModule。

接口：
GET /ranks
GET /ranks/:slug
GET /admin/ranks
POST /admin/ranks
PATCH /admin/ranks/:id
PUT /admin/ranks/:id/items
POST /admin/ranks/:id/regenerate

要求：
1. 支持 Top100、周榜、月榜、免费榜、国产榜、分类榜；
2. 榜单详情返回排名、工具、分数、上榜理由；
3. 后台可拖拽排序或提交 position；
4. 支持混合评分；
5. 榜单页输出 ItemList JSON-LD；
6. 榜单发布后进入 Sitemap；
7. 后台操作写入 admin\_logs。

请输出完整代码。

## 14.2 资讯模块

请开发 AI导航平台资讯模块 NewsModule。

接口：
GET /news
GET /news/:slug
GET /admin/news
POST /admin/news
PATCH /admin/news/:id
DELETE /admin/news/:id
PATCH /admin/news/:id/status

字段：
title
slug
summary
content
cover
sourceName
sourceUrl
originalUrl
relatedTools
status
publishedAt

要求：
1. 资讯必须保留来源；
2. 支持关联工具；
3. 发布后同步 Typesense；
4. 发布后进入 Sitemap；
5. 资讯详情输出 NewsArticle JSON-LD；
6. 后台操作写入 admin\_logs。

请输出完整代码。

## 14.3 专题模块

请开发 AI导航平台专题模块 TopicModule。

接口：
GET /topics
GET /topics/:slug
GET /admin/topics
POST /admin/topics
PATCH /admin/topics/:id
DELETE /admin/topics/:id
PATCH /admin/topics/:id/status

要求：
1. 专题支持 Markdown 正文；
2. 支持关联多个工具；
3. 支持推荐理由；
4. 支持 FAQ；
5. 支持 SEO；
6. 发布后进入 Sitemap；
7. 重点专题可加入 llms\_entries；
8. 后台操作写入 admin\_logs。

请输出完整代码。

# 十五、部署提示词

## 15.1 Docker Compose

请为 AI导航平台生成生产可用的 Docker Compose 配置。

服务包括：
- frontend
- backend
- postgres
- redis
- typesense
- nginx

要求：
1. frontend 使用 Next.js build；
2. backend 使用 NestJS build；
3. PostgreSQL 16；
4. Redis 7；
5. Typesense latest；
6. 所有服务使用 restart: always；
7. postgres、redis、typesense 使用 volume；
8. 使用 .env 管理环境变量；
9. nginx 暴露 80 和 443；
10. backend depends\_on postgres、redis、typesense；
11. 提供 docker-compose.yml；
12. 提供 .env.example；
13. 提供启动命令；
14. 提供常见排错说明。

请输出完整配置。

## 15.2 Nginx 配置

请为 AI导航平台生成 Nginx 配置。

需求：
1. 反向代理前端；
2. /api/ 转发到 backend；
3. 支持 /sitemap\*.xml；
4. 支持 /robots.txt；
5. 支持 /llms.txt；
6. 支持 /llms-full.txt；
7. 开启 gzip；
8. 添加安全 headers；
9. 静态资源缓存；
10. HTTP 跳转 HTTPS；
11. 支持 Let's Encrypt 证书路径。

请输出 nginx.conf 和站点配置。

## 15.3 GitHub Actions

请为 AI导航平台生成 GitHub Actions 部署流程。

要求：
1. main 分支部署生产；
2. 安装依赖；
3. 运行 lint；
4. 构建 frontend；
5. 构建 backend；
6. 通过 SSH 登录服务器；
7. 拉取最新代码；
8. 执行 docker compose build；
9. 执行 prisma migrate deploy；
10. 重启服务；
11. 执行 health check；
12. 部署失败停止流程；
13. secrets 使用 GitHub Secrets。

请输出完整 workflow yml。

# 十六、测试提示词

## 16.1 后端接口测试

请为以下 NestJS 模块编写接口测试。

模块：
{模块名称}

要求：
1. 使用 Jest；
2. 测试成功场景；
3. 测试参数错误；
4. 测试无权限；
5. 测试数据不存在；
6. 测试重复数据；
7. 如果涉及后台操作，测试 admin\_logs 是否写入；
8. 如果涉及搜索同步，mock SearchSyncService；
9. 如果涉及缓存，mock CacheService。

请输出测试文件和运行命令。

## 16.2 前端页面测试

请为以下 Next.js 页面设计测试方案。

页面：
{页面路径}

要求检查：
1. 页面是否正常渲染；
2. loading 状态；
3. empty 状态；
4. error 状态；
5. 移动端布局；
6. SEO metadata；
7. 关键按钮点击；
8. API 请求失败；
9. 404 状态；
10. 可访问性基础检查。

请输出测试用例清单和必要代码。

## 16.3 SEO / GEO 检查提示词

请检查以下页面是否符合 AI导航平台 SEO / GEO 标准。

页面类型：
{工具详情页 / 分类页 / GEO 页面 / 对比页 / 替代品页 / 最佳工具页}

页面内容：
{粘贴页面内容}

检查项：
1. H1 是否清晰；
2. 是否有一句话结论；
3. 是否明确回答目标问题；
4. SEO Title 是否合适；
5. SEO Description 是否合适；
6. 是否有 FAQ；
7. 是否有推荐理由；
8. 是否有对比表；
9. 是否有内链；
10. 是否适合 AI 引擎引用；
11. 是否有夸大或无法核实内容。

请输出：
- SEO 分数；
- GEO 分数；
- 问题列表；
- 修改建议；
- 优化后的标题和描述。

# 十七、批量内容生成提示词

## 17.1 批量生成工具 FAQ

请为以下 AI 工具批量生成 FAQ。

工具列表：
{工具列表}

每个工具生成 5 个 FAQ：
1. 工具是什么；
2. 是否免费；
3. 是否支持中文；
4. 适合哪些人；
5. 有哪些替代品。

要求：
- 不要编造无法确认的信息；
- 不确定的信息写“需核实”；
- 回答简洁清晰；
- 输出 CSV 格式；
- 字段包括 tool\_slug, question, answer, sort\_order。

## 17.2 批量生成 GEO 问题

请根据以下分类和标签生成 AI 问题库。

分类：
{分类列表}

标签：
{标签列表}

要求：
1. 每个分类至少生成 10 个问题；
2. 问题类型包括 recommendation、comparison、alternative、how\_to、free\_tools、domestic\_tools、use\_case；
3. 问题要像真实用户会问 AI 的问题；
4. 不要生成重复问题；
5. 输出 CSV 格式；
6. 字段包括 question, slug, intent, category\_slug, tag\_slug, priority, answer\_page\_url, status。

## 17.3 批量生成 GEO 页面草案

请根据以下 AI 问题生成 GEO 页面草案。

问题列表：
{问题列表}

要求：
1. 判断页面类型：scene / best / alternative / compare / guide；
2. 生成 title；
3. 生成 slug；
4. 生成 summary；
5. 生成 conclusion；
6. 生成 target\_question；
7. 给出推荐工具占位；
8. 给出 FAQ；
9. 输出 CSV 或 Markdown；
10. 不要生成空泛内容；
11. 不确定工具时标记“待绑定工具”。

请输出适合导入后台的结构化结果。

# 十八、代码审查提示词

请作为高级全栈工程师审查以下代码。

审查重点：
1. 是否符合项目架构；
2. 是否有 TypeScript 类型问题；
3. 是否有安全风险；
4. 是否有权限遗漏；
5. 是否有 N+1 查询；
6. 是否正确使用 Prisma transaction；
7. 是否正确处理异常；
8. 是否有 Swagger 注解；
9. 是否写入 admin\_logs；
10. 是否考虑 Redis 缓存；
11. 是否考虑 Typesense 同步；
12. 是否考虑 Sitemap / llms 更新；
13. 是否有重复代码；
14. 是否适合长期维护。

请输出：
- 严重问题；
- 中等问题；
- 优化建议；
- 是否建议合并。

# 十九、Bug 修复提示词

请帮我定位并修复以下 Bug。

项目技术栈：
Next.js + NestJS + Prisma + PostgreSQL + Redis + Typesense。

Bug 描述：
{描述问题}

复现步骤：
{步骤}

预期结果：
{预期}

实际结果：
{实际}

相关代码：
{粘贴代码}

要求：
1. 先分析可能原因；
2. 给出最小修复方案；
3. 不要大范围重构；
4. 保持现有架构；
5. 修改后说明影响范围；
6. 给出测试方法；
7. 如果涉及数据，说明是否需要 migration；
8. 如果涉及缓存或搜索索引，说明是否需要清理或重建。

请输出修复代码。

# 二十、最终使用建议

## 20.1 推荐开发方式

每次只让 AI 做一个明确任务。

错误方式：

帮我把后台都做完。

正确方式：

请开发后台工具管理页面，包括列表、筛选、新增、编辑、删除和上下架。

## 20.2 每次任务必须带上

* 当前模块；
* API 路径；
* 数据库表；
* 权限要求；
* UI 要求；
* 验收标准；
* 是否需要 SEO / GEO；
* 是否需要 Typesense；
* 是否需要 Sitemap / llms。

## 20.3 每次代码生成后必须检查

* 能否运行；
* 是否有类型错误；
* 是否破坏已有功能；
* 是否有权限漏洞；
* 是否写死数据；
* 是否缺少错误处理；
* 是否缺少日志；
* 是否遗漏缓存和索引同步。

# 二十一、最终结论

这套提示词库的作用是：

把复杂项目拆成 AI 编程工具可以稳定执行的任务。

本项目不是普通 CRUD，而是：

AI 工具导航
+
后台内容中台
+
Typesense 搜索
+
SEO 页面
+
GEO 页面
+
llms.txt
+
Programmatic SEO

所以每个提示词都必须明确架构边界和验收标准。

只要严格按这套提示词执行，可以大幅减少：

* 代码跑偏；
* 页面风格不统一；
* 后端结构混乱；
* SEO/GEO 遗漏；
* 搜索索引不同步；
* 后台无法运营。

# 二十二、版本记录

| 版本 | 日期 | 说明 |
| --- | --- | --- |
| V1.0 | 2026-06-17 | 完成 Cursor / Claude Code 开发提示词库 |