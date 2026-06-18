# AI导航平台 Cursor / Claude Code 开发提示词库 V1.2

# 一、文档信息

| 项目 | 内容 |
| --- | --- |
| 文档名称 | Cursor / Claude Code 开发提示词库 |
| 项目名称 | AI导航平台 |
| 当前版本 | V1.2 |
| 更新时间 | 2026-06-17 |
| 适用阶段 | MVP 开发执行 + 采集系统开发 |
| 适用对象 | Cursor、Claude Code、ChatGPT、全栈开发、外包团队 |
| 技术栈 | Next.js + NestJS + PostgreSQL + Prisma + Redis + BullMQ + Typesense |
| 新增能力 | Worker、BullMQ、采集中心、AI 提取、投稿、入库审核 |
| 核心目标 | 把采集系统、AI 入库系统和审核系统拆成可直接执行的 AI 编程提示词 |

# 二、本次版本更新说明

V1.2 在原提示词库基础上新增：

| 模块 | 新增提示词 |
| --- | --- |
| Worker | 独立 worker 进程、启动入口、Docker 配置 |
| BullMQ | QueueModule、队列 Processor、失败重试、队列状态 |
| Crawler | 网页抓取、URL 校验、SSRF 防护、正文提取 |
| AI 模型配置 | API Key 加密、脱敏、模型测试、调用日志 |
| AI 提取 | 网页内容转结构化工具数据 |
| 去重检测 | 官网、域名、slug、名称相似度检测 |
| 风险检测 | 成人、博彩、恶意软件、非 AI 工具检测 |
| 入库审核 | 审核通过、驳回、合并到已有工具 |
| 投稿 | 前台投稿、后台投稿审核 |
| 付费提交 | 付费提交预留、标记已支付、优先审核 |
| 发布联动 | 创建工具后同步搜索、Sitemap、llms.txt |
| 后台页面 | 采集 Dashboard、任务列表、审核详情、AI 模型配置 |
| 测试 | 采集链路、AI 提取、审核创建工具、投稿流程测试 |

# 三、全局开发约束提示词 V1.2

每次开启 Cursor / Claude Code 新会话，建议先粘贴这一段。

```text id=“global-dev-v12” 你现在是本项目的高级全栈开发工程师。

项目名称： AI导航平台。

项目定位： 独立全栈开发的 AI 工具导航 + AI 工具知识库 + SEO/GEO 内容平台 + 工具采集入库系统。 本项目不使用 WordPress，不使用 OneNav，不使用现成导航模板。

技术栈： 前端：Next.js App Router + TypeScript + Tailwind CSS + shadcn/ui 后端：NestJS + TypeScript + Prisma 数据库：PostgreSQL 缓存：Redis 队列：BullMQ + Redis 搜索：Typesense 部署：Docker Compose + Nginx SEO/GEO：Sitemap + robots.txt + JSON-LD + llms.txt + Programmatic SEO AI：后台可配置 OpenAI / Claude / Gemini / DeepSeek / Qwen / OpenAI-Compatible API

新增核心系统： 1. Worker 独立进程； 2. BullMQ 队列； 3. 单个 URL 采集； 4. 批量 URL 采集； 5. AI 工具信息提取； 6. 去重检测； 7. 风险检测； 8. 入库审核； 9. 用户投稿； 10. 付费提交预留； 11. 审核通过创建工具； 12. 发布后同步 Typesense / Sitemap / llms.txt。

开发原则： 1. 所有代码必须 TypeScript 化； 2. 不要写死数据； 3. 页面数据必须来自 API； 4. 后端使用 Controller / Service / Repository 分层； 5. Controller 不写复杂业务逻辑； 6. 所有请求必须有 DTO； 7. 所有接口必须有 Swagger 注解； 8. 所有接口返回统一结构； 9. 后台接口必须校验管理员权限； 10. 重要后台操作必须写入 admin\_logs； 11. 采集任务必须异步处理，不要阻塞 API 请求； 12. AI 提取结果必须保存原始输出和结构化结果； 13. API Key 必须加密存储、脱敏展示，不能明文返回； 14. 采集 URL 必须做 SSRF 防护； 15. 采集结果不能自动公开发布，必须进入审核队列； 16. 审核通过创建工具必须使用 Prisma transaction； 17. 工具发布后必须同步 Typesense、清理 Redis、更新 Sitemap、更新 llms.txt； 18. Worker 任务失败必须记录日志并支持重试； 19. 不要引入不必要的大型依赖； 20. 每次修改后说明改了哪些文件、如何测试。

请严格按照以上规则执行后续任务。

---

# 四、Worker / BullMQ 开发提示词

## 4.1 创建 Worker 独立启动入口

```text id="worker-entry-prompt"
请为 AI导航平台后端创建独立 Worker 启动入口。

项目技术栈：
NestJS + TypeScript + BullMQ + Redis。

需求：
1. 新增 src/worker.ts；
2. Worker 与 API 共用 AppModule 或 WorkerModule；
3. Worker 不启动 HTTP 服务；
4. Worker 只负责注册和消费 BullMQ 队列；
5. 支持 crawl\_queue、extract\_queue、review\_queue、sync\_queue、link\_check\_queue；
6. Worker 启动后输出日志；
7. 增加 package.json 启动命令：pnpm start:worker；
8. Docker Compose 中增加 worker 服务；
9. Worker 服务使用和 backend 相同的环境变量；
10. Worker 连接 PostgreSQL、Redis、Typesense；
11. Worker 启动失败要有清晰错误。

请输出：
- 新增/修改文件；
- worker.ts 完整代码；
- package.json script 修改；
- Docker Compose worker 服务配置；
- 如何本地测试 Worker。

## 4.2 创建 QueueModule

```text id=“queue-module-prompt” 请开发 AI导航平台的 QueueModule。

技术栈： NestJS + BullMQ + Redis + Prisma。

需要创建队列： - crawl\_queue - extract\_queue - review\_queue - sync\_queue - link\_check\_queue

要求： 1. 使用 BullMQ； 2. 统一从 QUEUE\_REDIS\_URL 读取 Redis 配置； 3. 创建 QueueService； 4. 封装 addCrawlJob、addExtractJob、addReviewJob、addSyncJob、addLinkCheckJob； 5. 封装 getQueueStatus； 6. 封装 retryJob； 7. 封装 cleanCompleted； 8. 队列任务创建和失败要写入 queue\_job\_logs； 9. 队列任务 payload 要有 TypeScript 类型； 10. 支持任务优先级、重试次数、backoff； 11. 提供 /admin/queues/status 接口； 12. 后台队列接口仅 admin / super\_admin 可访问； 13. Swagger 注解完整。

请输出： - QueueModule； - QueueService； - DTO； - Controller； - 队列常量； - payload 类型； - queue\_job\_logs 写入逻辑； - 测试方法。

---

## 4.3 创建 crawl\_queue Processor

```text id="crawl-processor-prompt"
请开发 crawl\_queue 的 BullMQ Processor。

队列名称：
crawl\_queue

任务类型：
- crawl\_url
- crawl\_source
- crawl\_submission

项目上下文：
AI导航平台需要通过采集任务抓取工具官网或外部来源页面，并保存到 crawled\_pages。

要求：
1. Processor 从 job.data 中读取 taskId；
2. 根据 taskId 查询 crawl\_tasks；
3. 将任务状态更新为 crawling；
4. 调用 CrawlerService.crawlUrl(taskId)；
5. 抓取成功后保存 crawled\_pages；
6. 将 crawl\_tasks 状态更新为 crawled；
7. 抓取成功后自动加入 extract\_queue；
8. 抓取失败后更新 crawl\_tasks.status=failed；
9. 抓取失败写入 crawler\_logs；
10. 支持 BullMQ 自动重试；
11. 任何异常不能导致 Worker 崩溃；
12. 日志里不能输出敏感信息。

请输出：
- CrawlProcessor 完整代码；
- 相关 payload 类型；
- 任务状态更新逻辑；
- 错误处理；
- 如何手动添加一个测试 crawl job。

## 4.4 创建 extract\_queue Processor

```text id=“extract-processor-prompt” 请开发 extract\_queue 的 BullMQ Processor。

队列名称： extract\_queue

任务类型： - extract\_tool\_info - re\_extract\_tool\_info

要求： 1. 从 job.data 中读取 taskId； 2. 查询 crawl\_tasks 和 crawled\_pages； 3. 将任务状态更新为 extracting； 4. 调用 AiExtractionService.extractToolInfo(taskId)； 5. 保存 ai\_extraction\_results； 6. 调用 DuplicateCheckService.checkExtractionResult； 7. 调用 RiskCheckService.checkExtractionResult； 8. 成功后将 crawl\_tasks.status 更新为 extracted； 9. 成功后加入 review\_queue； 10. 失败后记录 ai\_usage\_logs 和 crawler\_logs； 11. AI 返回非 JSON 时要捕获并记录； 12. AI 超时不能导致 worker 崩溃； 13. daily\_limit 超限时任务应失败并给出明确错误。

请输出： - ExtractProcessor 完整代码； - 相关 DTO / payload； - 错误处理； - 测试方法。

---

## 4.5 创建 review\_queue Processor

```text id="review-processor-prompt"
请开发 review\_queue 的 BullMQ Processor。

队列名称：
review\_queue

任务类型：
- create\_ingestion\_review

要求：
1. 从 job.data 中读取 extractionResultId；
2. 查询 ai\_extraction\_results；
3. 读取对应 duplicate\_check\_results；
4. 读取对应 risk\_check\_results；
5. 创建 ingestion\_reviews；
6. extracted\_data 使用 AI 提取结果 structured\_data；
7. confidence\_score 使用 AI 提取结果；
8. duplicate\_status 和 risk\_status 要正确写入；
9. review\_status 默认 pending；
10. 更新 crawl\_tasks.status 为 review\_pending；
11. 写入 crawler\_logs；
12. 如果已存在 review，不重复创建。

请输出：
- ReviewProcessor 完整代码；
- 幂等处理逻辑；
- 测试方法。

## 4.6 创建 sync\_queue Processor

```text id=“sync-processor-prompt” 请开发 sync\_queue 的 BullMQ Processor。

队列名称： sync\_queue

任务类型： - sync\_tool - sync\_sitemap - sync\_llms - sync\_geo\_pages - sync\_rank

要求： 1. 工具发布后调用 SearchSyncService.syncTool； 2. 清理工具相关 Redis 缓存； 3. 触发 Sitemap 重新生成； 4. 触发 llms.txt / llms-full.txt 重新生成； 5. 检查相关 GEO 页面是否需要补充该工具； 6. 记录 search\_sync\_logs； 7. 失败任务支持重试； 8. 同步失败不能影响工具创建事务； 9. 每类任务要有独立错误处理； 10. 同步结果写入日志。

请输出： - SyncProcessor 完整代码； - PostPublishService； - sync task payload 类型； - 测试方法。

---

# 五、Crawler / Ingestion 开发提示词

## 5.1 创建采集相关 Prisma 模型

```text id="crawler-prisma-prompt"
请根据 AI导航平台数据库设计文档 V1.2，补充 Prisma Schema。

需要新增模型：
- CrawlSource
- CrawlTask
- CrawledPage
- AiExtractionResult
- AiModelConfig
- AiUsageLog
- DuplicateCheckResult
- RiskCheckResult
- IngestionReview
- ToolSubmission
- PaymentSubmission
- CrawlerLog
- QueueJobLog
- LinkCheckLog

要求：
1. 所有主键使用 UUID；
2. 表名使用 @@map 映射为 snake\_case；
3. 字段使用 camelCase；
4. JSON 字段使用 Json；
5. 时间字段包含 createdAt / updatedAt；
6. 任务表需要 status、taskType、retryCount；
7. AI 模型配置表必须有 encryptedApiKey 和 apiKeyLast4；
8. 投稿表必须有 submitterEmail；
9. 入库审核表必须能关联 task、submission、paymentSubmission、extractionResult、createdTool；
10. 添加必要索引；
11. 不破坏已有模型；
12. 生成 migration。

请输出：
- 完整新增 Prisma models；
- 与已有 Tool/Admin/User 的关系；
- migration 命令；
- 注意事项。

## 5.2 创建 CrawlerModule 基础版

```text id=“crawler-module-prompt” 请开发 AI导航平台 CrawlerModule 基础版。

功能： 输入一个 URL，抓取公开网页内容，并保存为 crawled\_pages。

技术要求： NestJS + TypeScript。

CrawlerService 需要实现： - crawlUrl(taskId: string) - validateUrl(url: string) - normalizeUrl(url: string) - fetchHtml(url: string) - extractMetadata(html: string) - extractMainText(html: string) - extractFavicon(html: string, finalUrl: string) - saveCrawledPage(taskId, result) - writeCrawlerLog(taskId, level, message, detail)

安全要求： 1. 必须防 SSRF； 2. 禁止访问 localhost、127.0.0.1、内网 IP、169.254.169.254； 3. 禁止 file://、ftp://； 4. 设置超时时间； 5. 设置最大正文长度； 6. 非 HTML 内容跳过； 7. 大文件不下载； 8. 跟随重定向但最多 5 次； 9. 使用 CRAWLER\_USER\_AGENT； 10. 抓取失败要记录 crawler\_logs。

请输出： - CrawlerModule； - CrawlerService； - URL 工具函数； - SSRF 防护代码； - 正文提取方法； - 测试方法。

---

## 5.3 创建 IngestionModule 单个 URL 采集

```text id="ingestion-single-prompt"
请开发 AI导航平台 IngestionModule 的单个 URL 采集功能。

接口：
POST /admin/ingestion/crawl-single

权限：
editor / admin / super\_admin

请求 DTO：
{
 url: string
 sourceType?: string
 autoGenerateFaq?: boolean
 autoSuggestCategory?: boolean
 autoSuggestTags?: boolean
 createReviewAfterExtraction?: boolean
 priority?: number
}

要求：
1. 校验 URL 合法；
2. 标准化 URL；
3. 提取 domain；
4. 创建 crawl\_tasks；
5. taskType=single；
6. status=queued；
7. 加入 crawl\_queue；
8. 写入 admin\_logs；
9. 返回 taskId；
10. Swagger 注解完整；
11. URL 无效返回明确错误；
12. 禁止 SSRF 风险 URL。

请输出：
- Controller；
- Service；
- DTO；
- Repository；
- 测试方法。

## 5.4 创建 IngestionModule 批量 URL 采集

```text id=“ingestion-batch-prompt” 请开发 AI导航平台 IngestionModule 的批量 URL 采集功能。

接口： POST /admin/ingestion/crawl-batch

权限： editor / admin / super\_admin

请求： { urls: string[] sourceType?: string autoGenerateFaq?: boolean autoSuggestCategory?: boolean autoSuggestTags?: boolean priority?: number }

要求： 1. 单次最多 100 个 URL； 2. 校验每个 URL； 3. 标准化 URL； 4. 去除重复 URL； 5. 已经存在于 crawl\_tasks 的 URL 给出 skipped； 6. 已经存在于 tools 的 domain 给出 possible\_duplicate； 7. 有效 URL 批量创建 crawl\_tasks； 8. 每个有效任务加入 crawl\_queue； 9. 返回 total、created、skipped、errors； 10. 写入 admin\_logs； 11. 不允许一个无效 URL 导致整个批次失败。

请输出： - Controller； - Service； - DTO； - 批量处理逻辑； - 测试方法。

---

## 5.5 创建采集任务列表和详情接口

```text id="ingestion-tasks-prompt"
请开发采集任务列表和详情接口。

接口：
GET /admin/ingestion/tasks
GET /admin/ingestion/tasks/:id
POST /admin/ingestion/tasks/:id/retry
POST /admin/ingestion/tasks/:id/cancel

要求：
1. 支持分页；
2. 支持 status、taskType、sourceId、domain、keyword、date range 筛选；
3. 详情需要返回 crawl\_task、crawled\_page、ai\_extraction\_result、duplicate\_check\_result、risk\_check\_result、ingestion\_review、crawler\_logs、queue logs；
4. retry 只能重试 failed / cancelled 的任务；
5. cancel 只能取消 pending / queued 的任务；
6. 操作写入 admin\_logs；
7. Swagger 注解完整。

请输出完整代码和测试方法。

# 六、AI 模型配置 / AI 提取开发提示词

## 6.1 开发 AI 模型配置模块

```text id=“ai-model-config-prompt” 请开发 AI导航平台 AiModelConfigModule。

接口： GET /admin/ai-models POST /admin/ai-models PATCH /admin/ai-models/:id DELETE /admin/ai-models/:id POST /admin/ai-models/:id/test

权限： 仅 super\_admin 可访问。

字段： provider model baseUrl apiKey purpose priority enabled dailyLimit timeoutSeconds maxTokens temperature

安全要求： 1. apiKey 必须使用 AES-256-GCM 加密存储； 2. 数据库只保存 encryptedApiKey； 3. 额外保存 apiKeyLast4； 4. API 返回时只返回 apiKeyMasked； 5. 不允许任何接口返回明文 apiKey； 6. 不允许日志打印 apiKey； 7. 更新 apiKey 时重新加密； 8. 删除建议做禁用； 9. 所有操作写入 admin\_logs。

测试接口要求： 1. 解密 API Key； 2. 调用对应 provider； 3. 支持 OpenAI-Compatible baseUrl； 4. 返回 success、latencyMs、output 摘要； 5. 记录 ai\_usage\_logs。

请输出： - Controller； - Service； - DTO； - CryptoUtil； - Provider 调用适配； - Swagger； - 测试方法。

---

## 6.2 开发 AI 工具信息提取模块

```text id="ai-extraction-prompt"
请开发 AI导航平台 AiExtractionModule。

目标：
把 crawled\_pages 中的网页内容，通过后台配置的大模型 API，提取成结构化 AI 工具数据。

核心方法：
extractToolInfo(taskId: string)
reExtract(taskId: string, options)
buildPrompt(input)
callModel(config, prompt)
safeParseModelJson(raw)
normalizeExtractionData(data)
saveExtractionResult(taskId, result)

要求：
1. 从 crawled\_pages 读取 title、metaDescription、rawText、url；
2. rawText 需要限制最大长度；
3. 从 AiModelConfigModule 获取 purpose=tool\_extraction 的可用模型；
4. 调用模型；
5. 模型必须输出 JSON；
6. 支持 Markdown 包裹 JSON 的容错解析；
7. 解析失败要保存 raw\_output 和 error\_message；
8. 成功保存 ai\_extraction\_results；
9. 记录 provider、model、inputTokens、outputTokens、duration；
10. 写入 ai\_usage\_logs；
11. structuredData 必须符合工具字段结构；
12. 不确定字段允许 null；
13. confidenceScore 必须为 0-100；
14. 失败不能导致 Worker 崩溃。

请输出完整模块代码、Prompt 模板、类型定义和测试方法。

## 6.3 AI 提取 Prompt 模板

```text id=“tool-extraction-prompt-template” 请把以下 Prompt 模板写入 AiExtractionModule，作为 tool\_extraction 的默认 prompt。

你是一个 AI 工具导航平台的数据编辑。

请从以下网页内容中提取 AI 工具信息，并输出严格 JSON。

要求： 1. 不要编造网页中没有的信息； 2. 不确定的字段填写 null； 3. 判断该页面是否属于 AI 工具； 4. 给出分类建议； 5. 给出标签建议； 6. 生成适合 SEO 的一句话简介； 7. 生成 3-5 个 FAQ； 8. 给出置信度 confidenceScore，范围 0-100； 9. 如果发现风险内容，请写入 riskFlags； 10. 输出必须是 JSON，不要输出 Markdown 解释。

网页 URL： {{url}}

网页标题： {{title}}

网页描述： {{metaDescription}}

网页正文： {{content}}

请输出 JSON： { “isAiTool”: true, “name”: ““,”slug”: ““,”website”: ““,”shortDescription”: ““,”whatIs”: ““,”features”: [], “pros”: [], “cons”: [], “pricingType”: ““,”pricingSummary”: ““,”isFree”: null, “supportChinese”: null, “needVpn”: null, “isOpenSource”: null, “platforms”: [], “aiModels”: [], “targetUsers”: [], “useCases”: [], “categorySuggestions”: [], “tagSuggestions”: [], “faqs”: [ { “question”: ““,”answer”: “” } ], “seoTitle”: ““,”seoDescription”: ““,”geoSummary”: ““,”answerSnippet”: ““,”confidenceScore”: 0, “riskFlags”: [] }

---

# 七、去重 / 风险检测开发提示词

## 7.1 开发 DuplicateCheckModule

```text id="duplicate-check-prompt"
请开发 AI导航平台 DuplicateCheckModule。

目标：
判断 AI 提取出来的候选工具是否已经存在于 tools 表中。

输入：
aiExtractionResultId

检查维度：
1. website normalized URL；
2. domain；
3. slug；
4. name；
5. shortDescription 相似度。

输出状态：
- unique
- possible\_duplicate
- duplicate
- update\_existing
- unchecked

要求：
1. website 完全匹配则 duplicate；
2. domain 完全匹配则 possible\_duplicate 或 duplicate；
3. slug 完全匹配则 duplicate；
4. name 高相似度则 possible\_duplicate；
5. 保存 duplicate\_check\_results；
6. 返回 matchedToolId、matchType、similarityScore、status；
7. 审核页需要能展示匹配到的工具；
8. 不要误删或自动合并。

请输出：
- DuplicateCheckModule；
- Service；
- 简单相似度函数；
- Repository；
- 测试方法。

## 7.2 开发 RiskCheckModule

```text id=“risk-check-prompt” 请开发 AI导航平台 RiskCheckModule 基础版。

目标： 对 AI 提取出来的候选工具进行风险初筛。

风险标签： adult gambling malware phishing fake\_finance not\_ai\_tool broken\_site low\_quality copyright\_risk misleading\_claim

风险等级： low medium high critical

要求： 1. 根据 URL 和正文关键词进行规则检测； 2. 根据 AI 提取的 isAiTool 判断 not\_ai\_tool； 3. 根据 riskFlags 合并风险结果； 4. 保存 risk\_check\_results； 5. high / critical 需要 autoRejectSuggested=true； 6. 不要自动删除数据； 7. 仅给审核员风险提示； 8. 未来可扩展 AI 风险判断。

请输出： - RiskCheckModule； - RiskCheckService； - 风险关键词配置； - 检测逻辑； - 测试方法。

---

# 八、入库审核 / 创建工具开发提示词

## 8.1 开发 ReviewModule 入库审核

```text id="review-module-prompt"
请开发 AI导航平台 ReviewModule。

接口：
GET /admin/ingestion/reviews
GET /admin/ingestion/reviews/:id
POST /admin/ingestion/reviews/:id/approve
POST /admin/ingestion/reviews/:id/reject
POST /admin/ingestion/reviews/:id/merge
POST /admin/ingestion/reviews/:id/mark-duplicate
POST /admin/ingestion/reviews/:id/mark-risk

权限：
reviewer / admin / super\_admin

要求：
1. 列表支持 reviewStatus、sourceType、duplicateStatus、riskStatus、confidenceMin、paidOnly、keyword 筛选；
2. 详情返回来源、抓取结果、AI 提取结果、去重结果、风险结果、投稿信息、付费信息；
3. 审核通过可以创建工具草稿或直接发布；
4. 驳回必须填写原因；
5. 合并可以把部分字段合并到已有工具；
6. duplicate 状态不能直接创建新工具；
7. high / critical 风险不能直接发布；
8. 所有操作写入 admin\_logs；
9. Swagger 注解完整。

请输出：
- Controller；
- Service；
- DTO；
- Repository；
- 权限 Guard；
- 测试方法。

## 8.2 审核通过并创建工具

```text id=“approve-create-tool-prompt” 请实现 ReviewModule 中的“审核通过并创建工具”功能。

接口： POST /admin/ingestion/reviews/:id/approve

请求： { “publishMode”: “draft” | “published” | “scheduled”, “categoryIds”: [], “tagIds”: [], “seo”: { “title”: ““,”description”: “” }, “reviewNote”: “” }

要求： 1. 读取 ingestion\_reviews； 2. 校验 review\_status 必须允许审核； 3. 校验 extracted\_data； 4. 校验 slug 唯一； 5. 校验 website 不重复； 6. 校验至少 1 个分类； 7. 校验至少 3 个标签； 8. duplicate 状态不允许创建新工具； 9. high / critical 风险不允许直接发布； 10. 使用 Prisma transaction； 11. 创建 tools； 12. 创建 tool\_contents； 13. 创建 tool\_faqs； 14. 创建 tool\_categories； 15. 创建 tool\_tags； 16. 创建 seo\_meta； 17. 更新 ingestion\_reviews.review\_status； 18. 写入 created\_tool\_id； 19. 写入 admin\_logs； 20. transaction 成功后调用 PostPublishService； 21. PostPublishService 加入 sync\_queue； 22. 任何失败不能产生半成品工具。

请输出完整代码和测试方法。

---

## 8.3 合并到已有工具

```text id="merge-existing-tool-prompt"
请实现 ReviewModule 中的“合并到已有工具”功能。

接口：
POST /admin/ingestion/reviews/:id/merge

请求：
{
 "toolId": "existing-tool-id",
 "mergeFields": ["pricingSummary", "features", "faqs"],
 "reviewNote": ""
}

要求：
1. 查询 ingestion\_review；
2. 查询已有工具；
3. 只合并用户选择的字段；
4. FAQ 合并时避免重复问题；
5. features 合并时避免重复项；
6. 更新 tool\_contents；
7. 更新 tool\_faqs；
8. 更新 ingestion\_reviews.review\_status=merged；
9. 写入 merged\_tool\_id；
10. 写入 admin\_logs；
11. 合并后触发 PostPublishService，同步搜索和缓存；
12. 使用 Prisma transaction。

请输出完整代码和测试方法。

## 8.4 创建 PostPublishService

```text id=“post-publish-service-prompt” 请创建 AI导航平台 PostPublishService。

用途： 所有工具创建、发布、合并更新后，统一触发后续同步任务。

方法： handleToolPublished(toolId: string, options?: { reason: string }) handleToolUpdated(toolId: string, options?: { reason: string })

需要执行： 1. QueueService.addSyncJob({ type: “sync\_tool”, toolId }) 2. QueueService.addSyncJob({ type: “sync\_sitemap”, entityType: “tool”, entityId: toolId }) 3. QueueService.addSyncJob({ type: “sync\_llms”, entityType: “tool”, entityId: toolId }) 4. QueueService.addSyncJob({ type: “sync\_geo\_pages”, toolId }) 5. 清理 Redis 工具相关缓存； 6. 记录日志。

要求： 1. 该服务不要直接阻塞工具创建； 2. 同步失败由 sync\_queue 重试； 3. 可被 ToolModule 和 ReviewModule 复用； 4. 后续可扩展榜单重算。

请输出完整代码。

---

# 九、投稿 / 付费提交开发提示词

## 9.1 开发用户投稿模块

```text id="submission-module-prompt"
请开发 AI导航平台 SubmissionModule。

前台接口：
POST /submissions/tools
GET /submissions/tools/:id/status

后台接口：
GET /admin/submissions/tools
GET /admin/submissions/tools/:id
PATCH /admin/submissions/tools/:id/status
POST /admin/submissions/tools/:id/create-crawl-task

投稿字段：
toolName
website
description
submitterName
submitterEmail
submitterCompany
categorySuggestion
tagSuggestions
promotionIntent
note

要求：
1. 前台投稿游客可访问；
2. 必须做 IP 限流；
3. 必须校验邮箱；
4. 必须校验 URL；
5. 简介必须有最小长度；
6. 写入 tool\_submissions；
7. 投稿成功后可自动创建 crawl\_task；
8. 自动加入 crawl\_queue；
9. 后台可查看投稿；
10. 后台可修改投稿状态；
11. 投稿状态变更写入 admin\_logs；
12. 查询投稿状态需要 email 校验。

请输出完整代码和测试方法。

## 9.2 开发前台投稿页面

```text id=“submit-page-prompt” 请开发 AI导航平台前台投稿页面。

页面路径： /submit /submit/success

技术： Next.js App Router + TypeScript + Tailwind CSS + shadcn/ui

表单字段： 1. 工具名称； 2. 官网； 3. 工具简介； 4. 提交人名称； 5. 联系邮箱； 6. 公司名称； 7. 分类建议； 8. 标签建议； 9. 是否希望推广； 10. 备注。

设计要求： - 背景 #f7f3ef； - 卡片背景 #FFFDF9； - 主色 #1AA049； - 表单清晰； - 移动端适配； - 提交按钮有 loading； - 错误提示清楚； - 成功后跳转 /submit/success。

文案要求： 页面要明确提示： “提交不保证一定收录，平台会进行人工审核。” “如果希望加急审核或推广，可以勾选推广意向。”

请输出： - 页面代码； - 表单组件； - API service； - 类型定义； - 测试方法。

---

## 9.3 开发付费提交预留模块

```text id="payment-submission-prompt"
请开发 AI导航平台 PaymentSubmissionModule 的 MVP 预留版。

接口：
GET /admin/payment-submissions
POST /admin/payment-submissions
POST /admin/payment-submissions/:id/mark-paid
POST /admin/payment-submissions/:id/create-priority-review

说明：
MVP 阶段暂不接真实支付，只支持后台创建和手动标记支付成功。

字段：
submissionId
toolId
packageType
amount
currency
paymentProvider
paymentOrderNo
paymentStatus
reviewPriority
paidAt

要求：
1. packageType 支持 paid\_fast\_review、paid\_listing、paid\_featured、paid\_sponsored；
2. 后台可创建付费提交；
3. 后台可标记已支付；
4. 标记已支付后 paymentStatus=paid；
5. 已支付提交进入优先审核；
6. 创建优先审核时 reviewPriority 更高；
7. 所有操作写入 admin\_logs；
8. 页面和接口必须提示：付费只代表优先审核，不保证收录或推荐。

请输出完整代码和测试方法。

# 十、后台采集中心页面开发提示词

## 10.1 采集 Dashboard 页面

```text id=“admin-ingestion-dashboard-prompt” 请开发 AI导航平台后台采集 Dashboard 页面。

页面路径： /admin/ingestion

接口： GET /admin/ingestion/dashboard

展示模块： 1. 今日采集任务； 2. 今日抓取成功； 3. 今日 AI 提取； 4. 待审核入库； 5. 疑似重复； 6. 风险内容； 7. 付费优先审核； 8. 今日 AI 成本； 9. crawl\_queue 状态； 10. extract\_queue 状态； 11. review\_queue 状态； 12. sync\_queue 状态； 13. 最近失败任务； 14. 最近待审核记录。

技术： Next.js App Router + TypeScript + Tailwind + shadcn/ui

要求： 1. 使用后台 Layout； 2. 仅后台用户可访问； 3. 数据卡片可点击跳转； 4. 风险指标需要高亮； 5. 队列失败数需要醒目； 6. 支持 loading / error / empty 状态； 7. 移动端基础适配。

请输出完整页面代码、组件、类型定义和测试方法。

---

## 10.2 单个 URL 采集后台页面

```text id="admin-crawl-single-page-prompt"
请开发后台单个 URL 采集页面。

页面路径：
/admin/ingestion/crawl-single

接口：
POST /admin/ingestion/crawl-single

表单字段：
- url
- sourceType
- autoGenerateFaq
- autoSuggestCategory
- autoSuggestTags
- createReviewAfterExtraction
- priority
- note

要求：
1. URL 必填；
2. URL 格式校验；
3. sourceType 使用 select；
4. 默认开启 FAQ、分类、标签建议；
5. 提交后显示任务创建结果；
6. 成功后可跳转采集任务详情；
7. 失败时显示明确错误；
8. 需要 loading 状态；
9. 使用后台权限。

请输出完整代码。

## 10.3 批量 URL 采集后台页面

```text id=“admin-crawl-batch-page-prompt” 请开发后台批量 URL 采集页面。

页面路径： /admin/ingestion/crawl-batch

接口： POST /admin/ingestion/crawl-batch

功能： 1. 多行文本框粘贴 URL； 2. 一行一个 URL； 3. 前端先做基础校验； 4. 显示总数、有效数、无效数； 5. 提交后展示每条 URL 的处理结果； 6. 有效 URL 创建任务； 7. 无效 URL 显示错误原因； 8. 支持最多 100 条； 9. 预留 CSV 上传入口。

请输出完整页面、组件和测试方法。

---

## 10.4 采集任务列表页面

```text id="admin-crawl-tasks-page-prompt"
请开发后台采集任务列表页面。

页面路径：
/admin/ingestion/tasks

接口：
GET /admin/ingestion/tasks

表格字段：
- URL
- domain
- taskType
- sourceType
- status
- priority
- retryCount
- createdByAdmin
- createdAt
- updatedAt
- 操作

筛选：
- status
- taskType
- sourceId
- domain
- keyword
- date range

操作：
- 查看详情
- 重试
- 取消
- 提交审核

要求：
1. 使用 DataTable；
2. 状态用 Badge；
3. failed 状态红色；
4. extracting / crawling 显示进行中；
5. 支持分页；
6. 支持权限控制。

请输出完整代码。

## 10.5 入库审核详情后台页面

```text id=“admin-review-detail-page-prompt” 请开发后台入库审核详情页。

页面路径： /admin/ingestion/reviews/[id]

接口： GET /admin/ingestion/reviews/:id POST /admin/ingestion/reviews/:id/approve POST /admin/ingestion/reviews/:id/reject POST /admin/ingestion/reviews/:id/merge

页面布局： 三栏布局： 左侧：来源和原始抓取信息； 中间：AI 提取后的工具草稿编辑； 右侧：去重、风险、审核操作。

中间可编辑字段： - name - slug - website - logo - shortDescription - pricingType - isFree - supportChinese - needVpn - isOpenSource - categoryIds - tagIds - whatIs - features - pros - cons - pricingSummary - faqs - seoTitle - seoDescription - geoSummary - answerSnippet

审核操作： 1. 通过并创建草稿； 2. 通过并发布； 3. 驳回； 4. 合并到已有工具； 5. 标记重复； 6. 标记风险； 7. 暂存修改。

强校验： - name 必填； - website 必填； - slug 必填； - 至少 1 个分类； - 至少 3 个标签； - high / critical 风险不能直接发布； - duplicate 不能创建新工具。

请输出完整页面代码、表单组件、API service 和测试方法。

---

## 10.6 AI 模型配置后台页面

```text id="admin-ai-models-page-prompt"
请开发后台 AI 模型配置页面。

页面路径：
/admin/ingestion/ai-models

权限：
仅 super\_admin 可访问。

接口：
GET /admin/ai-models
POST /admin/ai-models
PATCH /admin/ai-models/:id
POST /admin/ai-models/:id/test

页面功能：
1. 模型配置列表；
2. 新增模型配置；
3. 编辑模型配置；
4. 禁用模型；
5. 测试模型；
6. 显示今日调用量；
7. API Key 脱敏显示。

字段：
provider
model
baseUrl
apiKey
purpose
priority
enabled
dailyLimit
timeoutSeconds
maxTokens
temperature

要求：
1. apiKey 使用 password 输入；
2. 列表只显示 apiKeyMasked；
3. 测试模型时显示 latencyMs 和成功/失败；
4. 普通 admin 不能访问；
5. 不在前端保存明文 Key；
6. 保存后不回显完整 Key。

请输出完整页面代码。

# 十一、测试与代码审查提示词 V1.2

## 11.1 采集链路测试提示词

```text id=“crawler-flow-test-prompt” 请为 AI导航平台采集链路编写测试方案和关键测试代码。

测试范围： 1. POST /admin/ingestion/crawl-single； 2. crawl\_queue processor； 3. CrawlerService； 4. extract\_queue processor； 5. AiExtractionService； 6. DuplicateCheckService； 7. RiskCheckService； 8. review\_queue processor； 9. ingestion\_reviews 创建。

测试场景： - 正常 URL； - 无效 URL； - SSRF URL； - 抓取超时； - 非 HTML 内容； - AI 返回合法 JSON； - AI 返回非法 JSON； - AI 模型未配置； - daily\_limit 超限； - 已存在工具重复； - 风险内容； - 任务失败重试。

要求： 1. 使用 Jest； 2. 外部 HTTP 请求需要 mock； 3. AI 模型调用需要 mock； 4. 队列可以用测试队列或 mock； 5. 检查数据库状态变化； 6. 检查日志写入。

请输出测试文件和运行方法。

---

## 11.2 审核创建工具测试提示词

```text id="review-create-tool-test-prompt"
请为入库审核通过并创建工具功能编写测试。

接口：
POST /admin/ingestion/reviews/:id/approve

测试场景：
1. 正常创建工具草稿；
2. 正常创建并发布；
3. slug 重复；
4. website 重复；
5. 分类为空；
6. 标签少于 3 个；
7. duplicate 状态禁止创建；
8. high risk 禁止直接发布；
9. Prisma transaction 回滚；
10. 创建成功后触发 sync\_queue；
11. admin\_logs 写入；
12. created\_tool\_id 写入 ingestion\_reviews。

要求：
- 使用 Jest；
- mock PostPublishService；
- 检查 tools、tool\_contents、tool\_faqs、seo\_meta；
- 确保失败时不产生半成品工具。

请输出测试代码。

## 11.3 API Key 安全审查提示词

```text id=“api-key-security-review-prompt” 请审查以下 AI 模型配置模块代码，重点检查 API Key 安全。

检查项： 1. API Key 是否加密存储； 2. 是否使用安全随机 IV； 3. 是否使用认证加密，例如 AES-256-GCM； 4. 是否保存 apiKeyLast4； 5. 接口是否只返回 apiKeyMasked； 6. 日志是否可能打印明文 Key； 7. 错误对象是否可能包含明文 Key； 8. 前端是否保存明文 Key； 9. 普通 admin 是否能访问； 10. super\_admin 权限是否正确； 11. 测试接口是否安全； 12. 删除或禁用是否合理。

请输出： - 严重风险； - 中等风险； - 优化建议； - 是否建议合并。

---

## 11.4 Worker / 队列代码审查提示词

```text id="worker-queue-review-prompt"
请审查以下 Worker 和 BullMQ 队列代码。

重点检查：
1. Worker 是否独立于 HTTP API；
2. Processor 是否捕获异常；
3. 失败任务是否写入日志；
4. 是否支持重试；
5. 是否会重复创建数据；
6. 是否有幂等处理；
7. 是否可能造成队列死循环；
8. 是否正确更新任务状态；
9. 是否可能阻塞 Worker；
10. 是否控制并发；
11. 是否记录 queue\_job\_logs；
12. 是否泄露敏感信息；
13. 是否有数据库事务；
14. 是否能安全关闭。

请输出问题和修复建议。

# 十二、V1.2 推荐开发顺序提示词

## 12.1 第一阶段：先跑通队列

```text id=“phase-queue-prompt” 请先帮我完成 AI导航平台的 Worker + BullMQ 基础设施。

只做以下内容： 1. worker.ts； 2. QueueModule； 3. QueueService； 4. 五个队列注册； 5. 一个测试 Processor； 6. /admin/queues/status； 7. Docker Compose 增加 worker； 8. 本地测试任务添加和消费。

不要开发采集业务逻辑，先确保队列能跑通。

---

## 12.2 第二阶段：跑通单个 URL 采集

```text id="phase-single-crawl-prompt"
请在已完成 QueueModule 的基础上，开发单个 URL 采集闭环。

只做以下内容：
1. crawl\_tasks；
2. crawled\_pages；
3. CrawlerModule；
4. POST /admin/ingestion/crawl-single；
5. crawl\_queue processor；
6. 采集任务列表和详情；
7. 抓取日志。

暂时不接 AI 提取，只要能从 URL 抓取 title、description、raw\_text 并保存。

## 12.3 第三阶段：接入 AI 提取

```text id=“phase-ai-extraction-prompt” 请在单个 URL 采集已跑通的基础上，开发 AI 提取链路。

只做以下内容： 1. AiModelConfigModule； 2. API Key 加密； 3. AI 模型测试接口； 4. AiExtractionModule； 5. extract\_queue processor； 6. ai\_extraction\_results； 7. ai\_usage\_logs； 8. AI 提取结果查看接口。

暂时不做入库审核，只要能把网页内容转成结构化 JSON 并保存。

---

## 12.4 第四阶段：接入审核入库

```text id="phase-review-ingestion-prompt"
请在 AI 提取已跑通的基础上，开发入库审核闭环。

只做以下内容：
1. DuplicateCheckModule；
2. RiskCheckModule；
3. review\_queue processor；
4. ingestion\_reviews；
5. 入库审核列表；
6. 入库审核详情；
7. 审核通过创建工具；
8. 审核驳回；
9. 合并到已有工具；
10. PostPublishService。

目标是让一个 URL 最终可以变成工具库中的工具。

## 12.5 第五阶段：接入投稿

```text id=“phase-submission-prompt” 请在采集和审核链路已跑通后，开发用户投稿功能。

只做以下内容： 1. tool\_submissions； 2. POST /submissions/tools； 3. 投稿自动创建 crawl\_task； 4. 后台投稿列表； 5. 后台投稿详情； 6. 投稿状态更新； 7. /submit 前台页面； 8. /submit/success 页面。

目标是让用户提交工具后，系统自动进入采集和审核流程。

---

# 十三、最终使用建议

V1.2 开发时不要一次性让 AI 编程工具做完整采集系统。

错误方式：

```text id="bad-v12-prompt"
帮我把自动爬虫和 AI 入库系统全部做完。

正确方式：

text id="good-v12-prompt" 请先实现 QueueModule 和 Worker，让五个 BullMQ 队列可以创建、消费、查看状态和失败重试。

推荐顺序：

text id="v12-dev-order" Worker + Queue ↓ Crawler 单个 URL 抓取 ↓ AI 模型配置 ↓ AI 提取 ↓ 去重和风险检测 ↓ 入库审核 ↓ 审核通过创建工具 ↓ 投稿 ↓ 批量采集 ↓ 采集源管理 ↓ 自动采集

# 十四、最终结论

V1.2 提示词库的核心目标是让 Cursor / Claude Code 能稳定开发以下闭环：

text id="v12-final-flow" URL / 投稿 / 采集源 ↓ crawl\_queue ↓ CrawlerModule ↓ extract\_queue ↓ AiExtractionModule ↓ DuplicateCheckModule ↓ RiskCheckModule ↓ review\_queue ↓ ReviewModule ↓ ToolCreationService ↓ PostPublishService ↓ Typesense / Sitemap / llms.txt

MVP 阶段最重要的是先跑通：

text id="mvp-critical-v12" 单个 URL 采集 + AI 提取 + 入库审核 + 创建工具 + 同步搜索和 SEO/GEO

只要这条链路跑通，后面做自动采集、Hugging Face、GitHub、Product Hunt、付费提交、工具方后台都会顺很多。

# 十五、版本记录

| 版本 | 日期 | 说明 |
| --- | --- | --- |
| V1.0 | 2026-06-17 | 完成基础 Cursor / Claude Code 开发提示词库 |
| V1.2 | 2026-06-17 | 增加 Worker、BullMQ、采集中心、AI 提取、AI 模型配置、API Key 加密、投稿、入库审核、付费提交预留和后台采集页面提示词 |