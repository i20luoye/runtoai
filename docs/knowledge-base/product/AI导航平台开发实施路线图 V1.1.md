# AI导航平台开发实施路线图 V1.1

# 一、文档信息

| 项目 | 内容 |
| --- | --- |
| 文档名称 | 开发实施路线图 |
| 英文名称 | Roadmap & Sprint Plan |
| 项目名称 | AI导航平台 |
| 当前版本 | V1.1 |
| 更新时间 | 2026-06-17 |
| 项目周期 | MVP 10~12 周 |
| 技术栈 | Next.js + NestJS + PostgreSQL + Redis + Typesense |
| 增强能力 | SEO + Programmatic SEO + GEO / AEO + llms.txt |
| 开发模式 | AI 辅助开发 + 人工审核 + 后台可运营 |

# 二、本次版本更新说明

V1.1 相比 V1.0 的核心变化：

| 模块 | V1.0 | V1.1 |
| --- | --- | --- |
| 周期 | 8 周 | 10~12 周 |
| 搜索 | PostgreSQL Full Text | Typesense |
| SEO | 常规 SEO | Programmatic SEO |
| GEO / AEO | 未规划 | 进入 MVP 核心能力 |
| 页面类型 | 工具、分类、标签、榜单、资讯 | 增加场景页、对比页、替代品页、最佳工具页、指南页 |
| 内容系统 | 工具库 | 工具知识库 + AI 问题库 |
| 后台 | 常规 CRUD | 增加 GEO 管理、AI 问题库、搜索索引管理、llms 管理 |
| 部署 | PostgreSQL + Redis | 增加 Typesense |
| 增长策略 | SEO 页面 | SEO + GEO + AEO + llms.txt |

# 三、项目最终目标

MVP 不只是上线一个 AI 导航站，而是上线一个具备长期增长能力的 AI 工具内容平台。

MVP 必须具备：

1. 工具收录；
2. 工具详情；
3. 分类与标签；
4. 搜索；
5. 登录收藏；
6. 后台管理；
7. Typesense 搜索；
8. SEO 页面；
9. Programmatic SEO 页面；
10. GEO 页面；
11. AI 问题库；
12. llms.txt；
13. Sitemap；
14. 排行榜；
15. 资讯与专题；
16. 后续商业化扩展基础。

最终目标：

让用户能找到工具，让搜索引擎能收录页面，让 AI 引擎能理解并引用内容。

# 四、MVP 功能优先级

## 4.1 P0：必须上线

| 模块 | 说明 |
| --- | --- |
| 首页 | 平台入口 |
| 工具列表 | 工具浏览 |
| 工具详情 | SEO / GEO 核心页面 |
| 分类页 | SEO 分类入口 |
| 标签页 | 长尾流量入口 |
| 搜索 | Typesense 搜索 |
| 登录注册 | 用户体系 |
| 收藏 | 用户留存 |
| 后台工具管理 | 运营基础 |
| 后台分类管理 | 内容结构 |
| 后台标签管理 | 内容结构 |
| 后台 SEO 管理 | SEO 基础 |
| GEO 页面管理 | GEO 核心 |
| AI 问题库 | GEO 选题来源 |
| Sitemap | 搜索引擎收录 |
| llms.txt | AI 引擎理解 |
| Redis 缓存 | 性能 |
| Typesense 同步 | 搜索基础 |
| Docker 部署 | 上线基础 |

## 4.2 P1：上线后第一阶段

| 模块 | 说明 |
| --- | --- |
| 资讯管理 | AI 新闻内容 |
| 专题管理 | SEO 内容增长 |
| 榜单增强 | 热门工具运营 |
| GEO 健康检查 | 内容质量控制 |
| 搜索日志 | 选题和优化 |
| 热门搜索 | 首页和搜索页展示 |
| 工具批量导入 | 提升运营效率 |
| 图片批量上传 | 后台效率 |
| 工具提交审核 | UGC 入口 |

## 4.3 P2：商业化阶段

| 模块 | 说明 |
| --- | --- |
| 广告位 | 商业化 |
| 工具推广 | 收入 |
| 会员 | 高级功能 |
| 评论 | 社区 |
| 评分 | 工具质量反馈 |
| 联盟返佣 | 工具转化 |
| 支付 | 微信/支付宝 |
| GEO 监测 | 品牌曝光分析 |

# 五、推荐最小团队配置

## 5.1 最小可执行团队

| 角色 | 人数 | 职责 |
| --- | --- | --- |
| 产品负责人 | 1 | 产品规划、文档、验收 |
| 全栈开发 | 1 | 前端、后端、数据库、部署 |
| UI/视觉 | 0.5 | 设计系统、核心页面 |
| 内容运营 | 1 | 工具录入、分类、GEO 页面 |
| 测试 | 0.5 | 功能测试、SEO 检查、上线检查 |

## 5.2 AI 辅助工具

建议使用：

* ChatGPT：产品文档、架构、内容模板、SEO/GEO 策略；
* Cursor：代码开发；
* Claude Code：复杂重构与批量开发；
* v0 / Figma：UI 原型；
* Perplexity / Google：资料核对；
* Excel / CSV：工具数据整理。

# 六、总体开发周期

推荐周期：

10~12 周

原因：

V1.1 加入 Typesense、GEO 页面、AI 问题库、llms.txt、Programmatic SEO 后，不能再按普通导航站 8 周估算。

建议分为 10 个 Sprint。

每个 Sprint 约 1 周。

# 七、Sprint 总览

| Sprint | 阶段 | 核心目标 |
| --- | --- | --- |
| Sprint 0 | 准备阶段 | 确定域名、技术栈、仓库、设计方向 |
| Sprint 1 | 基础架构 | 项目初始化、Docker、数据库、Redis、Typesense |
| Sprint 2 | 用户与权限 | 用户注册登录、管理员登录、RBAC |
| Sprint 3 | 工具核心 | 工具、分类、标签、工具详情 |
| Sprint 4 | 后台管理 | 后台工具、分类、标签、文件上传 |
| Sprint 5 | 搜索系统 | Typesense 搜索、同步、热门搜索 |
| Sprint 6 | SEO 基础 | Sitemap、robots、SEO meta、JSON-LD |
| Sprint 7 | GEO / AEO | AI 问题库、GEO 页面、llms.txt |
| Sprint 8 | 内容增长 | 榜单、专题、资讯、Programmatic SEO |
| Sprint 9 | 测试优化 | 性能、移动端、SEO/GEO 检查 |
| Sprint 10 | 上线发布 | 部署、备份、监控、正式上线 |

# 八、Sprint 0：准备阶段

周期：

第 0 周

## 8.1 目标

在正式开发前完成所有基础决策，避免开发中反复摇摆。

## 8.2 任务

### 产品侧

* 确认项目名称；
* 确认域名；
* 确认 Logo 方向；
* 确认主色与视觉方向；
* 确认 MVP 范围；
* 确认第一批分类；
* 确认第一批工具数据来源。

### 技术侧

* 确认 Next.js；
* 确认 NestJS；
* 确认 PostgreSQL；
* 确认 Redis；
* 确认 Typesense；
* 确认对象存储；
* 确认部署服务器。

### 内容侧

准备：

* 一级分类 20 个；
* 标签 100 个；
* 初始工具 500 个；
* AI 问题 100 个；
* GEO 页面选题 50 个；
* 榜单选题 10 个。

## 8.3 交付物

* GitHub 仓库；
* 项目名称；
* 域名；
* 初始分类表；
* 初始标签表；
* 初始工具 CSV；
* 初始 AI 问题库；
* MVP 功能确认表。

# 九、Sprint 1：基础架构

周期：

第 1 周

## 9.1 目标

项目能本地启动，基础服务全部跑通。

## 9.2 前端任务

* 初始化 Next.js；
* 配置 TypeScript；
* 配置 Tailwind；
* 配置 shadcn/ui；
* 建立 Layout；
* 建立 Header；
* 建立 Footer；
* 建立基础路由；
* 配置主题色 Token；
* 配置响应式布局。

## 9.3 后端任务

* 初始化 NestJS；
* 配置 Prisma；
* 配置 PostgreSQL；
* 配置 Redis；
* 配置 Typesense；
* 配置 Swagger；
* 配置全局异常处理；
* 配置统一返回结构；
* 配置环境变量。

## 9.4 DevOps 任务

* 编写 Dockerfile；
* 编写 docker-compose.yml；
* 配置 PostgreSQL 容器；
* 配置 Redis 容器；
* 配置 Typesense 容器；
* 配置 Nginx 基础反代；
* 配置 GitHub Actions 初版。

## 9.5 交付标准

* 前端可访问；
* 后端可访问；
* Swagger 可访问；
* PostgreSQL 可连接；
* Redis 可连接；
* Typesense 可连接；
* Docker Compose 可启动；
* .env 示例完整。

# 十、Sprint 2：用户与权限系统

周期：

第 2 周

## 10.1 目标

完成用户认证和后台管理员认证。

## 10.2 后端任务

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
* 密码加密。

## 10.3 前端任务

页面：

* 登录页；
* 注册页；
* 用户中心基础页；
* 后台登录页；
* 退出登录；
* 登录状态维护。

## 10.4 数据库任务

完成表：

* users；
* admins；
* admin\_logs。

## 10.5 交付标准

* 用户可注册；
* 用户可登录；
* 管理员可登录；
* 普通用户不能访问后台；
* 管理员操作可记录日志；
* Token 过期处理正常。

# 十一、Sprint 3：工具核心系统

周期：

第 3 周

## 11.1 目标

完成 AI 导航平台最核心的数据结构和前台展示。

## 11.2 后端任务

开发：

* ToolModule；
* ToolContentModule；
* CategoryModule；
* TagModule；
* ToolFAQ；
* ToolAlternative；
* ToolScreenshot。

## 11.3 前端任务

页面：

* 工具列表页；
* 工具详情页；
* 分类页；
* 标签页。

组件：

* ToolCard；
* ToolGrid；
* CategoryCard；
* Tag；
* Breadcrumb；
* Pagination。

## 11.4 数据库任务

完成表：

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

## 11.5 交付标准

* 可新增工具数据；
* 工具详情页可访问；
* 分类页可访问；
* 标签页可访问；
* 工具支持多分类；
* 工具支持多标签；
* 工具详情有 FAQ；
* 工具详情有 SEO 字段；
* slug 唯一。

# 十二、Sprint 4：后台管理系统

周期：

第 4 周

## 12.1 目标

运营人员可以通过后台维护工具、分类、标签和基础 SEO。

## 12.2 后台页面

开发：

* Dashboard；
* 工具列表；
* 新增工具；
* 编辑工具；
* 分类管理；
* 标签管理；
* SEO 编辑器；
* 文件上传；
* 系统设置；
* 操作日志。

## 12.3 后端任务

完善：

* Admin Tool API；
* Admin Category API；
* Admin Tag API；
* UploadModule；
* SettingModule；
* LogModule；
* SeoModule。

## 12.4 交付标准

* 后台可新增工具；
* 后台可编辑工具；
* 后台可上传 Logo；
* 后台可管理分类；
* 后台可管理标签；
* 后台可填写 SEO；
* 后台操作有日志；
* 后台权限正常。

# 十三、Sprint 5：Typesense 搜索系统

周期：

第 5 周

## 13.1 目标

完成高质量搜索体验。

## 13.2 后端任务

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

## 13.3 前端任务

开发：

* 首页搜索框；
* 搜索结果页；
* 搜索建议下拉；
* 热门搜索；
* 筛选器；
* 搜索无结果页。

## 13.4 数据库任务

完成表：

* search\_logs；
* search\_sync\_logs。

## 13.5 Typesense Collection

建立：

* tools；
* geo\_pages；
* news。

## 13.6 交付标准

* 搜索速度快；
* 支持模糊搜索；
* 支持分类筛选；
* 支持标签筛选；
* 支持免费筛选；
* 支持中文支持筛选；
* 支持热门搜索；
* 支持搜索建议；
* 工具更新后能同步索引；
* 可后台重建索引。

# 十四、Sprint 6：SEO 基础系统

周期：

第 6 周

## 14.1 目标

所有核心页面具备搜索引擎收录能力。

## 14.2 开发任务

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

## 14.3 页面范围

必须支持：

* 首页；
* 工具详情页；
* 分类页；
* 标签页；
* 榜单页；
* 资讯页；
* 专题页。

## 14.4 Sitemap

生成：

* sitemap.xml；
* sitemap-tools.xml；
* sitemap-categories.xml；
* sitemap-tags.xml；
* sitemap-news.xml；
* sitemap-topics.xml；
* sitemap-ranks.xml。

## 14.5 交付标准

* 页面 Title 正常；
* Description 正常；
* Canonical 正常；
* OG 正常；
* JSON-LD 正常；
* Sitemap 可访问；
* robots.txt 可访问；
* 404 页面正常；
* 移动端可访问；
* 页面 HTML 中包含核心内容。

# 十五、Sprint 7：GEO / AEO 系统

周期：

第 7 周

## 15.1 目标

完成 AI 引擎友好的 GEO 页面系统。

## 15.2 后端任务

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

## 15.3 前端任务

页面：

* 场景页 /scene/:slug；
* 对比页 /compare/:slug；
* 替代品页 /alternative/:slug；
* 最佳工具页 /best/:slug；
* 指南页 /guide/:slug；
* AI 问题入口页。

## 15.4 后台任务

页面：

* AI 问题库管理；
* GEO 页面管理；
* GEO 页面编辑；
* GEO 页面工具绑定；
* GEO FAQ 编辑；
* GEO 健康检查；
* llms 条目管理；
* llms 重新生成。

## 15.5 数据库任务

完成表：

* geo\_questions；
* geo\_pages；
* geo\_page\_tools；
* geo\_page\_faqs；
* llms\_entries。

## 15.6 交付标准

* 可创建 AI 问题；
* 可创建 GEO 页面；
* GEO 页面可绑定工具；
* GEO 页面可填写 FAQ；
* GEO 页面可访问；
* GEO 页面有 SEO；
* GEO 页面有 JSON-LD；
* GEO 页面可加入 Sitemap；
* GEO 页面可加入 llms.txt；
* llms.txt 可访问；
* llms-full.txt 可访问；
* GEO 健康检查可用。

# 十六、Sprint 8：内容增长系统

周期：

第 8 周

## 16.1 目标

完善平台内容增长能力。

## 16.2 榜单模块

开发：

* RankModule；
* 榜单列表；
* 榜单详情；
* 后台榜单管理；
* 榜单工具排序；
* 榜单混合评分；
* 榜单重新生成。

## 16.3 资讯模块

开发：

* NewsModule；
* 资讯列表；
* 资讯详情；
* 后台资讯管理；
* 资讯关联工具；
* 资讯 SEO；
* 资讯同步 Typesense。

## 16.4 专题模块

开发：

* TopicModule；
* 专题列表；
* 专题详情；
* 后台专题管理；
* 专题关联工具；
* 专题 SEO；
* 专题加入 Sitemap / llms。

## 16.5 Programmatic SEO 页面

初始生成：

* 免费 AI 工具页；
* 国产 AI 工具页；
* AI 视频工具推荐页；
* AI 编程工具推荐页；
* ChatGPT 替代品页；
* Cursor vs Augment 对比页；
* 小红书 AI 工具页；
* 电商 AI 工具页。

## 16.6 交付标准

* 榜单可访问；
* 榜单可后台管理；
* 资讯可发布；
* 专题可发布；
* Programmatic SEO 页面可访问；
* 内容页可收录；
* 内容页进入 Sitemap；
* 重点内容进入 llms.txt。

# 十七、Sprint 9：测试与优化

周期：

第 9 周

## 17.1 功能测试

测试：

* 首页；
* 工具列表；
* 工具详情；
* 搜索；
* 分类页；
* 标签页；
* 登录；
* 收藏；
* 后台工具管理；
* GEO 页面；
* llms.txt；
* Sitemap；
* Typesense 索引；
* 上传；
* 权限。

## 17.2 SEO 测试

检查：

* Title；
* Description；
* Canonical；
* OG；
* JSON-LD；
* Sitemap；
* robots；
* 404；
* 页面可索引；
* HTML 是否包含正文；
* 移动端页面速度。

## 17.3 GEO 测试

检查：

* GEO 页面有明确结论；
* 有目标问题；
* 有 FAQ；
* 有工具推荐；
* 有推荐理由；
* 有更新时间；
* 有 JSON-LD；
* 已加入 Sitemap；
* 已加入 llms.txt；
* llms.txt 能访问；
* llms-full.txt 能访问。

## 17.4 性能优化

优化：

* 首页缓存；
* 工具详情缓存；
* 图片 WebP；
* Typesense 搜索速度；
* Redis 缓存；
* 数据库索引；
* 前端首屏；
* 移动端体验。

## 17.5 交付标准

* 核心功能无阻塞 Bug；
* 搜索正常；
* 后台正常；
* SEO 正常；
* GEO 正常；
* 页面速度合格；
* 移动端可用；
* 数据备份脚本可用。

# 十八、Sprint 10：上线发布

周期：

第 10 周

## 18.1 部署任务

完成：

* 生产服务器；
* Docker Compose；
* Nginx；
* PostgreSQL；
* Redis；
* Typesense；
* 对象存储；
* SSL；
* CDN；
* Sentry；
* GitHub Actions；
* 数据库备份；
* 定时任务。

## 18.2 初始化数据

上线前至少导入：

| 数据 | 数量 |
| --- | --- |
| 工具 | 500+ |
| 分类 | 20+ |
| 标签 | 100+ |
| FAQ | 300+ |
| GEO 问题 | 100+ |
| GEO 页面 | 30+ |
| 榜单 | 5+ |
| 专题 | 10+ |
| 资讯 | 50+ |

## 18.3 上线检查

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
* 数据库备份正常；
* 监控正常；
* 移动端正常。

## 18.4 上线后 7 天观察

重点观察：

* 服务器 CPU；
* 内存；
* 数据库连接；
* Typesense 搜索错误；
* 500 错误；
* 404 错误；
* 页面访问速度；
* 搜索词；
* 工具点击；
* 收藏行为；
* Sitemap 是否被抓取；
* 搜索引擎收录情况。

# 十九、内容运营路线图

## 19.1 上线前内容目标

| 类型 | 数量 |
| --- | --- |
| AI 工具 | 500+ |
| 分类 | 20+ |
| 标签 | 100+ |
| AI 问题 | 100+ |
| GEO 页面 | 30+ |
| 专题 | 10+ |
| 榜单 | 5+ |
| 资讯 | 50+ |

## 19.2 上线后第 1 个月

目标：

| 类型 | 数量 |
| --- | --- |
| AI 工具 | 1000+ |
| GEO 页面 | 100+ |
| 专题 | 30+ |
| 资讯 | 200+ |
| AI 问题 | 300+ |

## 19.3 上线后第 3 个月

目标：

| 类型 | 数量 |
| --- | --- |
| AI 工具 | 3000+ |
| GEO 页面 | 300+ |
| 专题 | 100+ |
| 资讯 | 800+ |
| AI 问题 | 1000+ |

# 二十、SEO / GEO 增长路线图

## 20.1 SEO 页面增长

第一阶段：

* 工具详情页；
* 分类页；
* 标签页；
* 榜单页。

第二阶段：

* 专题页；
* 最佳工具页；
* 替代品页；
* 对比页。

第三阶段：

* 场景页；
* 行业页；
* 人群页；
* 指南页。

## 20.2 GEO 页面增长

优先做：

1. “有哪些好用的 XXX 工具？”
2. “XXX 有哪些替代品？”
3. “XXX 和 YYY 哪个好？”
4. “做 XXX 用什么 AI 工具？”
5. “免费的 XXX AI 工具有哪些？”
6. “国产 XXX AI 工具有哪些？”

## 20.3 GEO 页面优先级

优先级最高：

* AI 视频工具；
* AI 编程工具；
* AI PPT 工具；
* AI 绘画工具；
* ChatGPT 替代品；
* Cursor vs Augment；
* 小红书 AI 工具；
* 电商 AI 工具；
* 免费 AI 工具；
* 国产 AI 工具。

# 二十一、技术开发顺序

## 21.1 数据库顺序

第一批：

users
admins
tools
tool\_contents
categories
tags
tool\_categories
tool\_tags
seo\_meta
admin\_logs

第二批：

favorites
tool\_faqs
tool\_screenshots
tool\_alternatives
tool\_visit\_logs
search\_logs
search\_sync\_logs

第三批：

geo\_questions
geo\_pages
geo\_page\_tools
geo\_page\_faqs
llms\_entries

第四批：

ranks
rank\_items
news
news\_tools
topics
topic\_tools
settings

## 21.2 API 顺序

第一批：

/auth
/admin/auth
/tools
/categories
/tags

第二批：

/search
/admin/search
/user/favorites
/seo

第三批：

/geo
/admin/geo
/llms.txt
/sitemap

第四批：

/ranks
/news
/topics
/settings
/upload
/logs

## 21.3 前端顺序

第一批：

Layout
Header
Footer
Home
ToolCard
ToolGrid
ToolDetail
CategoryPage
TagPage

第二批：

SearchPage
Login
Register
Favorites
AdminLayout
AdminTools
AdminCategories
AdminTags

第三批：

GeoPage
ScenePage
ComparePage
AlternativePage
BestPage
GuidePage
AdminGeo
AdminLlms

第四批：

RankPage
NewsPage
TopicPage
AdminRanks
AdminNews
AdminTopics

# 二十二、风险清单与应对

## 22.1 风险：范围过大

问题：

V1.1 比普通导航站复杂很多。

应对：

* 坚持 P0 优先；
* GEO 页面先做 30 个；
* 资讯和专题可轻量上线；
* 支付、评论、会员全部后置。

## 22.2 风险：工具数据录入慢

应对：

* 先用 CSV 批量导入；
* 后台支持批量编辑；
* 工具详情先达到可发布标准；
* 核心工具优先补全 GEO 内容。

## 22.3 风险：GEO 页面质量低

应对：

* 设置 GEO 健康分；
* 低于 70 分不发布；
* 每页必须有结论、FAQ、推荐理由；
* 不批量生成垃圾页面。

## 22.4 风险：搜索索引不同步

应对：

* search\_sync\_logs；
* 后台显示同步状态；
* 支持手动重建索引；
* 每日索引一致性检查。

## 22.5 风险：SEO 收录慢

应对：

* 高质量工具详情页；
* 分类页补充介绍；
* 增加专题页；
* 提交 Sitemap；
* 提升页面速度；
* 做内链结构。

## 22.6 风险：GEO 短期看不到效果

应对：

* 把 GEO 当长期资产；
* 同时做 SEO；
* 增加 llms.txt；
* 增加 FAQ；
* 增加对比页与替代品页；
* 后续手动监测 AI 提及情况。

# 二十三、MVP 上线验收标准

MVP 上线必须满足：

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

## 搜索

* Typesense 可用；
* 搜索建议可用；
* 热门搜索可用；
* 工具更新后索引同步；
* 后台可重建索引。

## SEO

* Title 正常；
* Description 正常；
* Canonical 正常；
* JSON-LD 正常；
* Sitemap 正常；
* robots.txt 正常；
* 404 页面正常。

## GEO

* GEO 页面可访问；
* AI 问题库可管理；
* GEO 页面可后台编辑；
* GEO 页面有 FAQ；
* GEO 页面有推荐工具；
* GEO 页面有 JSON-LD；
* GEO 页面加入 Sitemap；
* llms.txt 可访问；
* llms-full.txt 可访问。

## 运维

* Docker 部署正常；
* PostgreSQL 正常；
* Redis 正常；
* Typesense 正常；
* SSL 正常；
* Sentry 正常；
* 数据库备份正常；
* 定时任务正常。

# 二十四、上线后 30 天运营计划

## 第 1 周

* 修复上线 Bug；
* 提交 Sitemap；
* 检查收录；
* 观察搜索日志；
* 补充热门工具详情；
* 补充首批 GEO 页面。

## 第 2 周

* 工具扩展到 800+；
* GEO 页面扩展到 50+；
* 发布 10 篇专题；
* 发布 50 条资讯；
* 优化搜索无结果关键词。

## 第 3 周

* 工具扩展到 1000+；
* GEO 页面扩展到 80+；
* 增加替代品页；
* 增加对比页；
* 增加最佳工具页；
* 检查 llms.txt 内容质量。

## 第 4 周

* 工具扩展到 1200+；
* GEO 页面扩展到 100+；
* 优化 Top 分类页；
* 根据搜索日志新增 AI 问题；
* 开始记录 AI 平台是否提及本站；
* 准备广告位和工具推广方案。

# 二十五、最终开发结论

V1.1 开发路线图的核心不是“快速做一个导航站”，而是：

先做一个可运营的 AI 工具知识库，再通过 SEO + GEO + AEO 形成长期增长。

MVP 最终交付应该具备：

Next.js 前台
+
NestJS 后台
+
PostgreSQL 数据库
+
Typesense 搜索
+
Redis 缓存
+
工具知识库
+
AI 问题库
+
GEO 页面系统
+
Sitemap
+
llms.txt
+
后台内容中台

只要按这个路线执行，项目不是简单的网址导航，而是一个有长期内容资产、搜索资产和 AI 引擎曝光潜力的 AI 工具平台。

# 二十六、版本记录

| 版本 | 日期 | 说明 |
| --- | --- | --- |
| V1.0 | 2026-06-17 | 完成基础开发实施路线图 |
| V1.1 | 2026-06-17 | 增加 Typesense、GEO/AEO、Programmatic SEO、llms.txt、AI 问题库、GEO 页面与上线后运营计划 |