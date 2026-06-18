# AI导航平台 MVP 开发任务拆解清单 V1.2

# 一、文档信息

| 项目 | 内容 |
| --- | --- |
| 文档名称 | MVP 开发任务拆解清单 |
| 项目名称 | AI导航平台 |
| 当前版本 | V1.2 |
| 更新时间 | 2026-06-17 |
| 适用阶段 | MVP 开发执行 |
| 技术栈 | Next.js + NestJS + PostgreSQL + Redis + BullMQ + Typesense |
| 新增能力 | 采集中心、AI 提取、投稿、入库审核、Worker、队列 |
| 使用对象 | Cursor、Claude Code、开发人员、外包团队、测试人员 |
| 目标 | 把路线图拆成可直接执行的任务卡 |

# 二、本次版本更新说明

V1.2 相比 V1.0 / V1.1 主要新增以下任务：

| 模块 | 新增内容 |
| --- | --- |
| Worker | 增加独立 worker 进程 |
| BullMQ | 增加 crawl / extract / review / sync / link-check 队列 |
| 采集中心 | 增加单个 URL 采集、批量采集、采集任务管理 |
| AI 提取 | 增加大模型配置、网页信息结构化提取、AI 调用日志 |
| 入库审核 | 增加采集结果审核、通过、驳回、合并 |
| 用户投稿 | 增加前台投稿和后台审核 |
| 付费提交 | 增加付费提交数据结构和后台预留 |
| 外链检测 | 增加工具官网可用性检测 |
| 后台管理 | 增加采集 Dashboard、审核队列、AI 模型配置、采集日志 |
| 运维 | 增加队列监控、Worker 健康检查、AI 成本监控 |

# 三、任务拆解原则 V1.2

本项目现在已经不是普通 AI 导航站，而是：

AI工具导航
+
工具知识库
+
SEO/GEO 内容系统
+
工具采集系统
+
AI 入库系统
+
审核中台

所以任务拆解必须遵守：

1. 先做基础架构，再做业务；
2. 先做数据库，再做 API，再做页面；
3. 先做工具系统，再做采集入库；
4. 先做手动采集，再做自动采集；
5. 先做人工审核，再考虑自动审核；
6. 先生成草稿，不自动公开发布；
7. 先保证数据质量，再追求采集速度；
8. 所有 AI 结果必须可人工修正；
9. 所有后台重要操作必须写入日志；
10. 所有工具发布后必须同步搜索、Sitemap、llms.txt。

# 四、任务优先级定义

| 优先级 | 含义 |
| --- | --- |
| P0 | MVP 必须完成，不完成不能上线 |
| P1 | MVP 建议完成，上线后可快速补 |
| P2 | V1.1 / 商业化阶段 |
| P3 | 长期规划 |

# 五、Sprint 1：基础架构任务补充

## TASK-0108：增加 worker 启动入口

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 模块 | Worker |
| 技术 | NestJS + BullMQ |
| 依赖 | TASK-0103、TASK-0105 |
| 交付物 | worker.ts、worker 启动命令 |

任务内容：

* 在后端项目中新增 worker.ts；
* Worker 与 API 共用 NestJS 模块；
* Worker 不启动 HTTP 服务；
* Worker 只负责消费 BullMQ 队列；
* 配置独立启动命令；
* 增加 Docker worker 服务。

建议命令：

pnpm start:worker

验收标准：

* pnpm start:worker 可启动；
* worker 能连接 Redis；
* worker 启动后不占用 API 端口；
* worker 日志能显示队列启动状态；
* Docker Compose 中 backend 与 worker 可分别启动。

## TASK-0109：配置 BullMQ 队列基础设施

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 模块 | QueueModule |
| 技术 | BullMQ + Redis |
| 依赖 | Redis |
| 交付物 | QueueModule、QueueService |

需要创建队列：

crawl\_queue
extract\_queue
review\_queue
sync\_queue
link\_check\_queue

任务内容：

* 安装 BullMQ；
* 创建 QueueModule；
* 创建 QueueService；
* 封装添加任务方法；
* 封装查询队列状态方法；
* 封装失败任务重试方法；
* 记录 queue\_job\_logs；
* 支持任务失败重试。

验收标准：

* 可添加测试任务；
* worker 能消费测试任务；
* 任务成功和失败能记录；
* 队列状态接口可返回 waiting / active / failed；
* 失败任务可重试。

# 六、Sprint 2：Worker 与队列任务卡

## TASK-0201：实现 QueueModule

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 模块 | QueueModule |
| 接口 | /admin/queues/status |

任务内容：

* 创建 queue.module.ts；
* 创建 queue.service.ts；
* 注册五个队列；
* 提供添加任务方法；
* 提供查询队列状态方法；
* 提供重试失败任务方法；
* 提供清理已完成任务方法。

核心方法：

addCrawlJob(payload)
addExtractJob(payload)
addReviewJob(payload)
addSyncJob(payload)
addLinkCheckJob(payload)
getQueueStatus(queueName)
retryJob(queueName, jobId)
cleanCompleted(queueName, olderThanHours)

验收标准：

* 队列能正常创建；
* API 进程可以添加任务；
* Worker 进程可以消费任务；
* 后台可以查看队列状态；
* 队列任务有日志。

## TASK-0202：实现 crawl\_queue processor

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 队列 | crawl\_queue |
| 处理器 | CrawlProcessor |

任务类型：

crawl\_url
crawl\_source
crawl\_submission

任务内容：

* 消费 crawl\_queue；
* 根据 taskId 读取 crawl\_tasks；
* 调用 CrawlerService 抓取页面；
* 保存 crawled\_pages；
* 更新 crawl\_tasks 状态；
* 成功后加入 extract\_queue；
* 失败后记录 crawler\_logs。

验收标准：

* 任务能从 queued 变成 crawling；
* 抓取成功后状态变成 crawled；
* 抓取失败后状态变成 failed；
* 成功后自动进入 extract\_queue；
* 抓取日志可查看。

## TASK-0203：实现 extract\_queue processor

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 队列 | extract\_queue |
| 处理器 | ExtractProcessor |

任务内容：

* 消费 extract\_queue；
* 读取 crawled\_pages；
* 调用 AiExtractionService；
* 调用大模型提取结构化数据；
* 保存 ai\_extraction\_results；
* 更新 crawl\_tasks 状态；
* 调用 DuplicateCheckService；
* 调用 RiskCheckService；
* 成功后加入 review\_queue。

验收标准：

* AI 提取任务可执行；
* 结构化结果保存成功；
* 置信度保存成功；
* 去重检测执行成功；
* 风险检测执行成功；
* 成功后进入 review\_queue。

## TASK-0204：实现 review\_queue processor

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 队列 | review\_queue |
| 处理器 | ReviewProcessor |

任务内容：

* 消费 review\_queue；
* 根据 ai\_extraction\_results 创建 ingestion\_reviews；
* 将 extracted\_data 保存为审核草稿；
* 关联 duplicate\_check\_results；
* 关联 risk\_check\_results；
* 更新 crawl\_tasks 状态为 review\_pending。

验收标准：

* AI 提取完成后能自动生成审核记录；
* 审核记录出现在后台入库审核队列；
* review\_status 默认 pending；
* 采集任务状态更新正确。

## TASK-0205：实现 sync\_queue processor

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 队列 | sync\_queue |
| 处理器 | SyncProcessor |

任务类型：

sync\_tool
sync\_sitemap
sync\_llms
sync\_geo\_pages
sync\_rank

任务内容：

* 工具发布后同步 Typesense；
* 清理 Redis 缓存；
* 触发 Sitemap 更新；
* 触发 llms.txt 更新；
* 检查相关 GEO 页面；
* 记录 search\_sync\_logs。

验收标准：

* 工具创建后可自动进入搜索索引；
* Sitemap 可更新；
* llms.txt 可更新；
* 同步失败可重试；
* 同步日志可查看。

# 七、Sprint 9：采集中心 MVP 任务卡

## TASK-0901：创建采集相关数据库模型

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 模块 | Database / Prisma |
| 依赖 | Prisma 基础配置 |
| 交付物 | Prisma schema + migration |

需要新增表：

crawl\_sources
crawl\_tasks
crawled\_pages
ai\_extraction\_results
ai\_model\_configs
ai\_usage\_logs
duplicate\_check\_results
risk\_check\_results
crawler\_logs
ingestion\_reviews

任务内容：

* 按数据库设计文档 V1.2 创建模型；
* 添加枚举字段；
* 添加必要索引；
* 添加外键关系；
* 创建 migration；
* 更新 seed 脚本。

验收标准：

* migration 可执行；
* 表结构完整；
* 索引存在；
* 关系正确；
* Prisma Client 可正常生成。

## TASK-0902：实现 AiModelConfigModule

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 模块 | AiModelConfigModule |
| 权限 | super\_admin |
| 接口 | /admin/ai-models |

接口：

GET /admin/ai-models
POST /admin/ai-models
PATCH /admin/ai-models/:id
DELETE /admin/ai-models/:id
POST /admin/ai-models/:id/test

任务内容：

* 新增 AI 模型配置；
* 更新 AI 模型配置；
* 禁用 AI 模型配置；
* 测试模型调用；
* API Key 加密存储；
* API Key 脱敏返回；
* 记录 ai\_usage\_logs；
* 写入 admin\_logs。

安全要求：

* 不允许返回明文 API Key；
* 不允许日志打印 API Key；
* 仅 super\_admin 可访问；
* 使用 AES-256-GCM 加密。

验收标准：

* 可新增 OpenAI-Compatible 配置；
* API Key 数据库中为加密值；
* 列表只显示 sk-\*\*\*\*abcd；
* 测试模型可返回结果；
* 调用日志可记录。

## TASK-0903：实现 CrawlerModule 基础版

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 模块 | CrawlerModule |
| 依赖 | crawl\_tasks、crawled\_pages |
| 交付物 | CrawlerService |

任务内容：

* 抓取普通网页 URL；
* 跟随合理重定向；
* 获取 title；
* 获取 meta description；
* 提取正文 raw\_text；
* 提取 favicon；
* 保存 crawled\_pages；
* 写入 crawler\_logs；
* 处理超时；
* 处理非 HTML；
* 处理状态码异常；
* 防 SSRF。

防 SSRF 禁止访问：

127.0.0.1
localhost
0.0.0.0
10.0.0.0/8
172.16.0.0/12
192.168.0.0/16
169.254.169.254
file://
ftp://

验收标准：

* 输入 URL 可抓取页面；
* 能保存 title / description / raw\_text；
* 抓取失败有错误日志；
* 内网 IP 被拒绝；
* 超时不阻塞任务；
* 非 HTML 内容跳过。

## TASK-0904：实现 IngestionModule 单个 URL 采集

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 模块 | IngestionModule |
| 接口 | POST /admin/ingestion/crawl-single |

请求字段：

{
 "url": "https://example.com",
 "sourceType": "official",
 "autoGenerateFaq": true,
 "autoSuggestCategory": true,
 "autoSuggestTags": true,
 "createReviewAfterExtraction": true,
 "priority": 50
}

任务内容：

* 校验 URL；
* 标准化 URL；
* 提取 domain；
* 创建 crawl\_task；
* 加入 crawl\_queue；
* 返回 taskId；
* 写入 admin\_logs。

验收标准：

* 管理员可提交单个 URL；
* URL 无效时返回错误；
* 任务成功写入 crawl\_tasks；
* 任务进入 crawl\_queue；
* 后台任务列表可看到该任务。

## TASK-0905：实现 IngestionModule 批量 URL 采集

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 模块 | IngestionModule |
| 接口 | POST /admin/ingestion/crawl-batch |

任务内容：

* 接收 URL 数组；
* 批量校验 URL；
* 去除重复 URL；
* 批量创建 crawl\_tasks；
* 批量加入 crawl\_queue；
* 返回成功 / 失败列表；
* 写入 admin\_logs。

限制：

* MVP 单次最多 100 条；
* 无效 URL 不创建任务；
* 重复 URL 标记 skipped；
* 已存在工具 URL 提示 possible\_duplicate。

验收标准：

* 可一次提交多个 URL；
* 返回每条 URL 的处理结果；
* 有效 URL 进入队列；
* 无效 URL 返回原因；
* 批量任务不会阻塞 API。

## TASK-0906：实现 AiExtractionModule 工具信息提取

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 模块 | AiExtractionModule |
| 依赖 | AiModelConfigModule |
| 交付物 | AiExtractionService |

任务内容：

* 读取 crawled\_pages；
* 构造工具信息提取 Prompt；
* 获取可用 AI 模型配置；
* 调用模型；
* 解析 JSON；
* 标准化字段；
* 保存 ai\_extraction\_results；
* 记录 ai\_usage\_logs；
* 处理 JSON 解析失败；
* 支持重新提取。

AI 输出字段：

isAiTool
name
slug
website
shortDescription
whatIs
features
pros
cons
pricingType
pricingSummary
isFree
supportChinese
needVpn
isOpenSource
platforms
aiModels
targetUsers
useCases
categorySuggestions
tagSuggestions
faqs
seoTitle
seoDescription
geoSummary
answerSnippet
confidenceScore
riskFlags

验收标准：

* 可调用大模型；
* 可保存结构化结果；
* JSON 解析失败有错误日志；
* 不确定字段允许为 null；
* confidenceScore 可保存；
* ai\_usage\_logs 有 token 和耗时记录。

## TASK-0907：实现 DuplicateCheckModule

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 模块 | DuplicateCheckModule |
| 依赖 | tools、ai\_extraction\_results |

任务内容：

* 根据 website 检查重复；
* 根据 normalized\_url 检查重复；
* 根据 domain 检查重复；
* 根据 slug 检查重复；
* 根据 name 做相似检测；
* 保存 duplicate\_check\_results。

去重状态：

unique
possible\_duplicate
duplicate
update\_existing
unchecked

验收标准：

* 已存在官网可识别为 duplicate；
* 相似名称可识别为 possible\_duplicate；
* 新工具标记为 unique；
* 审核详情页能展示匹配工具；
* 检测结果可保存。

## TASK-0908：实现 RiskCheckModule 基础版

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 模块 | RiskCheckModule |
| 依赖 | ai\_extraction\_results |

任务内容：

* 检查 URL 风险；
* 检查内容关键词；
* 判断是否非 AI 工具；
* 检查成人、博彩、灰产、恶意软件下载关键词；
* 保存 risk\_check\_results；
* 给出 risk\_level。

风险等级：

low
medium
high
critical

验收标准：

* 正常 AI 工具标记 low；
* 非 AI 工具可标记 medium；
* 明显博彩/成人内容标记 high 或 critical；
* 风险结果可在审核页展示；
* high / critical 不允许直接发布。

## TASK-0909：实现采集任务列表接口

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 接口 | GET /admin/ingestion/tasks |

支持筛选：

* status；
* taskType；
* sourceId；
* domain；
* keyword；
* startDate；
* endDate。

返回字段：

* id；
* url；
* domain；
* taskType；
* sourceType；
* status；
* priority；
* retryCount；
* createdByAdmin；
* createdAt；
* updatedAt。

验收标准：

* 后台可分页查看任务；
* 可按状态筛选；
* 可查看失败任务；
* 可搜索 URL；
* 权限正常。

## TASK-0910：实现采集任务详情接口

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 接口 | GET /admin/ingestion/tasks/:id |

返回：

* crawl\_task；
* crawled\_page；
* ai\_extraction\_result；
* duplicate\_check\_result；
* risk\_check\_result；
* ingestion\_review；
* crawler\_logs；
* queue logs。

验收标准：

* 后台可查看完整任务链路；
* 抓取内容可查看；
* AI 提取结果可查看；
* 去重和风险结果可查看；
* 日志可查看。

# 八、Sprint 10：入库审核与投稿任务卡

## TASK-1001：实现 ReviewModule 入库审核列表

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 模块 | ReviewModule |
| 接口 | GET /admin/ingestion/reviews |

支持筛选：

* reviewStatus；
* sourceType；
* duplicateStatus；
* riskStatus；
* confidenceMin；
* paidOnly；
* keyword。

验收标准：

* 后台可看到待审核采集结果；
* 可筛选疑似重复；
* 可筛选风险内容；
* 可筛选高置信度内容；
* 付费提交可优先展示。

## TASK-1002：实现入库审核详情接口

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 接口 | GET /admin/ingestion/reviews/:id |

返回：

* 来源信息；
* 原始 URL；
* 抓取结果；
* AI 提取数据；
* 去重检测结果；
* 风险检测结果；
* 投稿信息；
* 付费提交信息；
* 审核状态；
* 已创建工具信息。

验收标准：

* 审核员能看到完整上下文；
* 可看到疑似重复工具；
* 可看到风险原因；
* 可看到 AI 置信度；
* 可进入后续审核操作。

## TASK-1003：实现审核通过并创建工具

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 接口 | POST /admin/ingestion/reviews/:id/approve |
| 关键性 | 极高 |

任务内容：

* 读取 ingestion\_review；
* 校验 review\_status；
* 校验 slug；
* 校验 website；
* 校验分类和标签；
* 使用 Prisma transaction；
* 创建 tools；
* 创建 tool\_contents；
* 创建 tool\_faqs；
* 创建 tool\_categories；
* 创建 tool\_tags；
* 创建 seo\_meta；
* 更新 ingestion\_reviews；
* 写入 admin\_logs；
* 加入 sync\_queue。

publishMode：

draft
published
scheduled

验收标准：

* 审核通过后能创建工具；
* 工具内容完整；
* FAQ 正确创建；
* 分类标签正确绑定；
* SEO 正确创建；
* review\_status 更新为 approved；
* created\_tool\_id 写入；
* sync\_queue 被触发；
* 事务失败时不产生脏数据。

## TASK-1004：实现审核驳回

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 接口 | POST /admin/ingestion/reviews/:id/reject |

任务内容：

* 填写驳回原因；
* 更新 review\_status；
* 更新 rejection\_reason；
* 写入 admin\_logs；
* 如来源是投稿，同步更新投稿状态。

验收标准：

* 审核记录可驳回；
* 驳回原因必填；
* 投稿来源状态同步；
* 日志记录完整。

## TASK-1005：实现合并到已有工具

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 接口 | POST /admin/ingestion/reviews/:id/merge |

任务内容：

* 选择已有 toolId；
* 选择 mergeFields；
* 将 AI 提取结果部分合并到已有工具；
* 可补充 FAQ；
* 可补充 pricingSummary；
* 可补充 features；
* 更新 review\_status 为 merged；
* 写入 merged\_tool\_id；
* 触发 sync\_queue。

验收标准：

* 疑似重复工具可以合并；
* 不创建新工具；
* 可选字段合并；
* 合并后工具重新同步搜索；
* 操作日志完整。

## TASK-1006：实现 SubmissionModule 用户投稿

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 前台接口 | POST /submissions/tools |
| 后台接口 | /admin/submissions/tools |

投稿字段：

* toolName；
* website；
* description；
* submitterName；
* submitterEmail；
* submitterCompany；
* categorySuggestion；
* tagSuggestions；
* promotionIntent；
* note。

任务内容：

* 前台提交工具；
* 校验邮箱；
* 校验 URL；
* IP 限流；
* 写入 tool\_submissions；
* 自动创建 crawl\_task；
* 加入 crawl\_queue；
* 后台可查看投稿；
* 后台可更改投稿状态。

验收标准：

* 游客可提交工具；
* 投稿成功后返回 submissionId；
* 投稿进入后台；
* 投稿可自动进入采集任务；
* 垃圾提交有限流；
* 后台可审核投稿。

## TASK-1007：开发前台投稿页面

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 页面 | /submit |
| 技术 | Next.js + Tailwind |

页面字段：

* 工具名称；
* 官网；
* 工具简介；
* 提交人名称；
* 联系邮箱；
* 公司；
* 分类建议；
* 标签建议；
* 是否希望推广；
* 备注。

页面要求：

* 表单校验；
* URL 校验；
* 邮箱校验；
* 提交成功页；
* 移动端适配；
* 防重复提交；
* 说明“提交不保证收录”。

验收标准：

* 用户可提交工具；
* 成功后显示提交成功；
* 错误时提示明确；
* 后台能看到投稿记录。

## TASK-1008：实现 PaymentSubmissionModule 预留

| 项目 | 内容 |
| --- | --- |
| 优先级 | P1 |
| 模块 | PaymentSubmissionModule |
| 阶段 | MVP 预留 / V1.1 完善 |

任务内容：

* 创建 payment\_submissions 表；
* 后台可创建付费提交；
* 后台可手动标记已支付；
* 已支付提交提高 review\_priority；
* 付费提交可进入优先审核；
* 暂不接微信/支付宝回调。

验收标准：

* 后台可创建付费记录；
* 可标记已支付；
* 已支付内容进入优先审核；
* 明确提示“付费只代表优先审核，不保证收录”。

## TASK-1009：实现 PostPublishService 发布后联动

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 模块 | PostPublishService |
| 触发 | 工具发布 / 审核通过 |

任务内容：

工具创建或发布后触发：

SearchSyncService.syncTool
CacheService.invalidateToolRelated
SitemapService.enqueueRegenerate
LlmsService.enqueueRegenerate
GeoService.checkRelatedPages
RankService.enqueueRecalculate

验收标准：

* 审核创建工具后自动进入搜索同步；
* 工具详情缓存被清理；
* Sitemap 更新任务被触发；
* llms.txt 更新任务被触发；
* 相关 GEO 页面可被提示补充工具。

# 九、Sprint 12：运维与质量任务卡

## TASK-1201：实现 LinkCheckModule 外链检测

| 项目 | 内容 |
| --- | --- |
| 优先级 | P1 |
| 模块 | LinkCheckModule |
| 队列 | link\_check\_queue |

任务内容：

* 检测工具官网可访问性；
* 记录 status\_code；
* 记录 final\_url；
* 记录 response\_time\_ms；
* 保存 link\_check\_logs；
* 支持单个检测；
* 支持批量检测；
* 支持失效工具列表。

接口：

POST /admin/link-check/tools/:toolId
POST /admin/link-check/batch
GET /admin/link-check/logs
GET /admin/link-check/broken-tools

验收标准：

* 可检测单个工具；
* 可批量检测；
* 404 工具可进入失效列表；
* 重定向可记录 final\_url；
* 检测结果写入日志。

## TASK-1202：实现 CrawlSourceModule 采集源管理

| 项目 | 内容 |
| --- | --- |
| 优先级 | P1 |
| 模块 | CrawlSourceModule |
| 页面 | 采集源管理 |

接口：

GET /admin/crawl-sources
POST /admin/crawl-sources
PATCH /admin/crawl-sources/:id
DELETE /admin/crawl-sources/:id
POST /admin/crawl-sources/:id/run
POST /admin/crawl-sources/:id/test

任务内容：

* 管理采集源；
* 支持 html / api / rss / sitemap；
* 支持 daily / weekly / monthly；
* 支持启用禁用；
* 支持立即运行；
* 支持测试采集源；
* 预置用户提供的采集源列表。

验收标准：

* 可新增采集源；
* 可启用/禁用；
* 可手动运行；
* 可测试抓取；
* 采集源失败次数可记录。

## TASK-1203：实现 AI 调用成本监控

| 项目 | 内容 |
| --- | --- |
| 优先级 | P1 |
| 模块 | AiUsageLog |
| 页面 | AI 使用量统计 |

任务内容：

* 统计今日调用次数；
* 统计 input\_tokens；
* 统计 output\_tokens；
* 统计 estimated\_cost；
* 按 provider 统计；
* 按 purpose 统计；
* 显示失败率；
* 支持 daily\_limit。

验收标准：

* 后台可查看 AI 今日调用量；
* 可查看不同模型调用量；
* daily\_limit 生效；
* 超限后任务不再调用该模型；
* 成本异常可提示。

## TASK-1204：实现队列监控后台页面

| 项目 | 内容 |
| --- | --- |
| 优先级 | P1 |
| 页面 | /admin/queues |

展示队列：

* crawl\_queue；
* extract\_queue；
* review\_queue；
* sync\_queue；
* link\_check\_queue。

字段：

* waiting；
* active；
* completed；
* failed；
* delayed；
* paused。

操作：

* 查看失败任务；
* 重试失败任务；
* 清理已完成任务。

验收标准：

* 管理员能查看队列状态；
* 失败任务可重试；
* 队列堆积可发现；
* 页面权限仅 admin / super\_admin。

# 十、后台页面任务卡补充

## TASK-A001：开发采集 Dashboard 页面

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 页面 | /admin/ingestion |

模块：

* 今日采集任务；
* 今日抓取成功；
* 今日 AI 提取；
* 待审核入库；
* 疑似重复；
* 风险内容；
* 付费优先审核；
* 今日 AI 成本；
* 队列状态；
* 最近失败任务；
* 最近待审核。

验收标准：

* 数据能正常展示；
* 点击可跳转到对应列表；
* 队列状态可刷新；
* 异常指标有醒目标记。

## TASK-A002：开发单个 URL 采集页面

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 页面 | /admin/ingestion/crawl-single |

功能：

* 输入 URL；
* 设置来源类型；
* 开关自动 FAQ；
* 开关分类建议；
* 开关标签建议；
* 设置优先级；
* 提交采集；
* 显示任务状态；
* 查看 AI 结果。

验收标准：

* 可创建采集任务；
* 成功后跳转任务详情；
* URL 错误提示清晰；
* 无权限不可访问。

## TASK-A003：开发批量 URL 采集页面

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 页面 | /admin/ingestion/crawl-batch |

功能：

* 文本框批量粘贴 URL；
* 校验 URL；
* 展示有效/无效数量；
* 创建批量任务；
* 显示任务创建结果；
* 支持后续 CSV 上传预留。

验收标准：

* 可批量提交；
* 无效 URL 被标记；
* 每条 URL 有任务状态；
* 创建结果清晰。

## TASK-A004：开发入库审核详情页

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 页面 | /admin/ingestion/reviews/:id |

布局：

左侧：来源与原始信息
中间：AI 提取工具草稿
右侧：去重 / 风险 / 审核操作

功能：

* 查看来源；
* 查看原始抓取；
* 编辑工具草稿；
* 编辑 FAQ；
* 编辑 SEO；
* 选择分类；
* 选择标签；
* 查看重复工具；
* 查看风险提示；
* 通过并创建草稿；
* 通过并发布；
* 驳回；
* 合并。

验收标准：

* 审核员可完整处理一条采集结果；
* 必填项校验；
* 高风险不允许直接发布；
* duplicate 不允许直接创建新工具；
* 审核操作后状态更新正确。

## TASK-A005：开发 AI 模型配置页面

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 页面 | /admin/ingestion/ai-models |
| 权限 | super\_admin |

功能：

* 模型配置列表；
* 新增模型；
* 编辑模型；
* 禁用模型；
* 测试模型；
* 查看今日调用量；
* API Key 脱敏显示。

验收标准：

* super\_admin 可配置；
* 普通 admin 不可访问；
* API Key 不明文显示；
* 模型测试可用；
* 调用日志可记录。

# 十一、测试任务卡补充

## TASK-T001：采集系统接口测试

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 范围 | Ingestion API |

测试内容：

* 单个 URL 采集成功；
* URL 无效；
* 未登录访问；
* 权限不足；
* 批量 URL 部分无效；
* 重复 URL；
* 任务重试；
* 任务取消。

验收标准：

* P0 接口测试通过；
* 错误码正确；
* 权限正确；
* 数据库状态正确。

## TASK-T002：AI 提取测试

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 范围 | AiExtractionModule |

测试内容：

* 正常网页提取；
* AI Key 无效；
* AI 返回非 JSON；
* AI 超时；
* daily\_limit 超限；
* raw\_text 过长截断；
* 不确定字段为 null。

验收标准：

* 所有异常不会导致 worker 崩溃；
* 错误能记录；
* 失败任务可重试；
* 成功任务保存结构化数据。

## TASK-T003：审核创建工具测试

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 范围 | ReviewModule |

测试内容：

* 审核通过创建草稿；
* 审核通过直接发布；
* slug 重复；
* website 重复；
* 分类缺失；
* 标签缺失；
* 高风险禁止发布；
* duplicate 禁止创建；
* 合并已有工具；
* 驳回审核。

验收标准：

* 事务一致；
* 不产生脏数据；
* 状态流转正确；
* sync\_queue 正确触发；
* admin\_logs 正确记录。

## TASK-T004：投稿系统测试

| 项目 | 内容 |
| --- | --- |
| 优先级 | P0 |
| 范围 | SubmissionModule |

测试内容：

* 游客提交；
* 邮箱无效；
* URL 无效；
* IP 限流；
* 重复提交；
* 投稿进入后台；
* 投稿创建采集任务；
* 投稿驳回；
* 投稿通过。

验收标准：

* 投稿流程完整；
* 安全校验有效；
* 后台可管理；
* 状态流转正确。

# 十二、MVP V1.2 必做任务总清单

## 12.1 后端 P0

QueueModule
Worker 启动入口
CrawlerModule 基础版
IngestionModule
AiModelConfigModule
AiExtractionModule
DuplicateCheckModule
RiskCheckModule 基础版
ReviewModule
SubmissionModule
PostPublishService
sync\_queue
采集日志
AI 调用日志
入库审核
审核通过创建工具

## 12.2 前端后台 P0

采集 Dashboard
单个 URL 采集页面
批量 URL 采集页面
采集任务列表
采集任务详情
AI 提取结果页面
入库审核队列
入库审核详情
用户投稿审核
AI 模型配置
采集日志

## 12.3 前台 P0

/submit 投稿页
/submit/success
投稿状态查询基础功能

## 12.4 运维 P0

Docker 增加 worker
BullMQ Redis 配置
Worker 健康检查
AI\_CONFIG\_ENCRYPTION\_KEY
Crawler 环境变量
Worker 并发配置
采集链路测试
队列失败重试

# 十三、V1.1 再做任务

自动定时采集
采集源管理完整版
Hugging Face API
GitHub API
Product Hunt API
批量 CSV 采集
外链检测
队列监控完整版
付费提交优先审核
AI 成本报警
采集源健康监控

# 十四、V2 再做任务

微信支付
支付宝支付
工具方后台
品牌方自助资料修改
付费推荐位
自动续费
推广订单
GEO 曝光监测
自动更新已有工具资料
采集源解析策略可视化配置

# 十五、最终结论

V1.2 的任务拆解核心是把平台从：

人工录入工具

升级为：

采集工具
↓
AI 结构化
↓
人工审核
↓
自动入库
↓
同步搜索 / SEO / GEO

MVP 阶段最重要的不是马上做大规模自动爬取，而是先把这条闭环跑通：

单个 URL 采集
+
批量 URL 采集
+
AI 提取
+
入库审核
+
创建工具
+
同步搜索 / Sitemap / llms.txt

只要这条链路稳定，后面接自动采集、Hugging Face、GitHub、Product Hunt、付费提交都会顺很多。

# 十六、版本记录

| 版本 | 日期 | 说明 |
| --- | --- | --- |
| V1.0 | 2026-06-17 | 完成 MVP 基础开发任务拆解 |
| V1.2 | 2026-06-17 | 增加 Worker、BullMQ、采集中心、AI 提取、投稿、入库审核、付费提交预留、外链检测和队列监控任务 |