# AI导航平台 ADR 补充文档：工具采集与 AI 入库系统决策 V1.1

# 一、文档信息

| 项目 | 内容 |
| --- | --- |
| 文档名称 | ADR 补充：工具采集与 AI 入库系统决策 |
| 所属文档 | 16《技术选型最终决策书（ADR）》 |
| 项目名称 | AI导航平台 |
| 当前版本 | V1.1 |
| 更新时间 | 2026-06-17 |
| 决策编号 | ADR-022 |
| 决策主题 | 工具采集、AI 提取、投稿、付费提交与入库审核系统 |
| 决策状态 | 已采纳 |

# 二、背景

AI导航平台如果只依赖人工录入，会遇到明显瓶颈：

1. 新 AI 工具出现速度快；
2. 竞品导航站更新频繁；
3. AI 模型、开源项目、Spaces、Product Hunt 新产品每天都有新增；
4. 工具价格、功能、官网状态会变化；
5. 用户投稿和工具方付费提交会带来大量待处理内容；
6. GEO 页面需要持续补充工具数据；
7. 搜索日志会暴露用户想找但平台没有收录的工具。

因此，平台不能只做“后台人工新增工具”。

必须建设一套完整的：

工具发现 → 网页采集 → AI 结构化提取 → 去重检测 → 风险判断 → 人工审核 → 自动入库 → 搜索同步 → SEO/GEO 更新

的数据增长系统。

# 三、ADR-022 决策

## 决策内容

平台必须建设 **工具采集与 AI 入库系统**，支持以下数据入口：

1. 自动定时采集；
2. 后台手动单个 URL 采集；
3. 后台手动批量 URL 采集；
4. 用户投稿；
5. 付费提交；
6. 竞品导航站发现工具；
7. 官方 API / 开源平台发现工具；
8. 新闻资讯发现工具；
9. 搜索日志反推缺失工具；
10. GEO 页面需求反推工具补充。

# 四、系统定位

该模块不是普通爬虫，而是平台的核心数据增长基础设施。

它的定位是：

自动发现工具，AI 辅助整理，人工把关质量，持续扩展 AI 工具知识库。

# 五、最终采集策略

## 5.1 总策略

采用：

自动 + 手动 + 投稿 + 付费提交 + 人工审核

而不是单一方式。

## 5.2 正确的数据流

外部来源
↓
发现候选工具
↓
抓取页面或调用 API
↓
AI 提取结构化信息
↓
去重检测
↓
风险检测
↓
生成工具草稿
↓
进入审核队列
↓
审核通过
↓
发布工具
↓
同步 Typesense
↓
更新 Sitemap
↓
更新 llms.txt
↓
更新相关 GEO 页面

## 5.3 禁止的数据流

不允许：

抓取竞品页面
↓
复制正文
↓
直接发布

也不允许：

用户付费
↓
系统完全无审核自动公开发布

# 六、采集源决策

## 6.1 S 级来源：官方 API / 开放平台

优先使用 API，而不是网页硬爬。

| 来源 | 采集方式 | 主要价值 |
| --- | --- | --- |
| Hugging Face | API 优先 | 模型、Spaces、开源 AI Demo |
| GitHub | API 优先 | 开源 AI 工具、Agent、RAG、LLM 项目 |
| Product Hunt | API 优先 | 新产品发现 |
| arXiv | API 优先 | AI 研究趋势 |
| Semantic Scholar | API 优先 | 论文、研究主题 |
| 工具官网 | 页面采集 | 工具详情核验 |

## 6.2 A 级来源：重点 AI 导航站

这些站用于“发现工具”，不作为正文复制来源。

| 来源 | 用途 | 频率 |
| --- | --- | --- |
| ai-bot.cn | 中文工具发现 | 每周 |
| Toolify | 海外工具发现 | 每日 |
| There’s An AI For That | 场景型工具发现 | 每日 |
| AIHub | 中文工具与资讯 | 每周 |
| AIXZD | 中文导航结构参考 | 每周 |
| TopAI.tools | 海外工具补充 | 每日 |
| Futurepedia | 国际工具目录 | 每周 |
| FutureTools | 新工具发现 | 每日 |
| AIBase | AI 资讯与新工具 | 每日 |

## 6.3 B 级来源：中文补充站

| 来源 | 用途 | 频率 |
| --- | --- | --- |
| AITop100 | 榜单参考 | 每周 |
| 发现 AI | 中文工具补充 | 每周 |
| 其他中文导航站 | 长尾工具补充 | 按需 |

## 6.4 C 级来源：人工参考源

这些来源不做自动爬取，只作为人工选题参考：

* 小红书；
* B站；
* YouTube；
* 微信公众号；
* Reddit；
* Hacker News；
* 个人博客；
* 社群讨论；
* 用户评论。

# 七、核心技术决策

## 7.1 后端新增模块

新增以下模块：

CrawlerModule
IngestionModule
AiExtractionModule
DuplicateCheckModule
SubmissionModule
PaymentSubmissionModule
ReviewModule
SourceModule
LinkCheckModule
AiModelConfigModule

## 7.2 队列系统

采用：

BullMQ + Redis

用于处理：

* 批量 URL 采集；
* 自动定时采集；
* AI 信息提取；
* 入库审核任务；
* 搜索索引同步；
* Sitemap / llms 更新。

## 7.3 队列设计

crawl\_queue
extract\_queue
review\_queue
sync\_queue
link\_check\_queue

## 7.4 大模型接入方式

后台允许配置一个或多个大模型 API Key。

支持模型提供商：

OpenAI
Anthropic Claude
Google Gemini
DeepSeek
通义千问
豆包
Kimi
自定义 OpenAI-Compatible API

## 7.5 API Key 安全决策

大模型 API Key 必须：

* 加密存储；
* 后台脱敏展示；
* 不写入日志；
* 不返回前端明文；
* 只有超级管理员可配置；
* 支持禁用；
* 支持每日调用上限；
* 支持不同用途选择不同模型。

# 八、AI 提取决策

## 8.1 AI 提取用途

大模型用于：

1. 工具信息提取；
2. 工具简介生成；
3. FAQ 生成；
4. SEO Title / Description 生成；
5. GEO 摘要生成；
6. 分类建议；
7. 标签建议；
8. 去重辅助判断；
9. 内容风险初筛；
10. 工具是否属于 AI 工具判断。

## 8.2 AI 输出结构

大模型必须输出结构化 JSON，而不是自由文本。

核心字段：

{
 "isAiTool": true,
 "name": "",
 "slug": "",
 "website": "",
 "shortDescription": "",
 "whatIs": "",
 "features": [],
 "pros": [],
 "cons": [],
 "pricingType": "",
 "pricingSummary": "",
 "isFree": null,
 "supportChinese": null,
 "needVpn": null,
 "isOpenSource": null,
 "platforms": [],
 "aiModels": [],
 "targetUsers": [],
 "useCases": [],
 "categorySuggestions": [],
 "tagSuggestions": [],
 "faqs": [],
 "seoTitle": "",
 "seoDescription": "",
 "geoSummary": "",
 "answerSnippet": "",
 "confidenceScore": 0,
 "riskFlags": []
}

## 8.3 置信度策略

| 置信度 | 处理策略 |
| --- | --- |
| 90-100 | 可自动生成草稿，进入普通审核 |
| 70-89 | 生成草稿，进入人工审核 |
| 50-69 | 标记信息不完整，需要人工补充 |
| 50 以下 | 不建议入库，进入异常队列 |

# 九、自动发布决策

## 9.1 是否允许自动发布？

MVP 阶段：

不允许完全自动公开发布

允许：

自动生成草稿
自动进入审核队列
自动补全字段
自动同步待审核数据

不允许：

未审核直接上线

## 9.2 为什么不允许无审核自动发布？

原因：

1. AI 可能误判；
2. 工具可能不是 AI 工具；
3. 官网可能存在安全风险；
4. 可能涉及成人、博彩、灰产；
5. 可能存在虚假宣传；
6. 付费用户也可能提交低质站；
7. 自动发布会伤害 SEO 质量；
8. 推荐位涉及商业信用。

# 十、投稿与付费提交决策

## 10.1 用户投稿

前台必须支持：

/submit

用户可以提交：

* 工具名称；
* 官网；
* 简介；
* 联系邮箱；
* Logo；
* 分类建议；
* 是否希望推广；
* 备注。

投稿后进入：

submitted → auto\_processing → pending\_review → approved / rejected → published

## 10.2 付费提交

支持以下商业类型：

| 类型 | 说明 |
| --- | --- |
| free\_submission | 免费提交 |
| paid\_fast\_review | 付费加急审核 |
| paid\_listing | 付费收录 |
| paid\_featured | 付费推荐 |
| paid\_sponsored | 赞助工具 |

## 10.3 付费后处理策略

支付成功后：

支付成功
↓
系统自动采集官网
↓
AI 生成工具草稿
↓
进入优先审核队列
↓
审核通过后发布

结论：

付费可以提高处理优先级，但不等于免审核。

# 十一、数据表更新决策

数据库需要新增以下表：

crawl\_sources
crawl\_tasks
crawled\_pages
ai\_extraction\_results
tool\_submissions
ingestion\_reviews
ai\_model\_configs
payment\_submissions
crawler\_logs
link\_check\_logs

# 十二、API 更新决策

需要新增接口：

## 12.1 后台采集接口

POST /admin/ingestion/crawl-single
POST /admin/ingestion/crawl-batch
GET /admin/ingestion/tasks
GET /admin/ingestion/tasks/:id
GET /admin/ingestion/tasks/:id/extraction
POST /admin/ingestion/tasks/:id/submit-review

## 12.2 入库审核接口

GET /admin/ingestion/reviews
GET /admin/ingestion/reviews/:id
POST /admin/ingestion/reviews/:id/approve
POST /admin/ingestion/reviews/:id/reject
POST /admin/ingestion/reviews/:id/merge

## 12.3 投稿接口

POST /submissions/tools
GET /admin/submissions/tools
GET /admin/submissions/tools/:id
PATCH /admin/submissions/tools/:id/status

## 12.4 AI 模型配置接口

GET /admin/ai-models
POST /admin/ai-models
PATCH /admin/ai-models/:id
DELETE /admin/ai-models/:id
POST /admin/ai-models/:id/test

## 12.5 采集源接口

GET /admin/crawl-sources
POST /admin/crawl-sources
PATCH /admin/crawl-sources/:id
DELETE /admin/crawl-sources/:id
POST /admin/crawl-sources/:id/run

# 十三、后台更新决策

后台新增一级菜单：

采集中心

子菜单：

1. 采集 Dashboard；
2. 采集源管理；
3. 单个 URL 采集；
4. 批量 URL 采集；
5. 采集任务列表；
6. AI 提取结果；
7. 入库审核队列；
8. 用户投稿审核；
9. 付费提交审核；
10. AI 模型配置；
11. 失效链接检测；
12. 采集日志。

# 十四、MVP 范围调整

## 14.1 原 MVP

原 MVP 重点是：

* 工具管理；
* 分类标签；
* 搜索；
* SEO；
* GEO；
* 后台。

## 14.2 新 MVP 增加

新增 P0 / P1 功能：

| 功能 | 优先级 |
| --- | --- |
| 手动单个 URL 采集 | P0 |
| 手动批量 URL 采集 | P0 |
| AI 信息提取 | P0 |
| 入库审核队列 | P0 |
| 用户投稿 | P0 |
| AI 模型配置 | P0 |
| 去重检测 | P0 |
| 采集任务日志 | P0 |
| Hugging Face API 基础接入 | P1 |
| GitHub API 基础接入 | P1 |
| 自动定时采集 | P1 |
| 采集源管理 | P1 |
| 付费提交流程 | P1 / V1.1 |
| BullMQ 队列 | P1 |

# 十五、阶段规划调整

## 15.1 MVP 阶段

必须完成：

1. 手动单个采集；
2. 手动批量采集；
3. AI 提取；
4. 去重检测；
5. 用户投稿；
6. 入库审核；
7. 审核通过后创建工具；
8. 工具发布后同步 Typesense；
9. 工具发布后更新 Sitemap；
10. 工具发布后更新 llms.txt。

## 15.2 V1.1 阶段

完成：

1. 每日自动采集；
2. 采集源管理；
3. BullMQ 队列；
4. Hugging Face / GitHub / Product Hunt API；
5. 竞品导航站增量采集；
6. 付费提交优先审核；
7. 失效链接检测；
8. 工具官网更新检测。

## 15.3 V2 阶段

完成：

1. 支付系统；
2. 工具方自助后台；
3. 品牌方资料修改；
4. 推广位购买；
5. 自动续费；
6. 商业化报表；
7. GEO 曝光监测；
8. AI 自动更新工具资料。

# 十六、对前置文档的影响

ADR-022 通过后，以下文档必须更新：

| 文档 | 更新内容 |
| --- | --- |
| 系统架构设计文档 | 增加采集中心、队列、大模型配置 |
| 数据库设计文档 | 增加采集相关表 |
| API 接口设计文档 | 增加采集、投稿、AI 模型配置接口 |
| 后端设计文档 | 增加 Crawler / Ingestion / Review 模块 |
| 后台管理系统设计文档 | 增加采集中心 |
| 部署与运维文档 | 增加 BullMQ、采集任务、API Key 安全 |
| 开发路线图 | 增加采集 Sprint |
| MVP 任务拆解清单 | 增加采集任务卡 |
| 运营工作流 | 增加采集审核流程 |
| Cursor / Claude Code 提示词库 | 增加采集模块开发提示词 |

# 十七、最终技术架构更新

原架构：

Next.js
+
NestJS
+
PostgreSQL
+
Typesense
+
Redis
+
SEO/GEO

更新后：

Next.js
+
NestJS
+
PostgreSQL
+
Typesense
+
Redis
+
BullMQ
+
Crawler / Ingestion
+
AI Extraction
+
SEO/GEO
+
Review Workflow

# 十八、最终结论

ADR-022 确定：

工具采集与 AI 入库系统是 AI导航平台的核心能力之一，不能作为后期可选功能处理。

它的意义是：

1. 提升工具收录效率；
2. 降低人工录入成本；
3. 支持用户投稿；
4. 支持付费提交；
5. 支持自动发现新工具；
6. 支持工具持续更新；
7. 支撑 SEO/GEO 页面长期增长；
8. 让平台形成自己的 AI 工具数据资产。

最终原则：

自动化提高效率
AI 辅助结构化
人工审核保证质量
付费提交提高优先级
公开发布必须受控

# 十九、版本记录

| 版本 | 日期 | 说明 |
| --- | --- | --- |
| V1.0 | 2026-06-17 | 原 ADR 技术选型文档 |
| V1.1 | 2026-06-17 | 新增 ADR-022：工具采集、自动爬取、AI 入库、投稿与付费提交系统 |