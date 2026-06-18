# AI导航平台 API 接口设计文档 V1.2

# 一、文档信息

| 项目 | 内容 |
| --- | --- |
| 文档名称 | API 接口设计文档 |
| 项目名称 | AI导航平台 |
| 当前版本 | V1.2 |
| 更新时间 | 2026-06-17 |
| 后端框架 | NestJS |
| 接口风格 | RESTful API |
| 数据格式 | JSON |
| 认证方式 | JWT / Admin JWT |
| 新增能力 | 采集中心、AI 提取、投稿、付费提交、入库审核 |
| 适用对象 | 前端、后端、测试、运营、审核、爬虫开发、AI 提取模块 |

# 二、本次版本更新说明

V1.2 在 V1.1 基础上新增工具采集与 AI 入库系统接口。

| 模块 | V1.1 | V1.2 |
| --- | --- | --- |
| 工具来源 | 后台新增、CSV 初始化 | 增加自动采集、手动采集、投稿、付费提交 |
| 采集接口 | 无 | 新增 /admin/ingestion/\* |
| 采集源管理 | 无 | 新增 /admin/crawl-sources/\* |
| AI 模型配置 | 无 | 新增 /admin/ai-models/\* |
| AI 提取结果 | 无 | 新增提取结果查看与重试 |
| 入库审核 | 无 | 新增 /admin/ingestion/reviews/\* |
| 用户投稿 | 预留 | 新增 /submissions/tools |
| 付费提交 | 预留 | 新增 /admin/payment-submissions/\* |
| 外链检测 | 无 | 新增 /admin/link-check/\* |
| 队列状态 | 无 | 新增 /admin/queues/\* |
| 工具发布联动 | 工具变更同步搜索 | 采集审核通过后自动创建工具并同步 Typesense / Sitemap / llms.txt |

# 三、V1.2 API 总体原则

1. 采集结果不能直接公开发布；
2. 所有采集结果必须进入审核队列；
3. AI 提取只负责生成结构化草稿，不负责最终判断；
4. 付费提交只提高审核优先级，不等于免审核；
5. 后台采集接口必须需要管理员权限；
6. 用户投稿接口允许游客访问，但必须限流；
7. API Key 不能明文返回；
8. 采集任务必须异步化；
9. 批量采集必须进入队列；
10. 审核通过后才创建工具；
11. 工具创建后必须同步 Typesense；
12. 工具创建后必须触发 Sitemap 和 llms.txt 更新；
13. 所有审核操作必须写入 admin\_logs。

# 四、新增接口总览

| 模块 | 接口前缀 | 说明 |
| --- | --- | --- |
| 采集 Dashboard | /admin/ingestion/dashboard | 采集中心概览 |
| 采集源管理 | /admin/crawl-sources | 管理采集目标源 |
| 手动采集 | /admin/ingestion | 单个/批量 URL 采集 |
| 采集任务 | /admin/ingestion/tasks | 查看采集任务 |
| AI 提取结果 | /admin/ingestion/extractions | 查看 AI 提取结果 |
| 入库审核 | /admin/ingestion/reviews | 审核采集结果 |
| 用户投稿 | /submissions/tools | 前台提交工具 |
| 投稿审核 | /admin/submissions/tools | 后台审核投稿 |
| 付费提交 | /admin/payment-submissions | 付费提交管理 |
| AI 模型配置 | /admin/ai-models | 配置大模型 API |
| 外链检测 | /admin/link-check | 检测工具官网 |
| 队列管理 | /admin/queues | 查看队列状态 |
| 采集日志 | /admin/crawler-logs | 查看采集日志 |

# 五、采集 Dashboard 接口

## 5.1 获取采集中心概览

GET /admin/ingestion/dashboard

权限：

admin / super\_admin / editor

返回：

{
 "summary": {
 "pendingTasks": 28,
 "runningTasks": 4,
 "failedTasks": 6,
 "pendingReviews": 19,
 "todayCrawled": 120,
 "todayExtracted": 96,
 "todayApproved": 18,
 "todayRejected": 5
 },
 "queues": {
 "crawlQueue": {
 "waiting": 20,
 "active": 2,
 "failed": 3
 },
 "extractQueue": {
 "waiting": 8,
 "active": 1,
 "failed": 2
 },
 "syncQueue": {
 "waiting": 2,
 "active": 0,
 "failed": 1
 }
 },
 "aiUsage": {
 "todayCalls": 96,
 "todayInputTokens": 240000,
 "todayOutputTokens": 58000,
 "todayEstimatedCost": 12.5
 },
 "review": {
 "highConfidence": 8,
 "possibleDuplicates": 6,
 "riskFlagged": 3,
 "paidPriority": 2
 }
}

说明：

用于后台采集中心首页。

# 六、采集源管理接口

## 6.1 获取采集源列表

GET /admin/crawl-sources

参数：

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| page | number | 页码 |
| pageSize | number | 每页数量 |
| sourceType | string | 来源类型 |
| crawlMethod | string | 采集方式 |
| enabled | boolean | 是否启用 |
| frequency | string | 采集频率 |
| keyword | string | 关键词 |

返回：

{
 "items": [
 {
 "id": "uuid",
 "name": "Toolify",
 "baseUrl": "https://www.toolify.ai/",
 "sourceType": "directory",
 "crawlMethod": "html",
 "priority": 95,
 "frequency": "daily",
 "enabled": true,
 "respectRobots": true,
 "rateLimitPerMinute": 10,
 "maxPagesPerRun": 100,
 "lastCrawledAt": "2026-06-17T01:00:00Z",
 "lastSuccessAt": "2026-06-17T01:03:00Z",
 "failureCount": 0
 }
 ],
 "pagination": {}
}

## 6.2 新增采集源

POST /admin/crawl-sources

请求：

{
 "name": "FutureTools",
 "baseUrl": "https://futuretools.io/",
 "sourceType": "directory",
 "crawlMethod": "html",
 "priority": 90,
 "frequency": "daily",
 "enabled": true,
 "respectRobots": true,
 "rateLimitPerMinute": 10,
 "maxPagesPerRun": 100,
 "parseStrategy": "futuretools\_default",
 "requiresApiKey": false,
 "apiConfigId": null,
 "note": "用于发现海外新 AI 工具"
}

创建后：

写入 crawl\_sources
↓
记录 admin\_logs

## 6.3 更新采集源

PATCH /admin/crawl-sources/:id

请求：

{
 "frequency": "weekly",
 "enabled": true,
 "maxPagesPerRun": 50
}

## 6.4 删除采集源

DELETE /admin/crawl-sources/:id

说明：

建议软删除或禁用，不建议物理删除历史来源。

## 6.5 手动运行某个采集源

POST /admin/crawl-sources/:id/run

请求：

{
 "mode": "incremental",
 "maxPages": 20
}

mode 可选：

incremental
full
test

返回：

{
 "sourceId": "uuid",
 "createdTasks": 20,
 "queuedTasks": 20,
 "message": "采集任务已加入队列"
}

## 6.6 测试采集源

POST /admin/crawl-sources/:id/test

返回：

{
 "success": true,
 "statusCode": 200,
 "title": "页面标题",
 "detectedLinks": 32,
 "sampleUrls": [
 "https://example.com/tool-a",
 "https://example.com/tool-b"
 ],
 "message": "测试采集成功"
}

# 七、手动采集接口

## 7.1 单个 URL 采集

POST /admin/ingestion/crawl-single

权限：

editor / admin / super\_admin

请求：

{
 "url": "https://example-ai-tool.com",
 "sourceType": "official",
 "autoGenerateFaq": true,
 "autoSuggestCategory": true,
 "autoSuggestTags": true,
 "createReviewAfterExtraction": true,
 "priority": 50
}

返回：

{
 "taskId": "uuid",
 "status": "queued",
 "message": "单个 URL 采集任务已创建"
}

处理流程：

创建 crawl\_task
↓
加入 crawl\_queue
↓
抓取页面
↓
加入 extract\_queue
↓
AI 提取
↓
生成 ingestion\_review

## 7.2 批量 URL 采集

POST /admin/ingestion/crawl-batch

请求：

{
 "urls": [
 "https://tool-a.com",
 "https://tool-b.com",
 "https://tool-c.com"
 ],
 "sourceType": "manual\_batch",
 "autoGenerateFaq": true,
 "autoSuggestCategory": true,
 "autoSuggestTags": true,
 "priority": 40
}

返回：

{
 "total": 3,
 "created": 3,
 "skipped": 0,
 "tasks": [
 {
 "url": "https://tool-a.com",
 "taskId": "uuid",
 "status": "queued"
 }
 ]
}

## 7.3 上传 CSV 批量采集

POST /admin/ingestion/crawl-batch-csv

格式：

multipart/form-data

CSV 字段：

url,source\_type,category\_hint,tag\_hint,priority,note

返回：

{
 "totalRows": 100,
 "validRows": 96,
 "invalidRows": 4,
 "createdTasks": 96,
 "errors": [
 {
 "row": 8,
 "reason": "URL 格式错误"
 }
 ]
}

## 7.4 预览单个 URL 提取结果

POST /admin/ingestion/preview-url

说明：

同步抓取并尝试提取，用于后台运营快速判断，不直接创建任务。

请求：

{
 "url": "https://example-ai-tool.com"
}

返回：

{
 "url": "https://example-ai-tool.com",
 "title": "Example AI Tool",
 "metaDescription": "AI tool for ...",
 "extracted": {
 "name": "Example AI Tool",
 "shortDescription": "一款用于 XXX 的 AI 工具",
 "categorySuggestions": ["ai-writing"],
 "tagSuggestions": ["freemium", "web", "creator"],
 "confidenceScore": 82
 },
 "duplicateCheck": {
 "status": "unique",
 "matchedTool": null
 },
 "riskCheck": {
 "riskLevel": "low",
 "riskFlags": []
 }
}

# 八、采集任务接口

## 8.1 获取采集任务列表

GET /admin/ingestion/tasks

参数：

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| page | number | 页码 |
| pageSize | number | 每页 |
| status | string | 任务状态 |
| taskType | string | single / batch / auto / submission |
| sourceId | string | 采集源 |
| domain | string | 域名 |
| keyword | string | URL 或标题 |
| startDate | string | 开始时间 |
| endDate | string | 结束时间 |

返回：

{
 "items": [
 {
 "id": "uuid",
 "url": "https://example.com",
 "domain": "example.com",
 "taskType": "single",
 "sourceType": "official",
 "status": "extracted",
 "priority": 50,
 "retryCount": 0,
 "createdByAdmin": {
 "id": "uuid",
 "name": "Admin"
 },
 "createdAt": "2026-06-17T01:00:00Z",
 "updatedAt": "2026-06-17T01:02:00Z"
 }
 ],
 "pagination": {}
}

## 8.2 获取采集任务详情

GET /admin/ingestion/tasks/:id

返回：

{
 "id": "uuid",
 "url": "https://example.com",
 "normalizedUrl": "https://example.com",
 "domain": "example.com",
 "taskType": "single",
 "status": "extracted",
 "source": {},
 "crawledPage": {},
 "extractionResult": {},
 "duplicateCheck": {},
 "riskCheck": {},
 "review": {},
 "logs": []
}

## 8.3 重试采集任务

POST /admin/ingestion/tasks/:id/retry

返回：

{
 "taskId": "uuid",
 "status": "queued",
 "message": "任务已重新加入队列"
}

## 8.4 取消采集任务

POST /admin/ingestion/tasks/:id/cancel

说明：

只允许取消 pending / queued 状态任务。

## 8.5 删除采集任务

DELETE /admin/ingestion/tasks/:id

说明：

不建议物理删除，可标记为 archived。

# 九、AI 提取结果接口

## 9.1 获取 AI 提取结果列表

GET /admin/ingestion/extractions

参数：

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| page | number | 页码 |
| pageSize | number | 每页 |
| status | string | 状态 |
| provider | string | 模型供应商 |
| purpose | string | 用途 |
| confidenceMin | number | 最低置信度 |
| isAiTool | boolean | 是否 AI 工具 |

## 9.2 获取某任务的 AI 提取结果

GET /admin/ingestion/tasks/:id/extraction

返回：

{
 "id": "uuid",
 "taskId": "uuid",
 "provider": "openai",
 "model": "gpt-4.1",
 "purpose": "tool\_extraction",
 "inputTokens": 5200,
 "outputTokens": 1300,
 "structuredData": {
 "isAiTool": true,
 "name": "Example AI",
 "slug": "example-ai",
 "website": "https://example.com",
 "shortDescription": "一款用于 XXX 的 AI 工具",
 "features": [],
 "pros": [],
 "cons": [],
 "categorySuggestions": [],
 "tagSuggestions": [],
 "faqs": [],
 "seoTitle": "",
 "seoDescription": "",
 "geoSummary": "",
 "confidenceScore": 86
 },
 "confidenceScore": 86,
 "riskFlags": [],
 "status": "success",
 "createdAt": "2026-06-17T01:03:00Z"
}

## 9.3 重新执行 AI 提取

POST /admin/ingestion/tasks/:id/re-extract

请求：

{
 "modelConfigId": "uuid",
 "purpose": "tool\_extraction",
 "promptVersion": "v1.0"
}

返回：

{
 "taskId": "uuid",
 "status": "extracting",
 "message": "AI 提取任务已重新加入队列"
}

## 9.4 手动修正 AI 提取结果

PATCH /admin/ingestion/extractions/:id/structured-data

请求：

{
 "structuredData": {
 "name": "Corrected Tool Name",
 "shortDescription": "修正后的简介",
 "categorySuggestions": ["ai-writing"],
 "tagSuggestions": ["freemium", "chinese-support"]
 }
}

说明：

用于审核前人工修正 AI 提取结果。

# 十、入库审核接口

## 10.1 获取入库审核列表

GET /admin/ingestion/reviews

参数：

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| page | number | 页码 |
| pageSize | number | 每页 |
| reviewStatus | string | 审核状态 |
| sourceType | string | 来源 |
| duplicateStatus | string | 去重状态 |
| riskStatus | string | 风险状态 |
| confidenceMin | number | 最低置信度 |
| paidOnly | boolean | 只看付费提交 |
| keyword | string | 工具名称 / URL |

返回：

{
 "items": [
 {
 "id": "uuid",
 "sourceType": "manual\_single",
 "extractedData": {
 "name": "Example AI",
 "website": "https://example.com",
 "shortDescription": "一款用于 XXX 的 AI 工具"
 },
 "duplicateStatus": "unique",
 "riskStatus": "low",
 "confidenceScore": 86,
 "reviewStatus": "pending",
 "paymentSubmission": null,
 "createdAt": "2026-06-17T01:05:00Z"
 }
 ],
 "pagination": {}
}

## 10.2 获取入库审核详情

GET /admin/ingestion/reviews/:id

返回：

{
 "id": "uuid",
 "sourceType": "manual\_single",
 "task": {},
 "submission": {},
 "paymentSubmission": {},
 "extractionResult": {},
 "extractedData": {},
 "duplicateCheck": {
 "status": "possible\_duplicate",
 "matchedTool": {
 "id": "uuid",
 "name": "Existing Tool",
 "slug": "existing-tool"
 },
 "similarityScore": 82
 },
 "riskCheck": {
 "riskLevel": "low",
 "riskFlags": []
 },
 "reviewStatus": "pending",
 "reviewNote": "",
 "createdTool": null
}

## 10.3 提交任务进入审核队列

POST /admin/ingestion/tasks/:id/submit-review

请求：

{
 "note": "AI 提取结果看起来完整，提交审核"
}

返回：

{
 "reviewId": "uuid",
 "reviewStatus": "pending"
}

## 10.4 审核通过并创建工具

POST /admin/ingestion/reviews/:id/approve

请求：

{
 "publishMode": "draft",
 "categoryIds": ["uuid"],
 "tagIds": ["uuid"],
 "seo": {
 "title": "Example AI 是什么？功能、价格与替代工具介绍",
 "description": "了解 Example AI 的功能、价格、适合人群和替代工具。"
 },
 "reviewNote": "信息完整，先创建草稿"
}

publishMode 可选：

draft
published
scheduled

返回：

{
 "reviewId": "uuid",
 "reviewStatus": "approved",
 "createdTool": {
 "id": "uuid",
 "name": "Example AI",
 "slug": "example-ai",
 "status": "draft"
 },
 "sync": {
 "typesense": "queued",
 "sitemap": "queued",
 "llms": "queued"
 }
}

审核通过后执行：

创建 tools
↓
创建 tool\_contents
↓
创建 tool\_faqs
↓
绑定分类和标签
↓
创建 seo\_meta
↓
写入 admin\_logs
↓
同步 Typesense
↓
清理 Redis
↓
更新 Sitemap
↓
更新 llms.txt

## 10.5 驳回入库

POST /admin/ingestion/reviews/:id/reject

请求：

{
 "reason": "官网无法访问，暂不收录",
 "riskFlags": ["broken\_site"]
}

返回：

{
 "reviewId": "uuid",
 "reviewStatus": "rejected"
}

## 10.6 合并到已有工具

POST /admin/ingestion/reviews/:id/merge

请求：

{
 "toolId": "existing-tool-id",
 "mergeFields": [
 "pricingSummary",
 "features",
 "faqs"
 ],
 "reviewNote": "该工具已存在，仅补充 FAQ 和价格说明"
}

返回：

{
 "reviewId": "uuid",
 "reviewStatus": "merged",
 "mergedToolId": "existing-tool-id"
}

## 10.7 标记为重复

POST /admin/ingestion/reviews/:id/mark-duplicate

请求：

{
 "matchedToolId": "uuid",
 "note": "官网域名完全一致"
}

## 10.8 标记为风险

POST /admin/ingestion/reviews/:id/mark-risk

请求：

{
 "riskLevel": "high",
 "riskFlags": ["gambling", "low\_quality"],
 "reason": "页面存在疑似博彩跳转"
}

# 十一、用户投稿接口

## 11.1 用户提交工具

POST /submissions/tools

权限：

游客可访问，必须限流

请求：

{
 "toolName": "Example AI",
 "website": "https://example.com",
 "description": "这是一个用于 XXX 的 AI 工具",
 "submitterName": "Damon",
 "submitterEmail": "user@example.com",
 "submitterCompany": "Example Company",
 "categorySuggestion": "ai-writing",
 "tagSuggestions": ["freemium", "web"],
 "promotionIntent": true,
 "note": "希望可以加急审核"
}

返回：

{
 "submissionId": "uuid",
 "status": "submitted",
 "message": "提交成功，我们会进行审核"
}

提交后：

写入 tool\_submissions
↓
创建自动处理任务
↓
加入 crawl\_queue

## 11.2 查询投稿状态

GET /submissions/tools/:id/status

参数：

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| email | string | 提交邮箱，用于简单校验 |

返回：

{
 "submissionId": "uuid",
 "toolName": "Example AI",
 "status": "pending\_review",
 "paymentStatus": "unpaid",
 "createdAt": "2026-06-17T01:00:00Z",
 "reviewedAt": null,
 "message": "正在审核中"
}

# 十二、后台投稿审核接口

## 12.1 获取投稿列表

GET /admin/submissions/tools

参数：

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| status | string | 投稿状态 |
| paymentStatus | string | 支付状态 |
| promotionIntent | boolean | 是否推广意向 |
| keyword | string | 工具名 / 邮箱 / 官网 |

## 12.2 获取投稿详情

GET /admin/submissions/tools/:id

返回：

{
 "id": "uuid",
 "toolName": "Example AI",
 "website": "https://example.com",
 "description": "",
 "submitterName": "Damon",
 "submitterEmail": "user@example.com",
 "promotionIntent": true,
 "status": "pending\_review",
 "paymentStatus": "unpaid",
 "crawlTask": {},
 "review": {}
}

## 12.3 更新投稿状态

PATCH /admin/submissions/tools/:id/status

请求：

{
 "status": "need\_payment",
 "note": "该工具适合付费推荐位，请联系提交人"
}

## 12.4 将投稿转入采集任务

POST /admin/submissions/tools/:id/create-crawl-task

返回：

{
 "submissionId": "uuid",
 "taskId": "uuid",
 "status": "queued"
}

# 十三、付费提交接口

## 13.1 创建付费提交记录

POST /admin/payment-submissions

请求：

{
 "submissionId": "uuid",
 "packageType": "paid\_fast\_review",
 "amount": 99,
 "currency": "CNY",
 "paymentProvider": "wechat\_pay",
 "reviewPriority": 100
}

返回：

{
 "paymentSubmissionId": "uuid",
 "paymentStatus": "pending"
}

## 13.2 获取付费提交列表

GET /admin/payment-submissions

参数：

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| paymentStatus | string | 支付状态 |
| packageType | string | 套餐类型 |
| keyword | string | 工具名 / 订单号 |
| paidOnly | boolean | 只看已支付 |

## 13.3 标记支付成功

POST /admin/payment-submissions/:id/mark-paid

请求：

{
 "paymentOrderNo": "wx\_202606170001",
 "paidAt": "2026-06-17T01:00:00Z"
}

返回：

{
 "paymentSubmissionId": "uuid",
 "paymentStatus": "paid",
 "reviewPriority": 100
}

说明：

MVP 可先人工标记支付成功。正式支付系统接入后由支付回调更新。

## 13.4 付费提交进入优先审核

POST /admin/payment-submissions/:id/create-priority-review

返回：

{
 "reviewId": "uuid",
 "reviewStatus": "pending",
 "priority": 100
}

# 十四、AI 模型配置接口

## 14.1 获取 AI 模型配置列表

GET /admin/ai-models

权限：

super\_admin

返回：

{
 "items": [
 {
 "id": "uuid",
 "provider": "openai",
 "model": "gpt-4.1",
 "baseUrl": "https://api.openai.com/v1",
 "apiKeyMasked": "sk-\*\*\*\*abcd",
 "purpose": "tool\_extraction",
 "priority": 100,
 "enabled": true,
 "dailyLimit": 1000,
 "usedToday": 120,
 "timeoutSeconds": 60,
 "maxTokens": 4000,
 "temperature": 0.2
 }
 ]
}

注意：

绝不返回 encrypted\_api\_key 或明文 api\_key

## 14.2 新增 AI 模型配置

POST /admin/ai-models

请求：

{
 "provider": "openai",
 "model": "gpt-4.1",
 "baseUrl": "https://api.openai.com/v1",
 "apiKey": "sk-xxxx",
 "purpose": "tool\_extraction",
 "priority": 100,
 "enabled": true,
 "dailyLimit": 1000,
 "timeoutSeconds": 60,
 "maxTokens": 4000,
 "temperature": 0.2
}

处理：

apiKey 加密
↓
保存 encrypted\_api\_key
↓
保存 api\_key\_last4
↓
写入 admin\_logs

## 14.3 更新 AI 模型配置

PATCH /admin/ai-models/:id

请求：

{
 "enabled": false,
 "dailyLimit": 500
}

## 14.4 删除 AI 模型配置

DELETE /admin/ai-models/:id

建议：

禁用优先，不建议物理删除。

## 14.5 测试 AI 模型配置

POST /admin/ai-models/:id/test

请求：

{
 "prompt": "请返回 JSON：{\"ok\": true}"
}

返回：

{
 "success": true,
 "latencyMs": 980,
 "output": {
 "ok": true
 }
}

## 14.6 获取 AI 调用日志

GET /admin/ai-usage-logs

参数：

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| provider | string | 供应商 |
| purpose | string | 用途 |
| status | string | success / failed |
| startDate | string | 开始日期 |
| endDate | string | 结束日期 |

# 十五、外链检测接口

## 15.1 手动检测单个工具官网

POST /admin/link-check/tools/:toolId

返回：

{
 "toolId": "uuid",
 "url": "https://example.com",
 "statusCode": 200,
 "isAvailable": true,
 "responseTimeMs": 520,
 "checkedAt": "2026-06-17T01:00:00Z"
}

## 15.2 批量检测工具官网

POST /admin/link-check/batch

请求：

{
 "toolIds": ["uuid1", "uuid2"],
 "mode": "manual"
}

返回：

{
 "queued": 2,
 "queueName": "link\_check\_queue"
}

## 15.3 获取外链检测日志

GET /admin/link-check/logs

参数：

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| toolId | string | 工具 ID |
| isAvailable | boolean | 是否可访问 |
| statusCode | number | HTTP 状态码 |
| startDate | string | 开始日期 |
| endDate | string | 结束日期 |

## 15.4 获取失效工具列表

GET /admin/link-check/broken-tools

返回：

{
 "items": [
 {
 "toolId": "uuid",
 "name": "Example AI",
 "website": "https://example.com",
 "lastStatusCode": 404,
 "lastCheckedAt": "2026-06-17T01:00:00Z"
 }
 ]
}

# 十六、队列管理接口

## 16.1 获取队列状态

GET /admin/queues/status

返回：

{
 "queues": [
 {
 "name": "crawl\_queue",
 "waiting": 20,
 "active": 2,
 "completed": 1200,
 "failed": 8,
 "delayed": 0
 },
 {
 "name": "extract\_queue",
 "waiting": 8,
 "active": 1,
 "completed": 980,
 "failed": 5,
 "delayed": 0
 }
 ]
}

## 16.2 获取队列任务日志

GET /admin/queues/logs

参数：

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| queueName | string | 队列名称 |
| status | string | 状态 |
| jobType | string | 任务类型 |
| relatedEntityType | string | 关联实体类型 |

## 16.3 重试失败队列任务

POST /admin/queues/:queueName/jobs/:jobId/retry

## 16.4 清理完成队列任务

POST /admin/queues/:queueName/clean-completed

请求：

{
 "olderThanHours": 72
}

# 十七、采集日志接口

## 17.1 获取采集日志

GET /admin/crawler-logs

参数：

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| taskId | string | 采集任务 |
| sourceId | string | 采集源 |
| level | string | 日志等级 |
| keyword | string | 日志关键词 |

返回：

{
 "items": [
 {
 "id": "uuid",
 "taskId": "uuid",
 "sourceId": "uuid",
 "level": "info",
 "message": "页面抓取成功",
 "detail": {
 "statusCode": 200,
 "durationMs": 420
 },
 "createdAt": "2026-06-17T01:00:00Z"
 }
 ],
 "pagination": {}
}

# 十八、对原有工具接口的补充

## 18.1 后台工具详情增加来源字段

GET /admin/tools/:id

新增返回：

{
 "sourceType": "manual\_crawl",
 "sourceUrl": "https://toolify.ai/example",
 "submissionId": null,
 "ingestionReviewId": "uuid",
 "lastCrawledAt": "2026-06-17T01:00:00Z",
 "lastLinkCheckedAt": "2026-06-17T01:00:00Z",
 "lastContentCheckedAt": "2026-06-17T01:00:00Z",
 "dataQualityScore": 86
}

## 18.2 工具后台列表支持来源筛选

GET /admin/tools

新增参数：

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| sourceType | string | manual / auto\_crawl / submission |
| dataQualityScoreMin | number | 数据质量分 |
| lastCrawledBefore | string | 最近采集时间早于 |
| brokenLinkOnly | boolean | 只看失效链接 |

# 十九、权限矩阵补充

| 接口模块 | editor | reviewer | admin | super\_admin |
| --- | --- | --- | --- | --- |
| 单个 URL 采集 | ✅ | ❌ | ✅ | ✅ |
| 批量 URL 采集 | ✅ | ❌ | ✅ | ✅ |
| 查看采集任务 | ✅ | ✅ | ✅ | ✅ |
| 入库审核 | ❌ | ✅ | ✅ | ✅ |
| 审核通过发布 | ❌ | ✅ | ✅ | ✅ |
| 采集源管理 | ❌ | ❌ | ✅ | ✅ |
| AI 模型配置 | ❌ | ❌ | ❌ | ✅ |
| 付费提交管理 | ❌ | ❌ | ✅ | ✅ |
| 队列管理 | ❌ | ❌ | ✅ | ✅ |
| 外链检测 | ✅ | ✅ | ✅ | ✅ |

# 二十、V1.2 新增错误码

| code | 说明 |
| --- | --- |
| 46001 | 采集 URL 无效 |
| 46002 | 采集任务不存在 |
| 46003 | 采集任务状态不允许操作 |
| 46004 | 采集源不存在 |
| 46005 | 采集源已禁用 |
| 46006 | 页面抓取失败 |
| 46007 | AI 提取失败 |
| 46008 | 未配置可用 AI 模型 |
| 46009 | AI 模型调用额度已用完 |
| 46010 | 疑似重复工具 |
| 46011 | 工具存在风险 |
| 46012 | 入库审核不存在 |
| 46013 | 审核状态不允许操作 |
| 46014 | 投稿不存在 |
| 46015 | 付费提交不存在 |
| 46016 | 支付状态不允许操作 |
| 46017 | 队列任务不存在 |
| 46018 | API Key 不允许明文返回 |

# 二十一、MVP 必做接口

V1.2 MVP 必须完成：

POST /admin/ingestion/crawl-single
POST /admin/ingestion/crawl-batch
GET /admin/ingestion/tasks
GET /admin/ingestion/tasks/:id
POST /admin/ingestion/tasks/:id/retry
GET /admin/ingestion/tasks/:id/extraction
POST /admin/ingestion/tasks/:id/re-extract

GET /admin/ingestion/reviews
GET /admin/ingestion/reviews/:id
POST /admin/ingestion/reviews/:id/approve
POST /admin/ingestion/reviews/:id/reject
POST /admin/ingestion/reviews/:id/merge

POST /submissions/tools
GET /admin/submissions/tools
GET /admin/submissions/tools/:id
PATCH /admin/submissions/tools/:id/status

GET /admin/ai-models
POST /admin/ai-models
PATCH /admin/ai-models/:id
POST /admin/ai-models/:id/test

GET /admin/crawl-sources
POST /admin/crawl-sources
PATCH /admin/crawl-sources/:id
POST /admin/crawl-sources/:id/run

GET /admin/crawler-logs

# 二十二、V1.1 / V2 扩展接口

V1.1：

POST /admin/ingestion/crawl-batch-csv
GET /admin/payment-submissions
POST /admin/payment-submissions
POST /admin/payment-submissions/:id/mark-paid
POST /admin/link-check/batch
GET /admin/link-check/broken-tools
GET /admin/queues/status
GET /admin/queues/logs

V2：

POST /payments/wechat/callback
POST /payments/alipay/callback
GET /brand/tools
PATCH /brand/tools/:id
GET /brand/submissions
GET /brand/orders
POST /brand/promotion-orders

# 二十三、最终结论

V1.2 API 正式把平台从“后台人工新增工具”升级为：

自动采集 + AI 提取 + 去重检测 + 风险判断 + 人工审核 + 发布入库 + 搜索/SEO/GEO 同步

的一整套数据增长接口体系。

这套接口的价值是：

1. 管理员可以快速采集单个工具；
2. 管理员可以批量导入 URL；
3. 系统可以每天自动发现新工具；
4. 用户可以投稿；
5. 付费提交可以进入优先审核；
6. AI 可以自动生成结构化工具草稿；
7. 审核员可以人工把关；
8. 工具发布后自动进入搜索、Sitemap 和 llms.txt。

最终原则：

采集自动化
提取智能化
审核人工化
发布受控化
增长持续化

# 二十四、版本记录

| 版本 | 日期 | 说明 |
| --- | --- | --- |
| V1.0 | 2026-06-17 | 完成基础 API 设计 |
| V1.1 | 2026-06-17 | 增加 Typesense、GEO/AEO、Programmatic SEO、AI 问题库、GEO 页面、llms.txt、搜索索引管理 |
| V1.2 | 2026-06-17 | 增加采集中心、采集源、AI 提取、用户投稿、付费提交、入库审核、AI 模型配置、队列和外链检测接口 |