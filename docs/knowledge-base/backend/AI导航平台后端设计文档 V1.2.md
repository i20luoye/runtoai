# AI导航平台后端设计文档 V1.2

# 一、文档信息

| 项目 | 内容 |
| --- | --- |
| 文档名称 | 后端设计文档 |
| 英文名称 | Backend Design Specification |
| 项目名称 | AI导航平台 |
| 当前版本 | V1.2 |
| 更新时间 | 2026-06-17 |
| 后端框架 | NestJS |
| ORM | Prisma |
| 数据库 | PostgreSQL |
| 搜索引擎 | Typesense |
| 缓存 | Redis |
| 队列 | BullMQ + Redis |
| 新增能力 | 采集中心、AI 提取、投稿、付费提交、入库审核 |
| 适用对象 | 后端开发、前端开发、测试、运维、爬虫开发、AI 内容处理、审核运营 |

# 二、本次版本更新说明

V1.2 在 V1.1 基础上新增完整的工具采集与 AI 入库后端系统。

| 模块 | V1.1 | V1.2 |
| --- | --- | --- |
| 工具来源 | 后台新增、CSV 导入 | 增加自动采集、手动采集、用户投稿、付费提交 |
| 爬虫能力 | 无 | 新增 CrawlerModule |
| 采集任务 | 无 | 新增 IngestionModule |
| AI 提取 | 主要用于 GEO 内容 | 扩展为工具信息提取、分类标签建议、FAQ、SEO、GEO 摘要 |
| 大模型配置 | 无 | 新增 AiModelConfigModule |
| API Key 管理 | 无 | 加密存储、脱敏展示、用途隔离、调用限额 |
| 队列 | 定时任务为主 | 新增 BullMQ Worker |
| 投稿 | 预留 | 新增 SubmissionModule |
| 付费提交 | 预留 | 新增 PaymentSubmissionModule |
| 审核 | 内容审核 | 新增入库审核 ReviewModule |
| 去重 | 工具 URL 检查 | 新增 DuplicateCheckModule |
| 风险检测 | 人工判断 | 新增 RiskCheckModule |
| 外链检测 | 无 | 新增 LinkCheckModule |
| 发布联动 | 工具变更同步搜索 | 采集审核通过后自动创建工具并同步搜索/SEO/GEO |

# 三、后端总体目标更新

V1.2 后端不只是管理已有工具，而要承担工具数据增长的核心职责。

后端需要支持：

1. 后台手动录入工具；
2. 后台单个 URL 采集；
3. 后台批量 URL 采集；
4. 每日自动定时采集；
5. 用户前台投稿；
6. 付费提交优先审核；
7. 抓取网页或调用外部 API；
8. 调用大模型提取结构化信息；
9. 工具去重；
10. 风险检测；
11. 入库审核；
12. 审核通过后创建工具；
13. 发布后同步 Typesense；
14. 发布后更新 Sitemap；
15. 发布后更新 llms.txt；
16. 采集任务日志；
17. AI 调用日志；
18. 队列任务日志；
19. 外链检测；
20. 采集源管理。

最终目标：

后端成为 AI 工具数据生产、审核、发布和同步的核心中台。

# 四、后端总体架构 V1.2

text id="qdlq2v" Next.js Frontend / Admin ↓ NestJS API ↓ Service Layer ↓ Prisma Repository Layer ↓ PostgreSQL ↓ Redis Cache ↓ BullMQ Queue ↓ Worker Process ↓ External Sources / AI Model APIs / Typesense

# 五、后端进程拆分

V1.2 建议至少拆成两个 Node 进程。

## 5.1 API 进程

负责：

* HTTP API；
* 用户请求；
* 后台管理；
* 投稿接口；
* 审核操作；
* 工具管理；
* SEO/GEO 管理。

启动命令示例：

bash id="5q9v7z" pnpm start:prod

## 5.2 Worker 进程

负责：

* BullMQ 队列消费；
* 网页采集；
* AI 提取；
* 批量任务；
* 自动采集；
* 外链检测；
* 搜索同步；
* Sitemap 更新；
* llms.txt 更新。

启动命令示例：

bash id="27y7yo" pnpm start:worker

## 5.3 为什么要拆分

原因：

1. 采集任务耗时长；
2. AI 提取可能超时；
3. 批量采集不能阻塞 API；
4. Worker 可以单独扩容；
5. API 服务更稳定；
6. 队列失败可重试；
7. 后续自动采集更容易维护。

# 六、项目目录结构更新

text id="ywhz85" src/ ├── main.ts ├── worker.ts ├── app.module.ts │ ├── config/ │ ├── app.config.ts │ ├── database.config.ts │ ├── redis.config.ts │ ├── typesense.config.ts │ ├── jwt.config.ts │ ├── storage.config.ts │ ├── queue.config.ts │ ├── ai.config.ts │ └── security.config.ts │ ├── common/ │ ├── decorators/ │ ├── guards/ │ ├── interceptors/ │ ├── filters/ │ ├── pipes/ │ ├── exceptions/ │ ├── dto/ │ ├── utils/ │ │ ├── url-normalizer.ts │ │ ├── slug.util.ts │ │ ├── crypto.util.ts │ │ ├── text-cleaner.ts │ │ └── json-parser.ts │ └── constants/ │ ├── database/ │ ├── prisma.service.ts │ └── prisma.module.ts │ ├── cache/ │ ├── cache.module.ts │ ├── cache.service.ts │ └── cache.keys.ts │ ├── queue/ │ ├── queue.module.ts │ ├── queue.service.ts │ ├── queue.constants.ts │ ├── processors/ │ │ ├── crawl.processor.ts │ │ ├── extract.processor.ts │ │ ├── review.processor.ts │ │ ├── sync.processor.ts │ │ └── link-check.processor.ts │ └── workers/ │ ├── search/ │ ├── search.module.ts │ ├── search.service.ts │ ├── search-sync.service.ts │ ├── typesense.service.ts │ └── collections/ │ ├── modules/ │ ├── auth/ │ ├── user/ │ ├── admin/ │ ├── tool/ │ ├── category/ │ ├── tag/ │ ├── favorite/ │ ├── rank/ │ ├── news/ │ ├── topic/ │ ├── seo/ │ ├── geo/ │ ├── sitemap/ │ ├── llms/ │ ├── upload/ │ ├── setting/ │ ├── log/ │ ├── analytics/ │ │ │ ├── crawl-source/ │ ├── crawler/ │ ├── ingestion/ │ ├── ai-model-config/ │ ├── ai-extraction/ │ ├── duplicate-check/ │ ├── risk-check/ │ ├── submission/ │ ├── payment-submission/ │ ├── review/ │ └── link-check/ │ └── jobs/ ├── jobs.module.ts ├── sitemap.job.ts ├── llms.job.ts ├── rank.job.ts ├── geo-check.job.ts ├── crawler.job.ts ├── link-check.job.ts └── ai-usage-reset.job.ts

# 七、新增核心模块清单

| 模块 | 说明 | MVP |
| --- | --- | --- |
| CrawlSourceModule | 采集源管理 | P1 |
| CrawlerModule | 网页抓取 / API 抓取 | P0 |
| IngestionModule | 手动采集、批量采集、采集任务管理 | P0 |
| AiModelConfigModule | 大模型配置和 API Key 管理 | P0 |
| AiExtractionModule | AI 结构化提取 | P0 |
| DuplicateCheckModule | 工具去重检测 | P0 |
| RiskCheckModule | 风险检测 | P0 |
| SubmissionModule | 用户投稿 | P0 |
| PaymentSubmissionModule | 付费提交预留 | P1 |
| ReviewModule | 入库审核 | P0 |
| LinkCheckModule | 外链检测 | P1 |
| QueueModule | BullMQ 队列封装 | P1 / MVP 简化可先同步队列化 |

# 八、QueueModule 队列模块

## 8.1 职责

负责：

* 创建队列；
* 添加任务；
* 消费任务；
* 失败重试；
* 队列日志；
* 队列状态查询；
* 队列任务清理。

## 8.2 队列清单

text id="tyve4y" crawl\_queue extract\_queue review\_queue sync\_queue link\_check\_queue

## 8.3 队列任务类型

| 队列 | 任务类型 |
| --- | --- |
| crawl\_queue | crawl\_url、crawl\_source、crawl\_submission |
| extract\_queue | extract\_tool\_info、re\_extract\_tool\_info |
| review\_queue | create\_ingestion\_review |
| sync\_queue | sync\_tool、sync\_sitemap、sync\_llms、sync\_geo\_pages |
| link\_check\_queue | check\_tool\_link、batch\_check\_tool\_links |

## 8.4 QueueService 核心方法

```typescript id=“t6686s” addCrawlJob(payload: CrawlJobPayload): Promise addExtractJob(payload: ExtractJobPayload): Promise addReviewJob(payload: ReviewJobPayload): Promise addSyncJob(payload: SyncJobPayload): Promise addLinkCheckJob(payload: LinkCheckJobPayload): Promise

getQueueStatus(queueName: string) retryJob(queueName: string, jobId: string) cleanCompleted(queueName: string, olderThanHours: number)

---

## 8.5 失败重试策略

| 任务 | 重试次数 | 退避策略 |
|---|---:|---|
| 网页抓取 | 3 | exponential |
| AI 提取 | 2 | fixed / exponential |
| 审核记录生成 | 3 | fixed |
| 搜索同步 | 5 | exponential |
| Sitemap / llms 更新 | 3 | fixed |
| 外链检测 | 2 | fixed |

---

# 九、CrawlerModule 采集模块

## 9.1 职责

负责：

- 抓取单个 URL；
- 抓取采集源；
- 调用外部 API；
- 解析网页标题；
- 解析 meta description；
- 提取正文；
- 提取 favicon / logo；
- 提取候选工具链接；
- 保存 crawled\_pages；
- 写入 crawler\_logs。

---

## 9.2 采集方式

支持：

```text id="anglae"
html
api
rss
sitemap
manual

## 9.3 核心 Service

typescript id="m2oao4" crawlUrl(taskId: string): Promise<CrawledPageResult> crawlSource(sourceId: string, options: CrawlSourceOptions): Promise<CrawlSourceResult> extractLinksFromDirectoryPage(html: string, strategy: string): Promise<string[]> fetchByApi(source: CrawlSource): Promise<ApiCrawlResult> saveCrawledPage(taskId: string, result: CrawledPageResult)

## 9.4 抓取策略

### 普通官网

text id="6eydnq" GET URL ↓ 跟随合理重定向 ↓ 读取 HTML ↓ 提取 title / meta / body ↓ 清洗正文 ↓ 保存 crawled\_pages

### 导航站

text id="2vpttx" 抓取列表页 ↓ 提取候选工具链接 ↓ 过滤重复 URL ↓ 创建 crawl\_tasks ↓ 逐个回源工具官网

### API 来源

例如：

* Hugging Face；
* GitHub；
* Product Hunt；
* arXiv；
* Semantic Scholar。

text id="aiyv18" 调用 API ↓ 获取结构化数据 ↓ 转成统一 CrawledPageResult ↓ 进入 AI 提取或直接生成提取结果

## 9.5 User-Agent

建议：

text id="rbychj" AI-NavBot/1.0 (+https://www.example.com/bot)

## 9.6 爬取限制

必须实现：

* 超时控制；
* 最大正文长度；
* 域名限速；
* robots 策略预留；
* 错误日志；
* 重试次数；
* 非 HTML 内容跳过；
* 文件下载跳过；
* 私有 IP 防护。

# 十、IngestionModule 入库模块

## 10.1 职责

负责采集任务的创建、管理和入库流程编排。

包括：

* 单个 URL 采集；
* 批量 URL 采集；
* CSV URL 导入；
* 采集任务列表；
* 采集任务重试；
* 采集任务取消；
* 提交审核；
* 审核通过后创建工具；
* 发布联动。

## 10.2 核心接口

text id="wkte0m" POST /admin/ingestion/crawl-single POST /admin/ingestion/crawl-batch GET /admin/ingestion/tasks GET /admin/ingestion/tasks/:id POST /admin/ingestion/tasks/:id/retry POST /admin/ingestion/tasks/:id/cancel POST /admin/ingestion/tasks/:id/submit-review

## 10.3 核心 Service

typescript id="ey26ru" createSingleCrawlTask(dto: CrawlSingleDto, adminId: string) createBatchCrawlTasks(dto: CrawlBatchDto, adminId: string) getTasks(query: CrawlTaskQueryDto) getTaskDetail(id: string) retryTask(id: string, adminId: string) cancelTask(id: string, adminId: string) submitTaskToReview(id: string, adminId: string) approveReviewAndCreateTool(reviewId: string, dto: ApproveReviewDto, adminId: string)

## 10.4 单个采集流程

text id="krql3w" 管理员提交 URL ↓ 标准化 URL ↓ 创建 crawl\_task ↓ 加入 crawl\_queue ↓ 返回 taskId

## 10.5 批量采集流程

text id="vl0hul" 管理员提交 URL 列表 ↓ 逐条校验 URL ↓ 过滤重复 URL ↓ 批量创建 crawl\_tasks ↓ 逐条加入 crawl\_queue ↓ 返回任务结果

# 十一、AiModelConfigModule 大模型配置模块

## 11.1 职责

负责后台配置大模型。

支持：

* OpenAI；
* Claude；
* Gemini；
* DeepSeek；
* 通义千问；
* 豆包；
* Kimi；
* OpenAI-Compatible；
* 自定义 Base URL。

## 11.2 安全要求

API Key 必须：

* 加密存储；
* 后台脱敏展示；
* 不写日志；
* 不返回前端；
* 仅 super\_admin 可管理；
* 支持禁用；
* 支持每日调用限制。

## 11.3 加密方案

建议使用 AES-256-GCM。

环境变量：

text id="czcxpn" AI\_CONFIG\_ENCRYPTION\_KEY

保存字段：

text id="mpihvg" encrypted\_api\_key api\_key\_last4

## 11.4 核心 Service

typescript id="sx71j4" createConfig(dto: CreateAiModelConfigDto, adminId: string) updateConfig(id: string, dto: UpdateAiModelConfigDto, adminId: string) disableConfig(id: string, adminId: string) getAvailableConfig(purpose: AiPurpose) testConfig(id: string, dto: TestAiModelDto) recordUsage(configId: string, usage: AiUsagePayload)

# 十二、AiExtractionModule AI 提取模块

## 12.1 职责

负责将网页内容转换成结构化工具数据。

输入：

* URL；
* title；
* meta description；
* raw text；
* 来源类型；
* 分类提示；
* 标签提示。

输出：

* 工具名称；
* slug；
* 官网；
* 简介；
* what\_is；
* features；
* pros；
* cons；
* pricing；
* 是否免费；
* 是否支持中文；
* 是否需要科学上网；
* 平台；
* 模型；
* 使用场景；
* 分类建议；
* 标签建议；
* FAQ；
* SEO；
* GEO 摘要；
* 置信度；
* 风险标签。

## 12.2 核心 Service

typescript id="s6fj0g" extractToolInfo(taskId: string): Promise<AiExtractionResult> reExtract(taskId: string, options: ReExtractOptions): Promise<AiExtractionResult> buildPrompt(input: ExtractionInput): string callModel(config: AiModelConfig, prompt: string): Promise<ModelOutput> parseStructuredJson(rawOutput: string): ExtractionStructuredData saveExtractionResult(taskId: string, result: ExtractionResult)

## 12.3 Prompt 原则

大模型必须输出 JSON。

要求：

* 不编造；
* 不确定填 null；
* 判断是否 AI 工具；
* 给出分类建议；
* 给出标签建议；
* 给出 FAQ；
* 给出置信度；
* 给出风险标签。

## 12.4 JSON 解析容错

需要处理：

* 模型返回 Markdown 包裹 JSON；
* JSON 字符串不完整；
* 字段缺失；
* 字段类型错误；
* 数组和字符串混用；
* 非法字符。

建议实现：

typescript id="y9cbng" safeParseModelJson(raw: string): ParsedResult normalizeExtractionData(data: unknown): ExtractionStructuredData validateExtractionData(data: ExtractionStructuredData): ValidationResult

# 十三、DuplicateCheckModule 去重模块

## 13.1 职责

检测候选工具是否已存在。

## 13.2 检查维度

| 维度 | 说明 |
| --- | --- |
| normalized\_url | 标准化 URL |
| domain | 域名 |
| slug | slug |
| name | 工具名 |
| description | 简介相似度 |
| logo\_hash | Logo 相似度，V2 |
| manual | 人工标记 |

## 13.3 核心 Service

typescript id="kk84oq" checkExtractionResult(extractionResultId: string): Promise<DuplicateCheckResult> checkByUrl(url: string): Promise<DuplicateMatch | null> checkByDomain(domain: string): Promise<DuplicateMatch | null> checkByName(name: string): Promise<DuplicateMatch[]> calculateSimilarity(a: string, b: string): number saveDuplicateResult(result: DuplicateCheckPayload)

## 13.4 去重状态

text id="k412ad" unique possible\_duplicate duplicate update\_existing unchecked

## 13.5 处理策略

| 状态 | 处理方式 |
| --- | --- |
| unique | 可进入审核 |
| possible\_duplicate | 审核页提示 |
| duplicate | 不建议创建新工具 |
| update\_existing | 建议合并到已有工具 |

# 十四、RiskCheckModule 风险检测模块

## 14.1 职责

初步判断候选工具是否存在风险。

## 14.2 风险类型

text id="6sv5yz" adult gambling malware phishing fake\_finance not\_ai\_tool broken\_site low\_quality copyright\_risk misleading\_claim

## 14.3 核心 Service

typescript id="0g71hk" checkExtractionResult(extractionResultId: string): Promise<RiskCheckResult> checkUrlRisk(url: string): Promise<RiskFlags> checkContentRisk(text: string): Promise<RiskFlags> checkWithAiIfNeeded(data: ExtractionStructuredData): Promise<RiskFlags> saveRiskResult(result: RiskCheckPayload)

## 14.4 风险等级

text id="epmjcu" low medium high critical

## 14.5 自动处理策略

| 风险等级 | 处理方式 |
| --- | --- |
| low | 正常进入审核 |
| medium | 审核页提示 |
| high | 标记风险，不建议发布 |
| critical | 建议自动驳回，但保留人工复查 |

# 十五、ReviewModule 入库审核模块

## 15.1 职责

负责采集、投稿、付费提交的最终人工审核。

## 15.2 审核来源

包括：

* 自动采集；
* 手动单个采集；
* 批量采集；
* 用户投稿；
* 付费提交；
* API 同步；
* 官方更新检测。

## 15.3 核心接口

text id="wz2ocq" GET /admin/ingestion/reviews GET /admin/ingestion/reviews/:id POST /admin/ingestion/reviews/:id/approve POST /admin/ingestion/reviews/:id/reject POST /admin/ingestion/reviews/:id/merge POST /admin/ingestion/reviews/:id/mark-duplicate POST /admin/ingestion/reviews/:id/mark-risk

## 15.4 核心 Service

typescript id="b3aamj" createReviewFromExtraction(extractionResultId: string): Promise<IngestionReview> getReviews(query: ReviewQueryDto) getReviewDetail(id: string) approveReview(id: string, dto: ApproveReviewDto, adminId: string) rejectReview(id: string, dto: RejectReviewDto, adminId: string) mergeReview(id: string, dto: MergeReviewDto, adminId: string) markDuplicate(id: string, dto: MarkDuplicateDto, adminId: string) markRisk(id: string, dto: MarkRiskDto, adminId: string)

# 十六、审核通过创建工具流程

这是 V1.2 最关键流程。

## 16.1 流程图

text id="b6pi9e" 审核员点击通过 ↓ 读取 ingestion\_review ↓ 读取 extracted\_data ↓ 校验 slug / website ↓ 校验分类 / 标签 ↓ 开启 Prisma transaction ↓ 创建 tools ↓ 创建 tool\_contents ↓ 创建 tool\_faqs ↓ 绑定 tool\_categories ↓ 绑定 tool\_tags ↓ 创建 seo\_meta ↓ 更新 ingestion\_review.created\_tool\_id ↓ 更新 review\_status ↓ 写入 admin\_logs ↓ 提交 transaction ↓ 加入 sync\_queue

## 16.2 sync\_queue 后续动作

text id="diz7t8" 同步 Typesense ↓ 清理 Redis ↓ 更新 Sitemap ↓ 更新 llms.txt ↓ 检查相关 GEO 页面

## 16.3 事务要求

必须使用 Prisma Transaction。

涉及表：

* tools；
* tool\_contents；
* tool\_faqs；
* tool\_categories；
* tool\_tags；
* seo\_meta；
* ingestion\_reviews；
* admin\_logs。

# 十七、SubmissionModule 用户投稿模块

## 17.1 职责

负责前台用户提交 AI 工具。

## 17.2 接口

text id="y8gqb2" POST /submissions/tools GET /submissions/tools/:id/status GET /admin/submissions/tools GET /admin/submissions/tools/:id PATCH /admin/submissions/tools/:id/status POST /admin/submissions/tools/:id/create-crawl-task

## 17.3 投稿提交后流程

text id="qdf63e" 用户提交 ↓ 写入 tool\_submissions ↓ 状态 submitted ↓ 如果 URL 有效，创建 crawl\_task ↓ 加入 crawl\_queue ↓ AI 提取 ↓ 生成 ingestion\_review

## 17.4 防滥用

必须实现：

* IP 限流；
* 邮箱格式校验；
* URL 格式校验；
* 简介最小长度；
* honeypot 字段预留；
* 验证码预留；
* 同一邮箱提交频率限制。

# 十八、PaymentSubmissionModule 付费提交模块

## 18.1 职责

MVP 阶段先做状态和流程预留。

V1.1 / V2 接真实支付。

## 18.2 付费类型

text id="l1ls1f" free\_submission paid\_fast\_review paid\_listing paid\_featured paid\_sponsored

## 18.3 MVP 实现方式

MVP 可以支持：

* 后台创建付费提交记录；
* 后台手动标记已支付；
* 已支付提交进入优先审核；
* 暂不接微信/支付宝回调。

## 18.4 后续支付回调

V2 增加：

text id="o53lp8" POST /payments/wechat/callback POST /payments/alipay/callback

# 十九、LinkCheckModule 外链检测模块

## 19.1 职责

负责检测工具官网是否可访问。

## 19.2 核心 Service

typescript id="stetzg" checkToolLink(toolId: string): Promise<LinkCheckResult> batchCheckToolLinks(toolIds: string[]): Promise<void> getBrokenTools(query: BrokenToolsQueryDto) saveLinkCheckLog(result: LinkCheckResult)

## 19.3 检测规则

记录：

* status\_code；
* final\_url；
* response\_time\_ms；
* is\_available；
* error\_message；
* checked\_at。

## 19.4 触发场景

* 手动检测；
* 每周定时检测；
* Top100 每月核验；
* 采集前 URL 初筛；
* 审核页风险提示。

# 二十、CrawlSourceModule 采集源管理模块

## 20.1 职责

负责管理采集目标源。

包括：

* AI 导航站；
* AIBase；
* Hugging Face；
* GitHub；
* Product Hunt；
* arXiv；
* Semantic Scholar；
* 官方博客；
* 自定义来源。

## 20.2 核心 Service

typescript id="loi4qc" createSource(dto: CreateCrawlSourceDto, adminId: string) updateSource(id: string, dto: UpdateCrawlSourceDto, adminId: string) disableSource(id: string, adminId: string) runSource(id: string, dto: RunCrawlSourceDto, adminId: string) testSource(id: string) getDueSources(now: Date)

## 20.3 自动采集 Job

text id="xytfqs" CrawlerJob ↓ 读取 due crawl\_sources ↓ 为每个 source 创建 crawl\_tasks ↓ 加入 crawl\_queue

# 二十一、与 ToolModule 的关系

V1.2 后，ToolModule 不再只接收后台手动表单。

工具创建来源包括：

* 后台手动新增；
* CSV 导入；
* 入库审核创建；
* 投稿审核创建；
* API 同步创建；
* 合并更新已有工具。

## 21.1 ToolCreateService 抽象

建议新增内部服务：

typescript id="xz3s20" ToolCreationService

负责统一创建工具。

核心方法：

typescript id="4ii8m4" createToolFromAdmin(dto: CreateToolDto, adminId: string) createToolFromIngestion(reviewId: string, dto: ApproveReviewDto, adminId: string) mergeIngestionIntoTool(reviewId: string, toolId: string, dto: MergeReviewDto, adminId: string)

这样避免工具创建逻辑散落在多个模块。

# 二十二、同步链路设计

工具发布后统一调用：

typescript id="b0ju1t" PostPublishService.handleToolPublished(toolId: string)

负责：

text id="qgvxk8" SearchSyncService.syncTool CacheService.invalidateToolRelated SitemapService.enqueueRegenerate LlmsService.enqueueRegenerate GeoService.checkRelatedPages RankService.enqueueRecalculate

# 二十三、错误处理设计

新增异常类型：

typescript id="rwh8kg" CrawlerException ExtractionException AiModelConfigException DuplicateCheckException RiskCheckException IngestionReviewException QueueJobException SubmissionException PaymentSubmissionException LinkCheckException

# 二十四、环境变量补充

```text id=“cpjmfj” # Queue QUEUE\_REDIS\_URL=redis://redis:6379 BULLMQ\_PREFIX=ai-nav

# Crawler

CRAWLER\_USER\_AGENT=AI-NavBot/1.0 CRAWLER\_TIMEOUT\_SECONDS=20 CRAWLER\_MAX\_BODY\_LENGTH=200000 CRAWLER\_RESPECT\_ROBOTS=true CRAWLER\_DEFAULT\_RATE\_LIMIT=10

# AI Config

AI\_CONFIG\_ENCRYPTION\_KEY= AI\_DEFAULT\_TIMEOUT\_SECONDS=60 AI\_DAILY\_GLOBAL\_LIMIT=5000

# Worker

WORKER\_CONCURRENCY\_CRAWL=5 WORKER\_CONCURRENCY\_EXTRACT=2 WORKER\_CONCURRENCY\_SYNC=3 WORKER\_CONCURRENCY\_LINK\_CHECK=5

---

# 二十五、MVP 后端交付清单 V1.2

MVP 新增必须完成：

- IngestionModule；
- CrawlerModule 基础版；
- AiModelConfigModule；
- AiExtractionModule；
- DuplicateCheckModule；
- RiskCheckModule 基础版；
- ReviewModule；
- SubmissionModule；
- QueueModule 基础版；
- 手动单个 URL 采集；
- 手动批量 URL 采集；
- AI 提取；
- 入库审核；
- 审核通过创建工具；
- 用户投稿；
- API Key 加密存储；
- AI 调用日志；
- 采集日志；
- 发布后同步 Typesense / Sitemap / llms.txt。

---

# 二十六、V1.1 后端交付清单

V1.1 增加：

- BullMQ Worker 完整化；
- 自动定时采集；
- CrawlSourceModule；
- Hugging Face API；
- GitHub API；
- Product Hunt API；
- 采集源定时调度；
- 外链检测；
- 付费提交优先审核；
- 队列 Dashboard；
- 失败任务重试；
- 批量 CSV 采集。

---

# 二十七、后端验收标准 V1.2

后端通过标准：

- 管理员可配置 AI 模型；
- API Key 加密存储且不明文返回；
- 管理员可提交单个 URL 采集；
- 管理员可批量提交 URL；
- 系统能创建 crawl\_task；
- Worker 能抓取网页；
- Worker 能调用 AI 提取结构化信息；
- 系统能保存 ai\_extraction\_results；
- 系统能执行去重检测；
- 系统能执行风险检测；
- 采集结果能进入审核队列；
- 审核员可通过、驳回、合并；
- 审核通过能创建工具；
- 创建工具后能同步 Typesense；
- 创建工具后能更新 Sitemap；
- 创建工具后能更新 llms.txt；
- 用户可前台投稿；
- 投稿能进入自动处理和审核；
- 所有后台操作写入 admin\_logs；
- 所有采集过程有日志；
- 队列任务失败可重试。

---

# 二十八、最终结论

V1.2 后端的核心变化是：

> 从“管理工具”升级为“生产工具数据”。

新增后端链路为：

```text id="w7mhp7"
采集源 / URL / 投稿
↓
CrawlerModule
↓
AiExtractionModule
↓
DuplicateCheckModule
↓
RiskCheckModule
↓
ReviewModule
↓
ToolCreationService
↓
PostPublishService
↓
Search / Sitemap / llms / GEO

这套后端架构能让平台具备持续增长能力：

1. 不再完全依赖人工录入；
2. 可以批量发现新工具；
3. 可以用 AI 快速生成工具草稿；
4. 可以通过人工审核控制质量；
5. 可以让新工具自动进入搜索、SEO 和 GEO 体系；
6. 可以为未来付费提交和商业化打基础。

# 二十九、版本记录

| 版本 | 日期 | 说明 |
| --- | --- | --- |
| V1.0 | 2026-06-17 | 完成基础后端设计 |
| V1.1 | 2026-06-17 | 增加 Typesense、GEO/AEO、Programmatic SEO、llms.txt、AI 问题库、搜索同步与 GEO 健康检查 |
| V1.2 | 2026-06-17 | 增加采集中心、Crawler、Ingestion、AI 提取、AI 模型配置、投稿、付费提交、入库审核、BullMQ Worker 与发布联动 |