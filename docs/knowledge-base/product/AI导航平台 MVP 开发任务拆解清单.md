# AI导航平台 MVP 开发任务拆解清单 V1.0

# 一、文档信息

| 项目 | 内容 |
| --- | --- |
| 文档名称 | MVP 开发任务拆解清单 |
| 项目名称 | AI导航平台 |
| 当前版本 | V1.0 |
| 更新时间 | 2026-06-17 |
| 适用阶段 | MVP 开发执行 |
| 技术栈 | Next.js + NestJS + PostgreSQL + Redis + Typesense |
| 使用对象 | 开发人员、AI 编程工具、外包团队、测试人员 |
| 目标 | 把路线图拆成可执行任务卡 |

# 二、任务拆解原则

本项目不能按“先做页面，再补后端”的方式随意开发。

必须按以下原则执行：

1. **先基础设施，后业务功能**；
2. **先数据库模型，后 API，再前端页面**；
3. **先工具系统，后资讯专题**；
4. **先搜索，后复杂推荐**；
5. **先 SEO/GEO 底层能力，后批量内容生成**；
6. **先后台可运营，后商业化**；
7. **每个任务必须有验收标准**；
8. **所有任务必须能被拆给 AI 编程工具执行**。

# 三、任务优先级定义

| 优先级 | 含义 |
| --- | --- |
| P0 | MVP 必须完成，不完成不能上线 |
| P1 | MVP 建议完成，上线后也可快速补 |
| P2 | V1.1 / V2 功能 |
| P3 | 长期规划 |

# 四、任务状态定义

| 状态 | 含义 |
| --- | --- |
| TODO | 未开始 |
| DOING | 开发中 |
| REVIEW | 待代码审查 |
| TESTING | 测试中 |
| DONE | 已完成 |
| BLOCKED | 被阻塞 |

# 五、Sprint 0：项目准备任务

## TASK-0001：确认项目仓库结构

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 负责人 | 技术负责人 |
| 依赖 | 无 |
| 交付物 | GitHub 仓库、前后端目录结构 |

任务内容：

* 创建 GitHub 仓库；
* 建立 frontend/；
* 建立 backend/；
* 建立 docs/；
* 建立 docker/；
* 建立 .env.example；
* 建立 README.md。

验收标准：

* 仓库可 clone；
* 目录结构清晰；
* README 有项目启动说明；
* .env.example 包含必要环境变量。

## TASK-0002：整理初始分类表

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 负责人 | 产品 / 运营 |
| 交付物 | categories.csv |

初始分类至少包含：

* AI聊天；
* AI写作；
* AI绘画；
* AI视频；
* AI编程；
* AI办公；
* AI PPT；
* AI语音；
* AI音乐；
* AI设计；
* AI电商；
* AI营销；
* AI教育；
* AI论文；
* AI Agent；
* 开源项目；
* API 平台；
* AI数字人；
* AI搜索；
* AI自动化。

验收标准：

* 每个分类有 name；
* 每个分类有 slug；
* 每个分类有 description；
* slug 使用英文小写短横线。

## TASK-0003：整理初始标签表

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 负责人 | 产品 / 运营 |
| 交付物 | tags.csv |

标签至少包含：

* 免费；
* 付费；
* Freemium；
* 国产；
* 支持中文；
* 开源；
* API；
* 无需科学上网；
* GPT；
* Claude；
* Gemini；
* Midjourney；
* Stable Diffusion；
* 视频生成；
* 图片生成；
* 文本生成；
* 编程；
* 自媒体；
* 电商；
* 学生；
* 企业；
* 小红书；
* 抖音；
* 跨境电商。

验收标准：

* 每个标签有 name；
* 每个标签有 slug；
* 标签不重复；
* slug 可用于 URL。

## TASK-0004：整理初始 AI 问题库

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 负责人 | 产品 / 运营 |
| 交付物 | geo\_questions.csv |

首批至少 100 个问题。

问题类型：

* 推荐类；
* 对比类；
* 替代品类；
* 免费工具类；
* 国产工具类；
* 场景解决方案类；
* 使用教程类。

示例：

有哪些好用的 AI 视频工具？
ChatGPT 有哪些替代品？
Cursor 和 Augment 哪个更适合写代码？
做小红书内容用什么 AI 工具？
免费的 AI PPT 工具有哪些？
国产 AI 绘画工具有哪些？
适合电商商品图的 AI 工具有哪些？

验收标准：

* 每个问题有 question；
* 每个问题有 intent；
* 每个问题可关联分类；
* 每个问题可映射到未来 GEO 页面。

# 六、Sprint 1：基础架构任务

## TASK-0101：初始化 Next.js 前端项目

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 技术 | Next.js + TypeScript |
| 交付物 | 可运行前端项目 |

任务内容：

* 初始化 Next.js；
* 启用 App Router；
* 配置 TypeScript；
* 配置 Tailwind CSS；
* 配置 ESLint；
* 配置 Prettier；
* 配置基础页面结构。

验收标准：

* pnpm dev 可启动；
* 首页可访问；
* Tailwind 生效；
* TypeScript 无报错；
* ESLint 无严重错误。

## TASK-0102：配置 UI 基础主题

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 依赖 | TASK-0101 |
| 交付物 | Tailwind theme config |

任务内容：

配置颜色 Token：

#f7f3ef
#1AA049
#111111
#5F5A54
#DED8D0
#FFFDF9
#E8F6EC
#101510

配置：

* 字体；
* 圆角；
* 阴影；
* 页面宽度；
* 响应式断点。

验收标准：

* 页面背景为 #f7f3ef；
* 主按钮为绿色；
* ToolCard 可使用设计 Token；
* 移动端断点正常。

## TASK-0103：初始化 NestJS 后端项目

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 技术 | NestJS |
| 交付物 | 可运行后端项目 |

任务内容：

* 初始化 NestJS；
* 配置 TypeScript；
* 配置 ConfigModule；
* 配置全局异常过滤器；
* 配置统一返回结构；
* 配置 Swagger；
* 配置 CORS。

验收标准：

* pnpm start:dev 可启动；
* /api/docs 可访问；
* /api/health 可访问；
* 错误响应格式统一。

## TASK-0104：配置 PostgreSQL + Prisma

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 技术 | PostgreSQL + Prisma |
| 交付物 | Prisma 可连接数据库 |

任务内容：

* 安装 Prisma；
* 配置 DATABASE\_URL；
* 创建 PrismaService；
* 创建基础 migration；
* 连接 PostgreSQL；
* 测试数据库读写。

验收标准：

* Prisma 能连接数据库；
* migration 能执行；
* 后端服务能注入 PrismaService；
* 数据库连接失败时有明确错误日志。

## TASK-0105：配置 Redis

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 技术 | Redis |
| 交付物 | CacheService |

任务内容：

* 配置 Redis 连接；
* 建立 CacheModule；
* 建立 CacheService；
* 支持 get/set/del；
* 支持 TTL；
* 增加连接异常处理。

验收标准：

* 后端能读写 Redis；
* Redis 异常不导致服务崩溃；
* 支持缓存 key 管理。

## TASK-0106：配置 Typesense

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 技术 | Typesense |
| 交付物 | TypesenseService |

任务内容：

* 配置 Typesense 容器；
* 配置 Typesense API Key；
* 创建 TypesenseService；
* 支持连接测试；
* 预留 collection 创建方法。

验收标准：

* 后端能连接 Typesense；
* /api/health/typesense 返回正常；
* Typesense 连接异常有日志。

## TASK-0107：编写 Docker Compose

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 技术 | Docker |
| 交付物 | docker-compose.yml |

服务包括：

* frontend；
* backend；
* postgres；
* redis；
* typesense；
* nginx。

验收标准：

* docker compose up -d 可启动；
* 所有容器状态正常；
* 前端可访问；
* 后端可访问；
* PostgreSQL、Redis、Typesense 可连接。

# 七、Sprint 2：用户与权限任务

## TASK-0201：实现 users / admins 数据模型

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 依赖 | Prisma |
| 交付物 | Prisma schema + migration |

数据表：

* users；
* admins；
* admin\_logs。

验收标准：

* migration 成功；
* users.email 唯一；
* admins.email 唯一；
* 支持管理员角色字段；
* 支持创建默认超级管理员。

## TASK-0202：实现用户注册接口

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 接口 | POST /auth/register |

任务内容：

* 校验邮箱；
* 校验密码；
* 检查邮箱是否存在；
* 密码加密；
* 创建用户；
* 返回 JWT。

验收标准：

* 用户可注册；
* 重复邮箱不能注册；
* 密码不明文存储；
* 返回 token；
* Swagger 有接口说明。

## TASK-0203：实现用户登录接口

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 接口 | POST /auth/login |

任务内容：

* 校验邮箱和密码；
* 生成 JWT；
* 更新 last\_login\_at；
* 登录失败限流。

验收标准：

* 正确密码可登录；
* 错误密码返回错误；
* token 可用于访问 /auth/me；
* 登录失败多次触发限制。

## TASK-0204：实现管理员登录接口

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 接口 | POST /admin/auth/login |

任务内容：

* 管理员单独登录；
* 使用 Admin JWT Secret；
* 返回 admin\_token；
* 写入登录日志。

验收标准：

* 管理员可登录；
* 普通用户 token 不能访问后台；
* 管理员登录记录 admin\_logs。

## TASK-0205：实现权限 Guard

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 技术 | NestJS Guard |

需要实现：

* JwtAuthGuard；
* OptionalJwtGuard；
* AdminJwtGuard；
* RolesGuard。

验收标准：

* 未登录不能收藏；
* 普通用户不能访问后台；
* editor/admin/super\_admin 权限可区分；
* 无权限返回 403。

# 八、Sprint 3：工具核心任务

## TASK-0301：实现工具相关数据模型

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 交付物 | Prisma models |

需要实现：

* tools；
* tool\_contents；
* tool\_faqs；
* tool\_screenshots；
* tool\_alternatives；
* categories；
* tags；
* tool\_categories；
* tool\_tags；
* seo\_meta。

验收标准：

* migration 成功；
* tools.slug 唯一；
* category.slug 唯一；
* tag.slug 唯一；
* 工具支持多分类；
* 工具支持多标签。

## TASK-0302：实现后台新增工具接口

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 接口 | POST /admin/tools |

任务内容：

* 接收工具基础信息；
* 接收 tool\_contents；
* 接收 FAQ；
* 接收分类；
* 接收标签；
* 接收 SEO；
* 使用事务保存；
* 写入 admin\_logs。

验收标准：

* 后台可新增工具；
* slug 重复会报错；
* 官网 URL 重复给出提示；
* 工具内容、FAQ、分类、标签保存正确；
* 操作写入日志。

## TASK-0303：实现后台工具列表接口

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 接口 | GET /admin/tools |

支持筛选：

* keyword；
* status；
* category；
* tag；
* isFree；
* supportChinese；
* needVpn；
* geoScoreMin。

验收标准：

* 支持分页；
* 支持关键词搜索；
* 支持状态筛选；
* 支持分类标签筛选；
* 返回字段适合后台表格展示。

## TASK-0304：实现前台工具列表接口

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 接口 | GET /tools |

任务内容：

* 只返回 published 工具；
* 支持分页；
* 支持分类、标签、免费、中文、科学上网筛选；
* 支持排序。

验收标准：

* 游客可访问；
* 草稿工具不显示；
* 分页正常；
* 筛选正常。

## TASK-0305：实现工具详情接口

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 接口 | GET /tools/:slug |

返回内容：

* 工具基础信息；
* 内容扩展；
* FAQ；
* 分类；
* 标签；
* 截图；
* 替代工具；
* SEO；
* JSON-LD。

验收标准：

* 详情页数据完整；
* 不存在 slug 返回 404；
* 返回 GEO 所需字段；
* Redis 缓存可用。

## TASK-0306：实现分类与标签接口

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 接口 | GET /categories / GET /tags |

任务内容：

* 分类列表；
* 分类详情；
* 标签列表；
* 标签详情；
* 后台分类标签 CRUD。

验收标准：

* 分类页可展示工具；
* 标签页可展示工具；
* 分类和标签有 SEO 信息；
* 后台可新增、编辑、删除。

# 九、Sprint 4：后台管理任务

## TASK-0401：开发后台基础布局

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 技术 | Next.js Admin |

包含：

* 后台登录页；
* 后台 Layout；
* 侧边栏；
* 顶部栏；
* 权限拦截；
* 退出登录。

验收标准：

* 管理员登录后进入后台；
* 未登录访问后台跳转登录；
* 普通用户无法进入后台；
* 菜单结构清晰。

## TASK-0402：开发后台工具管理页面

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |

页面包括：

* 工具列表；
* 新增工具；
* 编辑工具；
* 删除工具；
* 上下架；
* 分类绑定；
* 标签绑定；
* FAQ 编辑；
* SEO 编辑。

验收标准：

* 运营可通过后台完成工具录入；
* 支持编辑所有核心字段；
* 支持上传 Logo；
* 表单校验完整；
* 保存后前台可访问。

## TASK-0403：开发后台分类管理页面

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |

功能：

* 分类列表；
* 新增分类；
* 编辑分类；
* 删除分类；
* SEO 编辑；
* 排序。

验收标准：

* 分类 slug 唯一；
* 删除前检查关联工具；
* 前台分类页同步更新。

## TASK-0404：开发后台标签管理页面

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |

功能：

* 标签列表；
* 新增标签；
* 编辑标签；
* 删除标签；
* SEO 编辑；
* 标签颜色。

验收标准：

* 标签 slug 唯一；
* 删除前检查关联工具；
* 前台标签页同步更新。

## TASK-0405：开发文件上传功能

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 接口 | POST /admin/upload/image |

任务内容：

* 图片上传；
* MIME 校验；
* 大小限制；
* UUID 文件名；
* 上传对象存储；
* 返回 URL。

验收标准：

* 可上传 Logo；
* 可上传截图；
* 非图片不能上传；
* 超过 5MB 拒绝；
* 返回 CDN URL。

# 十、Sprint 5：搜索任务

## TASK-0501：创建 Typesense Collections

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| Collections | tools、geo\_pages、news |

任务内容：

* 创建 tools collection；
* 创建 geo\_pages collection；
* 创建 news collection；
* 配置字段；
* 配置 facet；
* 配置默认排序字段。

验收标准：

* Collections 创建成功；
* 可写入文档；
* 可搜索文档；
* 可通过 facet 筛选。

## TASK-0502：实现工具索引同步

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 模块 | SearchSyncModule |

触发场景：

* 新增工具；
* 编辑工具；
* 发布工具；
* 下架工具；
* 删除工具。

验收标准：

* 工具保存后自动同步 Typesense；
* 下架工具从索引移除；
* 同步失败写入 search\_sync\_logs；
* 后台可查看同步状态。

## TASK-0503：实现综合搜索接口

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 接口 | GET /search |

支持：

* q；
* type；
* category；
* tag；
* isFree；
* supportChinese；
* needVpn；
* sortBy。

验收标准：

* 搜索响应快；
* 支持模糊搜索；
* 支持筛选；
* 支持工具、资讯、GEO 页面；
* Typesense 异常时可降级。

## TASK-0504：开发搜索页面

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 页面 | /search |

功能：

* 搜索框；
* 搜索建议；
* 筛选栏；
* 工具结果；
* GEO 页面结果；
* 资讯结果；
* 无结果推荐。

验收标准：

* 输入关键词能搜索；
* 支持筛选；
* 移动端可用；
* 无结果页友好。

## TASK-0505：实现热门搜索

| 项目 | 内容 |
| --- | --- |
| 优先级 | P1 |
| 接口 | GET /search/hot |

任务内容：

* 记录 search\_logs；
* 汇总热门搜索；
* Redis 缓存；
* 首页展示热门搜索词。

验收标准：

* 搜索词被记录；
* 热门搜索可查询；
* 首页可展示。

# 十一、Sprint 6：SEO 任务

## TASK-0601：实现 SEO Meta 管理

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 模块 | SeoModule |

功能：

* 获取 SEO；
* 保存 SEO；
* 支持 entity\_type；
* 支持 JSON-LD；
* 支持 robots；
* 支持 canonical。

验收标准：

* 工具、分类、标签、GEO 页面可配置 SEO；
* 前台页面能读取并渲染；
* 后台可编辑。

## TASK-0602：实现 Sitemap 生成

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 模块 | SitemapModule |

生成：

* sitemap.xml；
* sitemap-tools.xml；
* sitemap-categories.xml；
* sitemap-tags.xml；
* sitemap-geo.xml；
* sitemap-news.xml；
* sitemap-topics.xml。

验收标准：

* Sitemap 可访问；
* 只包含 published 页面；
* URL 正确；
* lastmod 正确；
* 后台可手动重新生成。

## TASK-0603：实现 JSON-LD

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |

页面类型：

* 工具详情页；
* 分类页；
* 榜单页；
* 新闻页；
* GEO 页面。

验收标准：

* 工具页输出 SoftwareApplication；
* FAQ 输出 FAQPage；
* 榜单输出 ItemList；
* 面包屑输出 BreadcrumbList；
* JSON-LD 格式正确。

## TASK-0604：实现 robots.txt

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 接口 | GET /robots.txt |

验收标准：

* 生产环境允许抓取；
* 测试环境禁止抓取；
* 包含 Sitemap 地址；
* 后台可配置。

# 十二、Sprint 7：GEO / AEO 任务

## TASK-0701：实现 AI 问题库数据模型与接口

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 表 | geo\_questions |

接口：

* GET /admin/geo/questions；
* POST /admin/geo/questions；
* PATCH /admin/geo/questions/:id；
* DELETE /admin/geo/questions/:id；
* GET /geo/questions/hot。

验收标准：

* 后台可新增问题；
* 问题可设置 intent；
* 问题可关联分类；
* 问题可关联落地页；
* 前台可展示热门问题。

## TASK-0702：实现 GEO 页面数据模型与接口

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 表 | geo\_pages |

页面类型：

* scene；
* compare；
* alternative；
* best；
* guide。

验收标准：

* 后台可创建 GEO 页面；
* 页面可绑定工具；
* 页面可绑定 FAQ；
* 页面可配置 SEO；
* 页面可发布；
* 前台可访问。

## TASK-0703：开发场景页模板

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 页面 | /scene/:slug |

结构：

* 一句话结论；
* 适合谁；
* 推荐工具组合；
* 使用流程；
* 免费方案；
* 进阶方案；
* FAQ；
* 相关页面。

验收标准：

* 页面可渲染；
* SEO 正常；
* JSON-LD 正常；
* 工具卡片展示正常；
* 移动端可用。

## TASK-0704：开发对比页模板

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 页面 | /compare/:slug |

结构：

* 对比结论；
* 对比表；
* 适合谁；
* 价格对比；
* 功能对比；
* 选择建议；
* FAQ。

验收标准：

* 支持两个或多个工具对比；
* 对比表可展示；
* 页面 SEO 正常；
* 可进入 Sitemap。

## TASK-0705：开发替代品页模板

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 页面 | /alternative/:slug |

结构：

* 原工具介绍；
* 替代工具列表；
* 替代理由；
* 免费替代；
* 国产替代；
* 开源替代；
* FAQ。

验收标准：

* 可展示替代工具；
* 支持推荐理由；
* SEO 正常；
* JSON-LD 正常。

## TASK-0706：开发最佳工具页模板

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 页面 | /best/:slug |

结构：

* 最佳推荐结论；
* Top 工具；
* 推荐理由；
* 对比表；
* 适合人群；
* FAQ。

验收标准：

* 可展示工具排名；
* 推荐理由清晰；
* 可作为 SEO/GEO 页面发布。

## TASK-0707：实现 GEO 健康检查

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 接口 | POST /admin/geo/pages/:id/check |

检查项：

* conclusion；
* target\_question；
* related\_tools；
* recommendation\_logic；
* FAQ；
* SEO；
* JSON-LD；
* 更新时间。

验收标准：

* 返回 geo\_score；
* 返回每项检查结果；
* 低于 70 分给出警告；
* 后台可查看。

## TASK-0708：实现 llms.txt

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 接口 | GET /llms.txt |

任务内容：

* 建立 llms\_entries；
* 后台可管理条目；
* 生成 llms.txt；
* 生成 llms-full.txt；
* 支持手动重新生成。

验收标准：

* /llms.txt 可访问；
* /llms-full.txt 可访问；
* 包含核心页面；
* 包含 GEO 页面；
* 更新后内容同步。

# 十三、Sprint 8：内容增长任务

## TASK-0801：实现榜单模块

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |

功能：

* 榜单列表；
* 榜单详情；
* 后台榜单管理；
* 榜单工具排序；
* 混合评分；
* 手动重新生成。

验收标准：

* Top100 可访问；
* 周榜可访问；
* 免费榜可访问；
* 后台可编辑排名；
* 榜单进入 Sitemap。

## TASK-0802：实现资讯模块

| 项目 | 内容 |
| --- | --- |
| 优先级 | P1 |

功能：

* 资讯列表；
* 资讯详情；
* 后台资讯管理；
* 来源字段；
* 关联工具；
* 同步 Typesense。

验收标准：

* 资讯可发布；
* 资讯可关联工具；
* 新闻页有 SEO；
* 可进入搜索。

## TASK-0803：实现专题模块

| 项目 | 内容 |
| --- | --- |
| 优先级 | P1 |

功能：

* 专题列表；
* 专题详情；
* 后台专题管理；
* 关联工具；
* SEO；
* FAQ。

验收标准：

* 专题可发布；
* 专题可关联工具；
* 专题可进入 Sitemap；
* 重点专题可进入 llms.txt。

# 十四、Sprint 9：测试任务

## TASK-0901：功能测试

测试范围：

* 首页；
* 工具列表；
* 工具详情；
* 搜索；
* 分类；
* 标签；
* 登录；
* 收藏；
* 后台；
* GEO 页面；
* Sitemap；
* llms.txt。

验收标准：

* P0 功能无阻塞 Bug；
* 表单校验正常；
* 权限控制正常；
* 404 / 500 正常。

## TASK-0902：SEO 测试

检查：

* Title；
* Description；
* Canonical；
* JSON-LD；
* Sitemap；
* robots；
* HTML 正文；
* 移动端适配。

验收标准：

* 核心页面可索引；
* Sitemap 无错误 URL；
* JSON-LD 无格式错误。

## TASK-0903：GEO 测试

检查：

* GEO 页面结论；
* 目标问题；
* FAQ；
* 推荐理由；
* 对比表；
* llms.txt；
* llms-full.txt；
* GEO 分数。

验收标准：

* 首批 GEO 页面分数 ≥ 70；
* llms.txt 包含重点页面；
* GEO 页面全部进入 Sitemap。

## TASK-0904：性能测试

检查：

* 首页首屏；
* 搜索响应；
* 工具详情；
* 后台列表；
* Typesense 查询；
* Redis 缓存。

验收标准：

* 首页首屏 ≤ 2.5 秒；
* 搜索 ≤ 1 秒；
* 工具详情 ≤ 2 秒；
* 后台列表 ≤ 2 秒。

# 十五、Sprint 10：上线任务

## TASK-1001：生产环境部署

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |

任务内容：

* 配置服务器；
* 安装 Docker；
* 配置 Nginx；
* 配置 SSL；
* 配置 PostgreSQL；
* 配置 Redis；
* 配置 Typesense；
* 配置对象存储；
* 配置 Sentry；
* 配置 GitHub Actions。

验收标准：

* 生产环境可访问；
* HTTPS 正常；
* API 正常；
* 后台正常。

## TASK-1002：初始化生产数据

导入：

* 500+ 工具；
* 20+ 分类；
* 100+ 标签；
* 100+ AI 问题；
* 30+ GEO 页面；
* 5+ 榜单；
* 10+ 专题；
* 50+ 资讯。

验收标准：

* 前台有真实内容；
* 搜索可搜到工具；
* GEO 页面可访问；
* Sitemap 包含初始化页面；
* llms.txt 包含核心页面。

## TASK-1003：上线检查

检查：

* 首页；
* 搜索；
* 工具详情；
* 分类；
* 标签；
* GEO 页面；
* 后台；
* Sitemap；
* robots；
* llms.txt；
* SSL；
* 数据库备份；
* Sentry；
* Typesense。

验收标准：

* 所有 P0 项通过；
* 无阻塞 Bug；
* 可正式公开访问。

# 十六、首批 GEO 页面建议清单

MVP 首批至少 30 个。

## 最佳工具页

/best/free-ai-tools
/best/free-ai-video-tools
/best/ai-tools-for-xiaohongshu
/best/ai-tools-for-ecommerce
/best/ai-coding-tools
/best/ai-ppt-tools
/best/ai-image-tools
/best/chinese-ai-tools

## 替代品页

/alternative/chatgpt
/alternative/midjourney
/alternative/cursor
/alternative/notion-ai
/alternative/runway

## 对比页

/compare/chatgpt-vs-claude
/compare/cursor-vs-augment
/compare/midjourney-vs-stable-diffusion
/compare/runway-vs-kling
/compare/gemini-vs-chatgpt

## 场景页

/scene/short-video
/scene/xiaohongshu
/scene/ecommerce
/scene/code
/scene/ppt
/scene/paper
/scene/logo
/scene/wechat

## 指南页

/guide/how-to-choose-ai-video-tools
/guide/how-to-use-ai-for-xiaohongshu
/guide/how-to-use-ai-for-ecommerce
/guide/how-to-choose-ai-coding-tools

# 十七、AI 编程工具任务提示词模板

给 Cursor / Claude Code 使用。

## 17.1 后端任务提示词模板

你现在是本项目的高级 NestJS 后端工程师。

请根据以下任务开发功能：

任务名称：
【填写任务名】

项目技术栈：
NestJS + Prisma + PostgreSQL + Redis + Typesense + TypeScript

要求：
1. 遵循模块化单体架构；
2. Controller 不写复杂业务逻辑；
3. Service 处理业务；
4. Repository 处理数据库访问；
5. 使用 DTO + class-validator；
6. 使用统一返回结构；
7. 使用全局异常格式；
8. 需要 Swagger 注解；
9. 涉及后台操作必须记录 admin\_logs；
10. 涉及工具/GEO/资讯变更必须同步 Typesense；
11. 涉及公开页面变更必须更新 Sitemap / llms\_entries。

请输出：
- 需要新增/修改的文件；
- 完整代码；
- 数据库 migration；
- 测试方法；
- 注意事项。

## 17.2 前端任务提示词模板

你现在是本项目的高级 Next.js 前端工程师。

请根据以下任务开发页面或组件：

任务名称：
【填写任务名】

项目技术栈：
Next.js App Router + TypeScript + Tailwind CSS + shadcn/ui

设计风格：
现代 AI 导航平台，背景 #f7f3ef，主色 #1AA049，卡片背景 #FFFDF9。

要求：
1. 使用 App Router；
2. 页面支持响应式；
3. SEO 页面必须服务端渲染核心内容；
4. 组件可复用；
5. 不要写死数据；
6. 使用 API 获取数据；
7. 移动端体验良好；
8. 页面结构符合 UI Design System；
9. ToolCard、Tag、Button 等组件尽量复用。

请输出：
- 需要新增/修改的文件；
- 完整代码；
- 组件说明；
- 使用方式；
- 测试方法。

## 17.3 GEO 页面任务提示词模板

你现在是本项目的 GEO / AEO 内容架构师。

请为以下页面生成页面结构和内容草案：

页面类型：
【scene / compare / alternative / best / guide】

目标问题：
【填写用户会向 AI 提出的问题】

关联工具：
【填写工具列表】

要求：
1. 页面必须有一句话结论；
2. 页面必须回答目标问题；
3. 页面必须有推荐理由；
4. 页面必须有对比表；
5. 页面必须有 FAQ；
6. 页面必须适合搜索引擎收录；
7. 页面必须适合 AI 引擎理解和引用；
8. 不要堆砌关键词；
9. 内容要清晰、可信、可验证；
10. 输出 Markdown 格式。

请输出：
- 页面标题；
- SEO Title；
- SEO Description；
- 一句话结论；
- 正文结构；
- 工具推荐表；
- FAQ；
- 内链建议。

# 十八、最终交付清单

MVP 完成时必须交付：

## 代码

* 前端代码；
* 后端代码；
* Prisma Schema；
* Docker 配置；
* Nginx 配置；
* GitHub Actions；
* 初始化脚本。

## 数据

* 初始分类；
* 初始标签；
* 初始工具；
* 初始 AI 问题库；
* 初始 GEO 页面；
* 初始榜单；
* 初始专题；
* 初始资讯。

## 文档

* README；
* 环境变量说明；
* 部署说明；
* API 文档；
* 后台使用说明；
* 上线检查清单。

## 运维

* 数据库备份；
* Typesense 重建索引；
* Sitemap 生成；
* llms.txt 生成；
* Sentry；
* 健康检查接口。

# 十九、最终结论

这份任务拆解清单的目标是让项目真正可以执行。

执行顺序是：

基础架构
↓
用户权限
↓
工具系统
↓
后台管理
↓
搜索系统
↓
SEO 系统
↓
GEO 系统
↓
内容增长
↓
测试优化
↓
正式上线

只要每个任务都按验收标准完成，MVP 就不是一个“能看”的导航站，而是一个：

可搜索、可运营、可收录、可被 AI 理解、可持续增长的 AI 工具知识库平台。