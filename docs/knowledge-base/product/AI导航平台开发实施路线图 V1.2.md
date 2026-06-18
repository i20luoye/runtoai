# AI导航平台开发实施路线图 V1.2

# 一、文档信息

| 项目 | 内容 |
| --- | --- |
| 文档名称 | 开发实施路线图 |
| 英文名称 | Roadmap & Sprint Plan |
| 项目名称 | AI导航平台 |
| 当前版本 | V1.2 |
| 更新时间 | 2026-06-17 |
| 项目周期 | MVP 12~14 周 |
| 技术栈 | Next.js + NestJS + PostgreSQL + Redis + BullMQ + Typesense |
| 新增能力 | 工具采集、AI 提取、投稿、入库审核、Worker 队列 |
| 开发模式 | AI 辅助开发 + 人工审核 + 后台可运营 + 自动采集增长 |

# 二、本次版本更新说明

V1.2 在 V1.1 基础上新增工具采集与 AI 入库系统。

| 模块 | V1.1 | V1.2 |
| --- | --- | --- |
| 周期 | 10~12 周 | 12~14 周 |
| 工具录入 | 后台手动 + CSV | 增加单个采集、批量采集、自动采集、投稿 |
| 数据增长 | 内容运营为主 | 增加采集中心和 AI 入库 |
| 后端 | NestJS API | 增加 Worker 进程 |
| 队列 | 轻量定时任务 | BullMQ + Redis |
| AI 能力 | GEO 页面辅助 | 工具信息提取、FAQ、SEO、分类标签建议 |
| 投稿 | 预留 | MVP 纳入 |
| 付费提交 | V2 商业化 | V1.2 预留流程，V1.1/V2 接支付 |
| 审核 | 工具/GEO 审核 | 新增入库审核队列 |
| 运维 | API + 搜索 + SEO | 增加 Worker、队列、AI 成本、采集源监控 |

# 三、项目最终目标更新

V1.2 的目标不是只开发一个 AI 导航站，而是开发一个：

可运营、可采集、可审核、可搜索、可收录、可被 AI 理解的 AI 工具数据平台。

MVP 必须具备三条核心链路：

## 3.1 用户使用链路

text id="a6m1sf" 用户访问 ↓ 搜索 / 分类 / 标签 / 榜单 / GEO 页面 ↓ 找到 AI 工具 ↓ 查看详情 ↓ 收藏 / 访问官网 / 投稿

## 3.2 内容运营链路

text id="2sk5ym" 运营发现工具 ↓ 单个 / 批量采集 ↓ AI 自动提取 ↓ 人工审核 ↓ 发布工具 ↓ 进入搜索 / SEO / GEO

## 3.3 数据增长链路

text id="47tnal" 采集源 / 投稿 / 搜索日志 / 外部 API ↓ 自动发现工具 ↓ AI 结构化整理 ↓ 去重与风险检测 ↓ 审核入库 ↓ 长期扩展工具库

# 四、MVP 功能优先级更新

## 4.1 P0：必须上线

| 模块 | 说明 |
| --- | --- |
| 首页 | 平台入口 |
| 工具列表 | 工具浏览 |
| 工具详情 | SEO / GEO 核心页面 |
| 分类页 | SEO 分类入口 |
| 标签页 | 长尾流量入口 |
| Typesense 搜索 | 高质量搜索 |
| 用户注册登录 | 收藏和用户体系 |
| 收藏 | 用户留存 |
| 后台工具管理 | 基础运营 |
| 后台分类标签管理 | 内容结构 |
| 后台 SEO 管理 | SEO 基础 |
| GEO 页面管理 | GEO 核心 |
| AI 问题库 | GEO 选题来源 |
| Sitemap | 搜索引擎收录 |
| llms.txt | AI 引擎理解 |
| Redis 缓存 | 性能 |
| Docker 部署 | 上线基础 |
| Worker 基础进程 | 采集和异步任务基础 |
| BullMQ 基础队列 | 采集/AI/同步任务 |
| 手动单个 URL 采集 | 提升录入效率 |
| 手动批量 URL 采集 | 批量发现工具 |
| AI 信息提取 | 自动生成工具草稿 |
| AI 模型配置 | 后台配置 API Key |
| 去重检测 | 防重复入库 |
| 风险检测基础版 | 防垃圾工具 |
| 入库审核队列 | 人工把关 |
| 用户投稿 | 工具方和用户提交 |
| 审核通过创建工具 | 采集到工具库闭环 |

## 4.2 P1：上线后第一阶段 / MVP 可并行做

| 模块 | 说明 |
| --- | --- |
| 自动定时采集 | 每天从采集源发现工具 |
| 采集源管理 | 配置 Toolify、AIBase、Hugging Face 等来源 |
| Hugging Face API | 模型、Spaces、开源 Demo |
| GitHub API | 开源 AI 工具 |
| 批量 CSV 采集 | 大批量 URL 导入 |
| 外链检测 | 工具官网可用性 |
| 付费提交预留 | 手动标记支付 + 优先审核 |
| 队列监控 | Worker 任务状态 |
| AI 调用成本统计 | 控制大模型成本 |
| 资讯管理 | AI 新闻内容 |
| 专题管理 | SEO 内容增长 |
| 榜单增强 | 热门工具运营 |
| 工具批量导入 | 初始化数据效率 |

## 4.3 P2：商业化阶段

| 模块 | 说明 |
| --- | --- |
| 微信 / 支付宝支付 | 付费提交、广告、会员 |
| 工具方后台 | 工具方自助管理 |
| 付费推荐位 | 商业化 |
| 赞助工具 | 商业化 |
| 自动续费 | 推荐位续费 |
| 评论评分 | 用户反馈 |
| 联盟返佣 | 工具转化 |
| GEO 曝光监测 | AI 平台提及监控 |
| 自动更新工具资料 | 定期重采集已有工具 |

# 五、总体开发周期更新

V1.2 推荐周期：

text id="72amqy" 12~14 周

原因：

相比 V1.1，V1.2 新增了：

* Worker；
* BullMQ；
* 采集中心；
* AI 提取；
* 投稿；
* 审核队列；
* 去重与风险检测；
* 采集日志；
* AI 模型配置；
* 发布联动。

这些是核心架构能力，不建议压缩到 10 周以内。

# 六、Sprint 总览 V1.2

| Sprint | 阶段 | 核心目标 |
| --- | --- | --- |
| Sprint 0 | 准备阶段 | 项目、域名、设计、数据源、采集源确认 |
| Sprint 1 | 基础架构 | 前后端初始化、Docker、PostgreSQL、Redis、Typesense |
| Sprint 2 | Worker 与队列基础 | BullMQ、worker、队列日志、异步任务基础 |
| Sprint 3 | 用户与权限 | 用户登录、管理员登录、RBAC |
| Sprint 4 | 工具核心 | 工具、分类、标签、工具详情 |
| Sprint 5 | 后台管理基础 | 后台工具、分类、标签、上传、SEO |
| Sprint 6 | 搜索系统 | Typesense 搜索、索引同步、热门搜索 |
| Sprint 7 | SEO 基础 | Sitemap、robots、JSON-LD、Metadata |
| Sprint 8 | GEO / AEO | AI 问题库、GEO 页面、llms.txt |
| Sprint 9 | 采集中心 MVP | 单个采集、批量采集、AI 提取、AI 模型配置 |
| Sprint 10 | 入库审核与投稿 | 审核队列、投稿、审核通过创建工具 |
| Sprint 11 | 内容增长 | 榜单、专题、资讯、Programmatic SEO |
| Sprint 12 | 运维与质量 | 外链检测、队列监控、AI 成本、采集日志 |
| Sprint 13 | 测试优化 | 功能、SEO、GEO、采集、性能、安全测试 |
| Sprint 14 | 上线发布 | 生产部署、初始化数据、监控、正式上线 |

# 七、Sprint 0：准备阶段

周期：

text id="a2ococ" 第 0 周

## 7.1 产品准备

需要确定：

* 项目名称；
* 域名；
* Logo；
* 首页定位；
* 主要分类；
* 首批工具数据来源；
* 是否首发国内市场；
* 是否需要 ICP 备案；
* 是否支持投稿；
* 是否首期开放付费提交。

## 7.2 技术准备

确认：

* Next.js；
* NestJS；
* PostgreSQL；
* Redis；
* BullMQ；
* Typesense；
* Prisma；
* Docker Compose；
* Nginx；
* 对象存储；
* AI 模型供应商。

## 7.3 采集准备

确认首批采集源：

| 来源 | 类型 | MVP 是否做 |
| --- | --- | --- |
| 手动单个 URL | manual | 是 |
| 手动批量 URL | manual\_batch | 是 |
| 用户投稿 | submission | 是 |
| AI-BOT | directory | 可后置 |
| Toolify | directory | V1.1 |
| There’s An AI For That | directory | V1.1 |
| AIBase | news\_directory | V1.1 |
| Hugging Face | api | P1 |
| GitHub | api | P1 |

## 7.4 内容准备

至少准备：

* 一级分类 20 个；
* 标签 100 个；
* 初始工具 500 个；
* AI 问题 100 个；
* GEO 页面 30 个；
* 榜单 5 个；
* 专题 10 个；
* 采集源 10 个；
* 单个采集测试 URL 20 个；
* 批量采集测试 URL 100 个。

# 八、Sprint 1：基础架构

周期：

text id="h82suw" 第 1 周

## 8.1 前端任务

* 初始化 Next.js；
* 配置 TypeScript；
* 配置 Tailwind；
* 配置 shadcn/ui；
* 配置主题色；
* 建立 Layout；
* 建立 Header；
* 建立 Footer；
* 建立基础路由；
* 建立 API Client。

## 8.2 后端任务

* 初始化 NestJS；
* 配置 Prisma；
* 配置 PostgreSQL；
* 配置 Redis；
* 配置 Typesense；
* 配置 Swagger；
* 配置统一响应；
* 配置全局异常；
* 配置环境变量；
* 配置健康检查。

## 8.3 DevOps 任务

* 编写 Dockerfile；
* 编写 docker-compose.yml；
* 配置 frontend；
* 配置 backend；
* 配置 postgres；
* 配置 redis；
* 配置 typesense；
* 配置 nginx 初版。

## 8.4 交付标准

* 前端可访问；
* 后端可访问；
* Swagger 可访问；
* PostgreSQL 可连接；
* Redis 可连接；
* Typesense 可连接；
* Docker Compose 可启动；
* 健康检查正常。

# 九、Sprint 2：Worker 与队列基础

周期：

text id="k1y83f" 第 2 周

## 9.1 目标

完成 V1.2 的异步任务基础。

## 9.2 后端任务

开发：

* QueueModule；
* BullMQ 配置；
* worker.ts；
* crawl\_queue；
* extract\_queue；
* review\_queue；
* sync\_queue；
* link\_check\_queue；
* queue\_job\_logs；
* 队列状态接口；
* 队列任务重试接口。

## 9.3 DevOps 任务

* Docker Compose 增加 worker；
* backend 与 worker 分离启动命令；
* Worker 环境变量；
* Worker 并发配置；
* Worker 健康检查；
* Worker 日志输出。

## 9.4 后台任务

页面：

* 队列状态页面初版；
* 队列日志列表；
* 失败任务重试按钮。

## 9.5 交付标准

* worker 可独立启动；
* BullMQ 能连接 Redis；
* 可添加测试任务；
* Worker 能消费任务；
* 队列状态可查看；
* 失败任务可记录；
* 失败任务可重试。

# 十、Sprint 3：用户与权限系统

周期：

text id="t0v63y" 第 3 周

## 10.1 后端任务

开发：

* AuthModule；
* UserModule；
* AdminModule；
* JWT；
* Admin JWT；
* RBAC；
* JwtAuthGuard；
* AdminJwtGuard；
* RolesGuard；
* 登录限流；
* 密码加密；
* admin\_logs。

## 10.2 前端任务

页面：

* 用户登录；
* 用户注册；
* 用户中心；
* 后台登录；
* 后台 Layout；
* 权限拦截；
* 退出登录。

## 10.3 交付标准

* 用户可注册登录；
* 管理员可登录；
* 普通用户不能访问后台；
* 角色权限生效；
* 登录日志可记录；
* Token 过期处理正常。

# 十一、Sprint 4：工具核心系统

周期：

text id="xznz2w" 第 4 周

## 11.1 后端任务

开发：

* ToolModule；
* ToolCreationService；
* ToolContentModule；
* CategoryModule；
* TagModule；
* ToolFAQ；
* ToolAlternative；
* ToolScreenshot；
* FavoriteModule。

## 11.2 前端任务

页面：

* 首页工具区；
* 工具列表页；
* 工具详情页；
* 分类页；
* 标签页；
* 收藏页。

组件：

* ToolCard；
* ToolGrid；
* CategoryCard；
* Tag；
* Breadcrumb；
* Pagination。

## 11.3 数据库任务

完成表：

* tools；
* tool\_contents；
* tool\_faqs；
* categories；
* tags；
* tool\_categories；
* tool\_tags；
* favorites；
* seo\_meta。

## 11.4 交付标准

* 工具可新增；
* 工具详情可访问；
* 分类页可访问；
* 标签页可访问；
* 工具支持多分类；
* 工具支持多标签；
* 工具详情有 FAQ；
* 工具可收藏；
* slug 唯一。

# 十二、Sprint 5：后台管理基础

周期：

text id="8v2er8" 第 5 周

## 12.1 后台页面

完成：

* Dashboard；
* 工具列表；
* 新增工具；
* 编辑工具；
* 分类管理；
* 标签管理；
* SEO 编辑；
* 文件上传；
* 系统设置；
* 操作日志。

## 12.2 后端任务

完善：

* Admin Tool API；
* Admin Category API；
* Admin Tag API；
* UploadModule；
* SettingModule；
* LogModule；
* SeoModule 基础。

## 12.3 交付标准

* 后台可新增工具；
* 后台可编辑工具；
* 后台可上传 Logo；
* 后台可管理分类；
* 后台可管理标签；
* 后台可填写 SEO；
* 后台操作有日志；
* 后台权限正常。

# 十三、Sprint 6：Typesense 搜索系统

周期：

text id="yo6liu" 第 6 周

## 13.1 后端任务

开发：

* SearchModule；
* SearchSyncModule；
* TypesenseService；
* SearchSyncService；
* SearchLog；
* 热门搜索；
* 搜索建议；
* 搜索降级；
* 后台索引状态；
* 后台重建索引。

## 13.2 前端任务

开发：

* 首页搜索框；
* 搜索结果页；
* 搜索建议；
* 热门搜索；
* 筛选器；
* 无结果页。

## 13.3 交付标准

* 搜索速度快；
* 支持模糊搜索；
* 支持分类筛选；
* 支持标签筛选；
* 支持热门搜索；
* 工具更新后能同步索引；
* 可后台重建索引。

# 十四、Sprint 7：SEO 基础系统

周期：

text id="g6qxbn" 第 7 周

## 14.1 开发任务

完成：

* SeoModule；
* Metadata；
* Canonical；
* Open Graph；
* JSON-LD；
* BreadcrumbList；
* SoftwareApplication；
* FAQPage；
* Article；
* ItemList；
* robots.txt；
* SitemapModule；
* Sitemap 拆分；
* 404 页面；
* 500 页面。

## 14.2 页面范围

必须支持：

* 首页；
* 工具详情；
* 分类页；
* 标签页；
* 榜单页；
* 资讯页；
* 专题页。

## 14.3 交付标准

* 页面 Title 正常；
* Description 正常；
* Canonical 正常；
* OG 正常；
* JSON-LD 正常；
* Sitemap 可访问；
* robots.txt 可访问；
* 404 页面正常；
* 页面 HTML 中包含核心内容。

# 十五、Sprint 8：GEO / AEO 系统

周期：

text id="3xg9jo" 第 8 周

## 15.1 后端任务

开发：

* GeoModule；
* GeoQuestion；
* GeoPage；
* GeoPageFAQ；
* GeoPageTools；
* GEO 健康检查；
* llms\_entries；
* LlmsModule；
* llms.txt；
* llms-full.txt。

## 15.2 前端任务

页面：

* 场景页；
* 对比页；
* 替代品页；
* 最佳工具页；
* 指南页；
* AI 问题入口页。

## 15.3 后台任务

页面：

* AI 问题库管理；
* GEO 页面管理；
* GEO 页面编辑；
* GEO 页面工具绑定；
* GEO FAQ 编辑；
* GEO 健康检查；
* llms 条目管理。

## 15.4 交付标准

* 可创建 AI 问题；
* 可创建 GEO 页面；
* GEO 页面可绑定工具；
* GEO 页面有 FAQ；
* GEO 页面有 SEO；
* GEO 页面有 JSON-LD；
* llms.txt 可访问；
* llms-full.txt 可访问；
* GEO 健康检查可用。

# 十六、Sprint 9：采集中心 MVP

周期：

text id="q4lqyp" 第 9 周

## 16.1 目标

完成人工采集和 AI 提取闭环。

## 16.2 后端任务

开发：

* CrawlerModule 基础版；
* IngestionModule；
* AiModelConfigModule；
* AiExtractionModule；
* DuplicateCheckModule；
* RiskCheckModule 基础版；
* crawler\_logs；
* ai\_usage\_logs；
* ai\_extraction\_results；
* crawl\_tasks；
* crawled\_pages。

## 16.3 后台任务

页面：

* 采集 Dashboard；
* 单个 URL 采集；
* 批量 URL 采集；
* 采集任务列表；
* 采集任务详情；
* AI 提取结果查看；
* AI 模型配置；
* 采集日志。

## 16.4 Worker 任务

实现：

* crawl\_queue processor；
* extract\_queue processor；
* review\_queue processor 初版；
* 失败重试；
* 队列日志。

## 16.5 交付标准

* 管理员可配置 AI 模型；
* API Key 加密存储；
* 单个 URL 可创建采集任务；
* 批量 URL 可创建采集任务；
* Worker 能抓取网页；
* 能保存抓取结果；
* 能调用 AI 提取工具信息；
* 能保存 AI 提取结果；
* 能进行基础去重；
* 能进行基础风险检测；
* 能查看采集任务和日志。

# 十七、Sprint 10：入库审核与投稿系统

周期：

text id="uhdc3d" 第 10 周

## 17.1 目标

完成从采集结果到工具库的闭环。

## 17.2 后端任务

开发：

* ReviewModule；
* SubmissionModule；
* PaymentSubmissionModule 预留；
* ingestion\_reviews；
* tool\_submissions；
* payment\_submissions；
* approveReviewAndCreateTool；
* mergeReviewIntoTool；
* rejectReview；
* PostPublishService；
* sync\_queue 发布联动。

## 17.3 前台任务

页面：

* /submit 工具投稿页；
* /submit/success；
* 投稿状态查询基础页。

## 17.4 后台任务

页面：

* 入库审核队列；
* 入库审核详情；
* 用户投稿审核；
* 付费提交审核预留；
* 审核通过创建工具；
* 合并到已有工具；
* 驳回审核。

## 17.5 交付标准

* 采集结果能进入审核队列；
* 审核员能查看详情；
* 审核员能修改 AI 草稿；
* 审核员能通过并创建工具；
* 审核员能驳回；
* 审核员能合并到已有工具；
* 用户可前台投稿；
* 投稿能进入后台；
* 投稿能创建采集任务；
* 付费提交状态预留；
* 工具创建后能同步 Typesense；
* 工具创建后能更新 Sitemap；
* 工具创建后能更新 llms.txt。

# 十八、Sprint 11：内容增长系统

周期：

text id="nkim5w" 第 11 周

## 18.1 榜单模块

开发：

* RankModule；
* 榜单列表；
* 榜单详情；
* 后台榜单管理；
* 榜单工具排序；
* 榜单混合评分；
* 榜单重新生成。

## 18.2 资讯模块

开发：

* NewsModule；
* 资讯列表；
* 资讯详情；
* 后台资讯管理；
* 资讯关联工具；
* 资讯 SEO；
* 资讯同步 Typesense。

## 18.3 专题模块

开发：

* TopicModule；
* 专题列表；
* 专题详情；
* 后台专题管理；
* 专题关联工具；
* 专题 SEO；
* 专题加入 Sitemap / llms。

## 18.4 Programmatic SEO 页面

初始生成：

* 免费 AI 工具页；
* 国产 AI 工具页；
* AI 视频工具推荐页；
* AI 编程工具推荐页；
* ChatGPT 替代品页；
* Cursor vs Augment 对比页；
* 小红书 AI 工具页；
* 电商 AI 工具页。

# 十九、Sprint 12：运维与质量系统

周期：

text id="nlumm6" 第 12 周

## 19.1 外链检测

开发：

* LinkCheckModule；
* link\_check\_queue；
* link\_check\_logs；
* 失效工具列表；
* 单个工具检测；
* 批量检测；
* Top100 检测任务。

## 19.2 采集源管理

开发：

* CrawlSourceModule；
* 采集源列表；
* 新增采集源；
* 编辑采集源；
* 启用/禁用；
* 测试采集源；
* 手动运行采集源。

## 19.3 队列监控

完善：

* 队列 Dashboard；
* 失败任务重试；
* 队列任务日志；
* Worker 健康检查；
* 队列堆积提醒。

## 19.4 AI 成本监控

开发：

* AI 调用日志；
* 今日 token；
* 今日调用次数；
* 估算成本；
* 模型调用失败率；
* daily\_limit 生效。

## 19.5 交付标准

* 可检测失效链接；
* 可查看采集源；
* 可测试采集源；
* 可查看队列状态；
* 可重试失败任务；
* 可查看 AI 使用量；
* 可限制每日 AI 调用量。

# 二十、Sprint 13：测试与优化

周期：

text id="ustcqs" 第 13 周

## 20.1 功能测试

测试：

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
* llms.txt；
* 单个 URL 采集；
* 批量 URL 采集；
* AI 提取；
* 入库审核；
* 用户投稿；
* Worker；
* 队列；
* 外链检测。

## 20.2 SEO 测试

检查：

* Title；
* Description；
* Canonical；
* JSON-LD；
* Sitemap；
* robots；
* HTML 正文；
* 移动端适配。

## 20.3 GEO 测试

检查：

* GEO 页面结论；
* 目标问题；
* FAQ；
* 推荐理由；
* 对比表；
* llms.txt；
* GEO 分数。

## 20.4 采集测试

检查：

* URL 校验；
* SSRF 防护；
* 抓取超时；
* AI Key 错误；
* AI JSON 解析失败；
* 重复工具检测；
* 风险内容检测；
* 审核流程；
* 发布同步；
* 失败重试；
* 队列堆积。

## 20.5 性能测试

检查：

* 首页首屏；
* 搜索响应；
* 工具详情；
* 后台列表；
* Typesense 查询；
* Redis 缓存；
* Worker 消费速度；
* 批量采集稳定性；
* AI 提取耗时。

# 二十一、Sprint 14：上线发布

周期：

text id="x0wu0n" 第 14 周

## 21.1 部署任务

完成：

* 生产服务器；
* Docker Compose；
* Nginx；
* PostgreSQL；
* Redis；
* BullMQ；
* Worker；
* Typesense；
* 对象存储；
* SSL；
* CDN；
* Sentry；
* 数据库备份；
* 定时任务；
* Worker 健康检查；
* AI\_CONFIG\_ENCRYPTION\_KEY；
* AI 模型配置。

## 21.2 初始化数据

上线前至少导入：

| 数据 | 数量 |
| --- | --- |
| 工具 | 500+ |
| 分类 | 20+ |
| 标签 | 100+ |
| FAQ | 300+ |
| AI 问题 | 100+ |
| GEO 页面 | 30+ |
| 榜单 | 5+ |
| 专题 | 10+ |
| 资讯 | 50+ |
| 采集源 | 10+ |
| 测试采集 URL | 50+ |

## 21.3 上线检查

必须通过：

* HTTPS 正常；
* 首页正常；
* 工具详情正常；
* 搜索正常；
* 后台正常；
* Sitemap 正常；
* llms.txt 正常；
* robots.txt 正常；
* Typesense 正常；
* Redis 正常；
* BullMQ 正常；
* Worker 正常；
* AI 模型测试正常；
* 单个 URL 采集正常；
* 入库审核正常；
* 用户投稿正常；
* 数据库备份正常；
* 监控正常；
* 移动端正常。

# 二十二、上线后 30 天运营计划 V1.2

## 第 1 周

* 修复上线 Bug；
* 提交 Sitemap；
* 检查收录；
* 检查搜索日志；
* 补充热门工具详情；
* 补充首批 GEO 页面；
* 测试 50 个单个 URL 采集；
* 测试 100 个批量 URL 采集；
* 检查 AI 提取质量。

## 第 2 周

* 工具扩展到 800+；
* GEO 页面扩展到 50+；
* 发布 10 篇专题；
* 发布 50 条资讯；
* 优化搜索无结果关键词；
* 开始启用 2-3 个采集源；
* 建立待审核入库节奏。

## 第 3 周

* 工具扩展到 1000+；
* GEO 页面扩展到 80+；
* 增加替代品页；
* 增加对比页；
* 增加最佳工具页；
* 接入 Hugging Face / GitHub 基础数据；
* 检查 llms.txt 内容质量。

## 第 4 周

* 工具扩展到 1200+；
* GEO 页面扩展到 100+；
* 优化 Top 分类页；
* 根据搜索日志新增 AI 问题；
* 开始记录 AI 平台是否提及本站；
* 测试付费提交流程；
* 准备广告位和工具推广方案。

# 二十三、风险清单更新

## 23.1 风险：范围变大

V1.2 加入采集系统后，项目复杂度明显上升。

应对：

* MVP 只做手动单个/批量采集；
* 自动采集先放 V1.1；
* 付费提交先做状态预留；
* 不急着接真实支付；
* 不急着全站爬虫。

## 23.2 风险：AI 提取质量不稳定

应对：

* 提取结果必须审核；
* 设置 confidence\_score；
* 不确定字段标记需核实；
* 不允许自动公开发布；
* 支持人工修正。

## 23.3 风险：采集源反爬或改版

应对：

* 不依赖单一来源；
* 优先 API；
* 采集源可配置；
* parse\_strategy 可更新；
* 失败自动报警。

## 23.4 风险：AI API 成本失控

应对：

* daily\_limit；
* raw\_text 截断；
* 批量任务限速；
* 高价值任务用高质量模型；
* 低价值任务用低成本模型；
* 记录 ai\_usage\_logs。

## 23.5 风险：垃圾投稿

应对：

* IP 限流；
* 邮箱校验；
* 风险检测；
* 投稿进入审核；
* 不允许投稿自动发布。

## 23.6 风险：付费提交带来低质内容

应对：

* 付费只提高优先级；
* 不承诺一定收录；
* 高风险内容必须驳回；
* 保留人工审核。

# 二十四、MVP 上线验收标准 V1.2

## 产品功能

* 首页可访问；
* 工具列表可访问；
* 工具详情可访问；
* 分类页可访问；
* 标签页可访问；
* 搜索可用；
* 登录可用；
* 收藏可用；
* 后台可用；
* 工具可管理；
* 分类可管理；
* 标签可管理。

## 采集系统

* 单个 URL 采集可用；
* 批量 URL 采集可用；
* AI 模型配置可用；
* AI Key 加密存储；
* AI 提取可用；
* 采集任务可查看；
* 采集日志可查看；
* 去重检测可用；
* 风险检测可用；
* 入库审核可用；
* 审核通过能创建工具；
* 用户投稿可用；
* 投稿能进入后台；
* Worker 正常运行；
* 队列可消费。

## 搜索 / SEO / GEO

* Typesense 可用；
* 工具同步索引；
* Sitemap 正常；
* robots.txt 正常；
* llms.txt 正常；
* GEO 页面可访问；
* AI 问题库可管理；
* JSON-LD 正常。

## 运维

* Docker 部署正常；
* backend 正常；
* worker 正常；
* PostgreSQL 正常；
* Redis 正常；
* BullMQ 正常；
* Typesense 正常；
* SSL 正常；
* Sentry 正常；
* 数据库备份正常。

# 二十五、最终开发结论

V1.2 路线图的核心变化是：

把“工具数据怎么持续增长”提前作为 MVP 重点能力，而不是等网站上线后再补。

最终 MVP 应该具备：

text id="8kv4sf" Next.js 前台/后台 + NestJS API + Worker + PostgreSQL + Redis + BullMQ + Typesense + 工具库 + AI 问题库 + GEO 页面 + 采集中心 + AI 提取 + 入库审核 + 用户投稿 + Sitemap + llms.txt

这样平台上线后不是只能靠人工一个个录入，而是已经具备：

1. 手动快速采集；
2. 批量采集；
3. AI 生成工具草稿；
4. 人工审核入库；
5. 用户投稿；
6. 未来自动采集扩展；
7. 未来付费提交扩展。

最终目标：

先做一个可运营、可采集、可审核、可增长的 AI 工具平台，再通过 SEO + GEO + AEO + 采集系统持续扩大数据资产。

# 二十六、版本记录

| 版本 | 日期 | 说明 |
| --- | --- | --- |
| V1.0 | 2026-06-17 | 完成基础开发实施路线图 |
| V1.1 | 2026-06-17 | 增加 Typesense、GEO/AEO、Programmatic SEO、llms.txt、AI 问题库、GEO 页面与上线后运营计划 |
| V1.2 | 2026-06-17 | 增加采集中心、AI 提取、用户投稿、入库审核、Worker、BullMQ、外链检测和付费提交预留 |