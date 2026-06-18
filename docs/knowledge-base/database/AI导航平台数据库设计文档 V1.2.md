# AI导航平台数据库设计文档 V1.2

# 一、文档信息

| 项目 | 内容 |
| --- | --- |
| 文档名称 | 数据库设计文档 |
| 项目名称 | AI导航平台 |
| 当前版本 | V1.2 |
| 更新时间 | 2026-06-17 |
| 数据库 | PostgreSQL |
| ORM | Prisma |
| 搜索引擎 | Typesense |
| 队列 | BullMQ + Redis |
| 适用阶段 | MVP + GEO 增强 + 采集入库系统 |

# 二、本次版本更新说明

V1.2 在 V1.1 基础上新增采集与入库系统相关数据结构。

| 模块 | V1.1 | V1.2 |
| --- | --- | --- |
| 工具来源 | 后台录入、CSV 初始化 | 增加自动采集、手动采集、投稿、付费提交 |
| 采集源 | 无 | 增加 crawl\_sources |
| 采集任务 | 无 | 增加 crawl\_tasks |
| 抓取页面 | 无 | 增加 crawled\_pages |
| AI 提取 | 无 | 增加 ai\_extraction\_results |
| 大模型配置 | 无 | 增加 ai\_model\_configs |
| 用户投稿 | 预留 | 增加 tool\_submissions |
| 付费提交 | 预留 | 增加 payment\_submissions |
| 入库审核 | 无 | 增加 ingestion\_reviews |
| 去重检测 | 逻辑描述 | 增加 duplicate\_check\_results |
| 风险检测 | 逻辑描述 | 增加 risk\_check\_results |
| 外链检测 | 访问日志为主 | 增加 link\_check\_logs |
| 队列日志 | 无 | 增加 queue\_job\_logs |
| 采集日志 | 无 | 增加 crawler\_logs |

# 三、V1.2 数据库设计目标

V1.2 数据库需要支撑：

1. 管理采集源；
2. 自动定时采集；
3. 手动单个 URL 采集；
4. 手动批量 URL 采集；
5. 抓取网页内容；
6. 调用大模型提取结构化工具数据；
7. 保存 AI 提取原始结果和结构化结果；
8. 检测重复工具；
9. 检测风险内容；
10. 用户投稿；
11. 付费提交；
12. 入库审核；
13. 审核通过后创建工具；
14. 采集任务日志；
15. 队列任务日志；
16. 外链失效检测；
17. AI 模型 API Key 安全配置；
18. 采集后同步 Typesense / Sitemap / llms.txt。

最终目标：

数据库不仅存工具，还要存“工具从哪里来、怎么采集、AI 如何判断、谁审核、为什么发布”的完整链路。

# 四、V1.2 核心表清单

在 V1.1 基础上新增以下表：

| 表名 | 说明 | 阶段 |
| --- | --- | --- |
| crawl\_sources | 采集源表 | MVP / V1.1 |
| crawl\_tasks | 采集任务表 | MVP |
| crawled\_pages | 抓取页面内容表 | MVP |
| ai\_extraction\_results | AI 提取结果表 | MVP |
| ai\_model\_configs | AI 模型配置表 | MVP |
| tool\_submissions | 用户投稿表 | MVP |
| payment\_submissions | 付费提交表 | V1.1 |
| ingestion\_reviews | 入库审核表 | MVP |
| duplicate\_check\_results | 去重检测结果表 | MVP |
| risk\_check\_results | 风险检测结果表 | MVP |
| crawler\_logs | 采集日志表 | MVP |
| link\_check\_logs | 外链检测日志表 | V1.1 |
| queue\_job\_logs | 队列任务日志表 | V1.1 |
| ai\_usage\_logs | AI 调用日志表 | MVP |

# 五、V1.2 ER 关系补充

```mermaid id=“v1db-er” erDiagram CrawlSource ||–o{ CrawlTask : creates CrawlTask ||–o{ CrawledPage : produces CrawlTask ||–o{ AiExtractionResult : extracts CrawlTask ||–o{ IngestionReview : generates

ToolSubmission ||--o{ CrawlTask : may\_create
ToolSubmission ||--o{ IngestionReview : enters
ToolSubmission ||--o{ PaymentSubmission : may\_have

PaymentSubmission ||--o{ IngestionReview : prioritizes

AiExtractionResult ||--o{ DuplicateCheckResult : checked\_by
AiExtractionResult ||--o{ RiskCheckResult : checked\_by
AiExtractionResult ||--o{ IngestionReview : used\_by

IngestionReview }o--|| Tool : creates\_or\_merges

AiModelConfig ||--o{ AiUsageLog : logs
CrawlTask ||--o{ CrawlerLog : logs
CrawlTask ||--o{ QueueJobLog : jobs

Tool ||--o{ LinkCheckLog : checked\_by

---

# 六、采集源表 crawl\_sources

用于管理系统自动爬取或 API 同步的数据来源。

## 6.1 字段设计

| 字段 | 类型 | 约束 | 说明 |
|---|---|---|---|
| id | UUID | PK | 采集源 ID |
| name | VARCHAR(150) | NOT NULL | 来源名称 |
| base\_url | TEXT | NOT NULL | 来源主 URL |
| source\_type | VARCHAR(50) | NOT NULL | 来源类型 |
| crawl\_method | VARCHAR(50) | NOT NULL | 采集方式 |
| priority | INT | DEFAULT 0 | 优先级 |
| frequency | VARCHAR(30) | DEFAULT weekly | 采集频率 |
| enabled | BOOLEAN | DEFAULT true | 是否启用 |
| respect\_robots | BOOLEAN | DEFAULT true | 是否遵守 robots |
| rate\_limit\_per\_minute | INT | DEFAULT 10 | 每分钟请求限制 |
| max\_pages\_per\_run | INT | DEFAULT 100 | 每次最大采集页数 |
| parse\_strategy | VARCHAR(80) | NULL | 解析策略 |
| requires\_api\_key | BOOLEAN | DEFAULT false | 是否需要 API Key |
| api\_config\_id | UUID | NULL | 关联 API 配置 |
| last\_crawled\_at | TIMESTAMP | NULL | 最近采集时间 |
| last\_success\_at | TIMESTAMP | NULL | 最近成功时间 |
| failure\_count | INT | DEFAULT 0 | 连续失败次数 |
| note | TEXT | NULL | 备注 |
| created\_at | TIMESTAMP | NOT NULL | 创建时间 |
| updated\_at | TIMESTAMP | NOT NULL | 更新时间 |

---

## 6.2 source\_type 枚举

```text id="source\_type\_enum"
directory
news\_directory
official
github
huggingface
producthunt
research
rss
sitemap
manual
custom

## 6.3 crawl\_method 枚举

text id="crawl\_method\_enum" html api rss sitemap manual

## 6.4 frequency 枚举

text id="frequency\_enum" hourly daily weekly monthly manual

## 6.5 初始采集源数据

| name | base\_url | source\_type | crawl\_method | frequency | priority |
| --- | --- | --- | --- | --- | --- |
| AI-BOT | https://ai-bot.cn/ | directory | html | weekly | 90 |
| Toolify | https://www.toolify.ai/ | directory | html | daily | 95 |
| There Is An AI For That | https://theresanaiforthat.com/ | directory | html | daily | 95 |
| AIHub | https://www.aihub.cn/ | directory | html | weekly | 85 |
| AITop100 | https://www.aitop100.cn/ | directory | html | weekly | 75 |
| AIXZD | https://aixzd.com/ | directory | html | weekly | 85 |
| TopAI.tools | https://topai.tools/ | directory | html | daily | 90 |
| 发现AI | https://www.faxianai.com/ | directory | html | weekly | 75 |
| Futurepedia | https://www.futurepedia.io/ | directory | html | weekly | 90 |
| FutureTools | https://futuretools.io/ | directory | html | daily | 90 |
| AIBase | https://www.aibase.com/zh | news\_directory | html | daily | 90 |
| Hugging Face | https://huggingface.co/ | huggingface | api | daily | 100 |
| GitHub | https://github.com/ | github | api | daily | 95 |
| Product Hunt | https://www.producthunt.com/ | producthunt | api | daily | 90 |
| arXiv | https://arxiv.org/ | research | api | daily | 70 |
| Semantic Scholar | https://www.semanticscholar.org/ | research | api | weekly | 70 |

# 七、采集任务表 crawl\_tasks

记录每一次待处理的采集任务。

## 7.1 字段设计

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | UUID | PK | 任务 ID |
| source\_id | UUID | FK, NULL | 采集源 ID |
| url | TEXT | NOT NULL | 待采集 URL |
| normalized\_url | TEXT | NULL | 标准化 URL |
| domain | VARCHAR(255) | NULL | 域名 |
| task\_type | VARCHAR(50) | NOT NULL | 任务类型 |
| source\_type | VARCHAR(50) | NULL | 来源类型 |
| status | VARCHAR(50) | DEFAULT pending | 任务状态 |
| priority | INT | DEFAULT 0 | 优先级 |
| error\_message | TEXT | NULL | 错误信息 |
| retry\_count | INT | DEFAULT 0 | 重试次数 |
| max\_retries | INT | DEFAULT 3 | 最大重试次数 |
| created\_by\_admin\_id | UUID | NULL | 后台创建人 |
| submission\_id | UUID | NULL | 来源投稿 |
| payment\_submission\_id | UUID | NULL | 来源付费提交 |
| scheduled\_at | TIMESTAMP | NULL | 计划执行时间 |
| started\_at | TIMESTAMP | NULL | 开始时间 |
| completed\_at | TIMESTAMP | NULL | 完成时间 |
| created\_at | TIMESTAMP | NOT NULL | 创建时间 |
| updated\_at | TIMESTAMP | NOT NULL | 更新时间 |

## 7.2 task\_type 枚举

text id="crawl\_task\_type\_enum" single batch auto submission paid\_submission link\_check official\_update

## 7.3 status 枚举

text id="crawl\_task\_status\_enum" pending queued crawling crawled extracting extracted duplicate risk\_flagged review\_pending draft\_created completed failed skipped cancelled

## 7.4 索引

text id="crawl\_task\_indexes" crawl\_tasks.status crawl\_tasks.task\_type crawl\_tasks.source\_id crawl\_tasks.domain crawl\_tasks.created\_at crawl\_tasks.scheduled\_at crawl\_tasks.submission\_id crawl\_tasks.payment\_submission\_id

# 八、抓取页面表 crawled\_pages

保存网页抓取后的原始信息。

## 8.1 字段设计

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | UUID | PK | 页面 ID |
| task\_id | UUID | FK | 采集任务 ID |
| url | TEXT | NOT NULL | 原始 URL |
| final\_url | TEXT | NULL | 最终跳转 URL |
| title | TEXT | NULL | 页面标题 |
| meta\_description | TEXT | NULL | Meta Description |
| meta\_keywords | TEXT | NULL | Meta Keywords |
| raw\_text | TEXT | NULL | 抽取正文 |
| html\_snapshot | TEXT | NULL | HTML 快照，可选 |
| screenshot\_url | TEXT | NULL | 页面截图，可选 |
| logo\_url | TEXT | NULL | 提取到的 Logo |
| favicon\_url | TEXT | NULL | Favicon |
| status\_code | INT | NULL | HTTP 状态码 |
| content\_type | VARCHAR(100) | NULL | 内容类型 |
| language | VARCHAR(30) | NULL | 语言 |
| content\_hash | VARCHAR(128) | NULL | 内容哈希 |
| crawled\_at | TIMESTAMP | NOT NULL | 抓取时间 |
| created\_at | TIMESTAMP | NOT NULL | 创建时间 |

## 8.2 说明

crawled\_pages 不等于工具内容，它只是原始采集结果。

真正进入工具库前，必须经过：

text id="crawl\_to\_tool" crawled\_pages ↓ ai\_extraction\_results ↓ duplicate\_check\_results ↓ risk\_check\_results ↓ ingestion\_reviews ↓ tools

# 九、AI 提取结果表 ai\_extraction\_results

保存大模型对网页内容的结构化提取结果。

## 9.1 字段设计

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | UUID | PK | 提取结果 ID |
| task\_id | UUID | FK | 采集任务 ID |
| crawled\_page\_id | UUID | FK, NULL | 抓取页面 ID |
| provider | VARCHAR(80) | NOT NULL | 模型供应商 |
| model | VARCHAR(120) | NOT NULL | 模型名称 |
| purpose | VARCHAR(80) | DEFAULT tool\_extraction | 用途 |
| prompt\_version | VARCHAR(50) | NULL | Prompt 版本 |
| input\_tokens | INT | DEFAULT 0 | 输入 Token |
| output\_tokens | INT | DEFAULT 0 | 输出 Token |
| raw\_output | TEXT | NULL | 模型原始输出 |
| structured\_data | JSONB | NOT NULL | 结构化结果 |
| confidence\_score | DECIMAL(5,2) | DEFAULT 0 | 置信度 |
| is\_ai\_tool | BOOLEAN | NULL | 是否 AI 工具 |
| risk\_flags | JSONB | NULL | 风险标记 |
| status | VARCHAR(50) | DEFAULT success | 状态 |
| error\_message | TEXT | NULL | 错误信息 |
| created\_at | TIMESTAMP | NOT NULL | 创建时间 |

## 9.2 structured\_data 标准结构

json id="ai\_extraction\_structured\_data" { "isAiTool": true, "name": "", "slug": "", "website": "", "shortDescription": "", "whatIs": "", "features": [], "pros": [], "cons": [], "pricingType": "", "pricingSummary": "", "isFree": null, "supportChinese": null, "needVpn": null, "isOpenSource": null, "platforms": [], "aiModels": [], "targetUsers": [], "useCases": [], "categorySuggestions": [], "tagSuggestions": [], "faqs": [], "seoTitle": "", "seoDescription": "", "geoSummary": "", "answerSnippet": "", "confidenceScore": 0, "riskFlags": [] }

# 十、AI 模型配置表 ai\_model\_configs

用于后台配置一个或多个大模型 API。

## 10.1 字段设计

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | UUID | PK | 配置 ID |
| provider | VARCHAR(80) | NOT NULL | 模型供应商 |
| model | VARCHAR(120) | NOT NULL | 模型名称 |
| base\_url | TEXT | NULL | API Base URL |
| encrypted\_api\_key | TEXT | NOT NULL | 加密 API Key |
| api\_key\_last4 | VARCHAR(10) | NULL | Key 后四位 |
| purpose | VARCHAR(80) | NOT NULL | 用途 |
| priority | INT | DEFAULT 0 | 优先级 |
| enabled | BOOLEAN | DEFAULT true | 是否启用 |
| daily\_limit | INT | NULL | 每日调用上限 |
| used\_today | INT | DEFAULT 0 | 今日已用 |
| reset\_usage\_at | TIMESTAMP | NULL | 用量重置时间 |
| timeout\_seconds | INT | DEFAULT 60 | 超时时间 |
| max\_tokens | INT | NULL | 最大输出 Token |
| temperature | DECIMAL(3,2) | DEFAULT 0.2 | 温度 |
| created\_by\_admin\_id | UUID | NULL | 创建人 |
| created\_at | TIMESTAMP | NOT NULL | 创建时间 |
| updated\_at | TIMESTAMP | NOT NULL | 更新时间 |

## 10.2 provider 枚举

text id="ai\_provider\_enum" openai anthropic gemini deepseek qwen doubao kimi openai\_compatible custom

## 10.3 purpose 枚举

text id="ai\_purpose\_enum" tool\_extraction faq\_generation seo\_generation geo\_generation category\_suggestion tag\_suggestion duplicate\_judgement content\_review risk\_check general

## 10.4 安全要求

API Key 只允许存储加密值：

text id="api\_key\_security" encrypted\_api\_key

后台只显示：

text id="api\_key\_mask" sk-\*\*\*\*abcd

禁止：

* 明文存储；
* 日志打印；
* API 返回完整 Key；
* 普通管理员查看明文。

# 十一、AI 调用日志表 ai\_usage\_logs

记录大模型调用情况，用于成本控制和故障排查。

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | UUID | PK | 日志 ID |
| config\_id | UUID | FK | 模型配置 ID |
| provider | VARCHAR(80) | NOT NULL | 供应商 |
| model | VARCHAR(120) | NOT NULL | 模型 |
| purpose | VARCHAR(80) | NOT NULL | 用途 |
| related\_entity\_type | VARCHAR(80) | NULL | 关联实体类型 |
| related\_entity\_id | UUID | NULL | 关联实体 ID |
| input\_tokens | INT | DEFAULT 0 | 输入 Token |
| output\_tokens | INT | DEFAULT 0 | 输出 Token |
| estimated\_cost | DECIMAL(10,4) | NULL | 估算成本 |
| status | VARCHAR(50) | DEFAULT success | 状态 |
| error\_message | TEXT | NULL | 错误信息 |
| duration\_ms | INT | NULL | 耗时 |
| created\_at | TIMESTAMP | NOT NULL | 创建时间 |

# 十二、用户投稿表 tool\_submissions

用于前台用户或工具方提交工具。

## 12.1 字段设计

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | UUID | PK | 投稿 ID |
| tool\_name | VARCHAR(150) | NOT NULL | 工具名称 |
| website | TEXT | NOT NULL | 官网 |
| normalized\_url | TEXT | NULL | 标准化 URL |
| description | TEXT | NOT NULL | 用户提交描述 |
| submitter\_name | VARCHAR(100) | NULL | 提交人 |
| submitter\_email | VARCHAR(255) | NOT NULL | 联系邮箱 |
| submitter\_company | VARCHAR(150) | NULL | 公司 |
| logo\_url | TEXT | NULL | Logo |
| category\_suggestion | VARCHAR(120) | NULL | 分类建议 |
| tag\_suggestions | JSONB | NULL | 标签建议 |
| promotion\_intent | BOOLEAN | DEFAULT false | 是否希望推广 |
| note | TEXT | NULL | 备注 |
| payment\_status | VARCHAR(50) | DEFAULT unpaid | 支付状态 |
| status | VARCHAR(50) | DEFAULT submitted | 投稿状态 |
| reviewed\_by\_admin\_id | UUID | NULL | 审核人 |
| reviewed\_at | TIMESTAMP | NULL | 审核时间 |
| rejection\_reason | TEXT | NULL | 驳回原因 |
| created\_tool\_id | UUID | NULL | 创建后的工具 ID |
| created\_at | TIMESTAMP | NOT NULL | 创建时间 |
| updated\_at | TIMESTAMP | NOT NULL | 更新时间 |

## 12.2 投稿状态枚举

text id="tool\_submission\_status\_enum" submitted auto\_processing pending\_review need\_payment paid approved rejected published archived

## 12.3 payment\_status 枚举

text id="submission\_payment\_status\_enum" unpaid pending paid failed refunded not\_required

# 十三、付费提交表 payment\_submissions

用于记录付费收录、加急审核、赞助工具等商业化提交。

## 13.1 字段设计

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | UUID | PK | 付费提交 ID |
| submission\_id | UUID | FK, NULL | 关联投稿 |
| tool\_id | UUID | FK, NULL | 关联工具 |
| package\_type | VARCHAR(80) | NOT NULL | 付费类型 |
| amount | DECIMAL(10,2) | NOT NULL | 金额 |
| currency | VARCHAR(10) | DEFAULT CNY | 币种 |
| payment\_provider | VARCHAR(50) | NULL | 支付渠道 |
| payment\_order\_no | VARCHAR(100) | NULL | 支付订单号 |
| payment\_status | VARCHAR(50) | DEFAULT pending | 支付状态 |
| review\_priority | INT | DEFAULT 0 | 审核优先级 |
| starts\_at | TIMESTAMP | NULL | 服务开始时间 |
| ends\_at | TIMESTAMP | NULL | 服务结束时间 |
| paid\_at | TIMESTAMP | NULL | 支付时间 |
| created\_at | TIMESTAMP | NOT NULL | 创建时间 |
| updated\_at | TIMESTAMP | NOT NULL | 更新时间 |

## 13.2 package\_type 枚举

text id="payment\_package\_type\_enum" free\_submission paid\_fast\_review paid\_listing paid\_featured paid\_sponsored

## 13.3 payment\_status 枚举

text id="payment\_status\_enum" pending paid failed refunded cancelled expired

# 十四、入库审核表 ingestion\_reviews

采集、投稿、付费提交最终都进入这个表进行审核。

## 14.1 字段设计

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | UUID | PK | 审核 ID |
| source\_type | VARCHAR(50) | NOT NULL | 来源类型 |
| task\_id | UUID | NULL | 采集任务 ID |
| submission\_id | UUID | NULL | 投稿 ID |
| payment\_submission\_id | UUID | NULL | 付费提交 ID |
| extraction\_result\_id | UUID | NULL | AI 提取结果 ID |
| extracted\_data | JSONB | NOT NULL | 待审核结构化数据 |
| duplicate\_status | VARCHAR(50) | DEFAULT unchecked | 去重状态 |
| duplicate\_tool\_id | UUID | NULL | 疑似重复工具 |
| risk\_status | VARCHAR(50) | DEFAULT unchecked | 风险状态 |
| risk\_flags | JSONB | NULL | 风险标签 |
| confidence\_score | DECIMAL(5,2) | DEFAULT 0 | AI 置信度 |
| review\_status | VARCHAR(50) | DEFAULT pending | 审核状态 |
| reviewed\_by\_admin\_id | UUID | NULL | 审核人 |
| reviewed\_at | TIMESTAMP | NULL | 审核时间 |
| review\_note | TEXT | NULL | 审核备注 |
| rejection\_reason | TEXT | NULL | 驳回原因 |
| created\_tool\_id | UUID | NULL | 创建后的工具 ID |
| merged\_tool\_id | UUID | NULL | 合并到已有工具 |
| created\_at | TIMESTAMP | NOT NULL | 创建时间 |
| updated\_at | TIMESTAMP | NOT NULL | 更新时间 |

## 14.2 source\_type 枚举

text id="ingestion\_source\_type\_enum" auto manual\_single manual\_batch submission paid\_submission api official\_update

## 14.3 review\_status 枚举

text id="ingestion\_review\_status\_enum" pending in\_review approved rejected merged duplicate risk\_flagged needs\_edit published archived

## 14.4 审核通过后的动作

审核通过后可以：

text id="review\_actions" create\_tool\_draft publish\_tool merge\_to\_existing\_tool update\_existing\_tool reject archive

# 十五、去重检测结果表 duplicate\_check\_results

保存每次去重检测结果，方便审核员判断。

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | UUID | PK | 检测 ID |
| extraction\_result\_id | UUID | FK, NULL | AI 提取结果 |
| review\_id | UUID | FK, NULL | 入库审核 |
| candidate\_name | VARCHAR(150) | NULL | 候选工具名 |
| candidate\_url | TEXT | NULL | 候选 URL |
| normalized\_url | TEXT | NULL | 标准化 URL |
| matched\_tool\_id | UUID | NULL | 匹配到的工具 |
| match\_type | VARCHAR(50) | NULL | 匹配类型 |
| similarity\_score | DECIMAL(5,2) | DEFAULT 0 | 相似度 |
| status | VARCHAR(50) | DEFAULT unique | 检测状态 |
| detail | JSONB | NULL | 详细结果 |
| created\_at | TIMESTAMP | NOT NULL | 创建时间 |

## 15.1 match\_type 枚举

text id="duplicate\_match\_type\_enum" domain url slug name description logo\_hash manual

## 15.2 status 枚举

text id="duplicate\_status\_enum" unique possible\_duplicate duplicate update\_existing unchecked

# 十六、风险检测结果表 risk\_check\_results

保存风险检测结果。

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | UUID | PK | 风险检测 ID |
| extraction\_result\_id | UUID | FK, NULL | AI 提取结果 |
| review\_id | UUID | FK, NULL | 入库审核 |
| url | TEXT | NULL | 检测 URL |
| risk\_level | VARCHAR(30) | DEFAULT low | 风险等级 |
| risk\_flags | JSONB | NULL | 风险标签 |
| risk\_reason | TEXT | NULL | 风险原因 |
| auto\_reject\_suggested | BOOLEAN | DEFAULT false | 是否建议自动驳回 |
| checked\_by | VARCHAR(50) | DEFAULT system | 检测方式 |
| created\_at | TIMESTAMP | NOT NULL | 创建时间 |

## 16.1 risk\_level 枚举

text id="risk\_level\_enum" low medium high critical

## 16.2 risk\_flags 示例

json id="risk\_flags\_example" [ "adult", "gambling", "malware", "phishing", "fake\_finance", "not\_ai\_tool", "broken\_site", "low\_quality", "copyright\_risk" ]

# 十七、采集日志表 crawler\_logs

记录采集过程中的关键日志。

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | UUID | PK | 日志 ID |
| task\_id | UUID | FK, NULL | 采集任务 |
| source\_id | UUID | FK, NULL | 采集源 |
| level | VARCHAR(30) | DEFAULT info | 日志等级 |
| message | TEXT | NOT NULL | 日志内容 |
| detail | JSONB | NULL | 详细信息 |
| created\_at | TIMESTAMP | NOT NULL | 创建时间 |

## 17.1 level 枚举

text id="crawler\_log\_level\_enum" debug info warning error critical

# 十八、外链检测日志表 link\_check\_logs

用于检测工具官网是否可访问。

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | UUID | PK | 日志 ID |
| tool\_id | UUID | FK | 工具 ID |
| url | TEXT | NOT NULL | 检测 URL |
| final\_url | TEXT | NULL | 最终 URL |
| status\_code | INT | NULL | HTTP 状态码 |
| response\_time\_ms | INT | NULL | 响应时间 |
| is\_available | BOOLEAN | DEFAULT false | 是否可访问 |
| error\_message | TEXT | NULL | 错误信息 |
| checked\_at | TIMESTAMP | NOT NULL | 检测时间 |
| created\_at | TIMESTAMP | NOT NULL | 创建时间 |

# 十九、队列任务日志表 queue\_job\_logs

记录 BullMQ 任务状态。

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | UUID | PK | 日志 ID |
| queue\_name | VARCHAR(80) | NOT NULL | 队列名称 |
| job\_id | VARCHAR(120) | NOT NULL | 队列任务 ID |
| job\_type | VARCHAR(80) | NULL | 任务类型 |
| related\_entity\_type | VARCHAR(80) | NULL | 关联实体类型 |
| related\_entity\_id | UUID | NULL | 关联实体 ID |
| status | VARCHAR(50) | DEFAULT waiting | 状态 |
| attempts\_made | INT | DEFAULT 0 | 已尝试次数 |
| error\_message | TEXT | NULL | 错误信息 |
| started\_at | TIMESTAMP | NULL | 开始时间 |
| completed\_at | TIMESTAMP | NULL | 完成时间 |
| created\_at | TIMESTAMP | NOT NULL | 创建时间 |

## 19.1 queue\_name 枚举

text id="queue\_name\_enum" crawl\_queue extract\_queue review\_queue sync\_queue link\_check\_queue

# 二十、对原有 tools 表的补充字段

为了支持采集来源追踪，建议给 tools 表增加字段：

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| source\_type | VARCHAR(50) | 工具来源 |
| source\_url | TEXT | 原始发现来源 |
| submission\_id | UUID | 来源投稿 |
| ingestion\_review\_id | UUID | 来源审核记录 |
| last\_crawled\_at | TIMESTAMP | 最近采集时间 |
| last\_link\_checked\_at | TIMESTAMP | 最近外链检测 |
| last\_content\_checked\_at | TIMESTAMP | 最近内容核验 |
| data\_quality\_score | DECIMAL(5,2) | 数据质量分 |

## 20.1 source\_type 枚举

text id="tool\_source\_type\_enum" manual csv\_import auto\_crawl manual\_crawl batch\_crawl submission paid\_submission api official

# 二十一、对 admin\_logs 的补充

后台日志需要新增采集相关 action。

text id="admin\_log\_ingestion\_actions" crawl\_source\_create crawl\_source\_update crawl\_task\_create crawl\_task\_retry crawl\_task\_cancel ai\_model\_config\_create ai\_model\_config\_update ingestion\_review\_approve ingestion\_review\_reject ingestion\_review\_merge tool\_submission\_review payment\_submission\_review link\_check\_run

# 二十二、数据导入与采集的统一关系

系统中工具来源可以有多种：

| 来源 | 是否进入 ingestion\_reviews | 是否需要审核 |
| --- | --- | --- |
| 后台手动新增 | 可选 | 建议审核 |
| CSV 批量导入 | 可选 | 建议抽查 |
| 手动单个采集 | 是 | 必须 |
| 手动批量采集 | 是 | 必须 |
| 自动采集 | 是 | 必须 |
| 用户投稿 | 是 | 必须 |
| 付费提交 | 是 | 必须 |
| API 同步 | 是 | 必须 |
| 官方更新检测 | 是 | 视情况 |

# 二十三、采集入库后的联动

当 ingestion\_reviews 审核通过并创建工具后，需要自动触发：

text id="ingestion\_publish\_chain" create tools create tool\_contents create tool\_faqs create tool\_categories create tool\_tags create seo\_meta update tool source fields write admin\_logs sync Typesense clear Redis cache update Sitemap update llms\_entries check related geo\_pages

# 二十四、MVP 必建新增表

MVP 阶段建议必须创建：

text id="mvp\_v12\_tables" crawl\_sources crawl\_tasks crawled\_pages ai\_extraction\_results ai\_model\_configs ai\_usage\_logs tool\_submissions ingestion\_reviews duplicate\_check\_results risk\_check\_results crawler\_logs

# 二十五、V1.1 必建新增表

text id="v11\_v12\_tables" payment\_submissions link\_check\_logs queue\_job\_logs

# 二十六、V2 扩展表

text id="v2\_v12\_tables" submission\_accounts brand\_profiles promotion\_orders promotion\_slots payment\_invoices auto\_update\_rules crawler\_source\_parsers geo\_monitoring\_tasks

# 二十七、Prisma 模型分组更新

Prisma Schema 建议分组：

text id="prisma\_groups\_v12" User Models Admin Models Tool Models Taxonomy Models SEO Models GEO Models Search Models Ingestion Models Crawler Models Submission Models Payment Submission Models AI Model Models Queue / Log Models System Models

# 二十八、索引设计补充

新增索引：

```text id=“v12\_indexes” crawl\_sources.enabled crawl\_sources.source\_type crawl\_sources.frequency crawl\_sources.priority

crawl\_tasks.status crawl\_tasks.task\_type crawl\_tasks.source\_id crawl\_tasks.domain crawl\_tasks.scheduled\_at crawl\_tasks.created\_at

crawled\_pages.task\_id crawled\_pages.content\_hash crawled\_pages.status\_code

ai\_extraction\_results.task\_id ai\_extraction\_results.confidence\_score ai\_extraction\_results.status ai\_extraction\_results.purpose

ai\_model\_configs.provider ai\_model\_configs.purpose ai\_model\_configs.enabled ai\_model\_configs.priority

tool\_submissions.website tool\_submissions.normalized\_url tool\_submissions.submitter\_email tool\_submissions.status tool\_submissions.payment\_status

payment\_submissions.payment\_status payment\_submissions.package\_type payment\_submissions.submission\_id payment\_submissions.tool\_id

ingestion\_reviews.review\_status ingestion\_reviews.source\_type ingestion\_reviews.confidence\_score ingestion\_reviews.duplicate\_status ingestion\_reviews.risk\_status ingestion\_reviews.created\_tool\_id

duplicate\_check\_results.status duplicate\_check\_results.matched\_tool\_id duplicate\_check\_results.similarity\_score

risk\_check\_results.risk\_level risk\_check\_results.auto\_reject\_suggested

link\_check\_logs.tool\_id link\_check\_logs.is\_available link\_check\_logs.checked\_at

queue\_job\_logs.queue\_name queue\_job\_logs.status queue\_job\_logs.job\_id

ai\_usage\_logs.config\_id ai\_usage\_logs.purpose ai\_usage\_logs.created\_at ```

# 二十九、数据保留策略

## 29.1 采集原始数据

crawled\_pages.html\_snapshot 可能较大。

建议：

| 数据 | 保留周期 |
| --- | --- |
| raw\_text | 长期保留 |
| html\_snapshot | 30-90 天 |
| screenshot\_url | 30-90 天 |
| ai\_extraction\_results | 长期保留 |
| crawler\_logs | 90 天 |
| queue\_job\_logs | 30 天 |

## 29.2 为什么不永久保留 HTML

原因：

* 占用空间大；
* 版权风险；
* 后期价值有限；
* 只需要保留结构化结果和来源链接。

# 三十、数据安全要求

## 30.1 API Key

ai\_model\_configs.encrypted\_api\_key 必须加密。

禁止：

* 明文存储；
* 明文返回；
* 日志打印；
* 导出到 CSV。

## 30.2 投稿信息

tool\_submissions.submitter\_email 属于用户提交信息。

要求：

* 仅后台可见；
* 不在前台展示；
* 导出时需要权限；
* 删除请求应支持处理。

## 30.3 支付信息

payment\_submissions 不保存完整支付敏感信息。

只保存：

* 订单号；
* 支付状态；
* 金额；
* 支付时间；
* 支付渠道。

# 三十一、采集系统验收标准

数据库 V1.2 通过标准：

* 能配置采集源；
* 能创建采集任务；
* 能保存抓取页面；
* 能保存 AI 提取结果；
* 能配置 AI 模型；
* API Key 安全存储；
* 能记录 AI 调用日志；
* 能接收用户投稿；
* 能记录付费提交；
* 能进入入库审核；
* 能保存去重检测结果；
* 能保存风险检测结果；
* 审核通过后能创建工具；
* 工具能追踪来源；
* 能记录采集日志；
* 能记录队列任务；
* 能记录外链检测结果；
* 能与原有工具、SEO、GEO、搜索系统联动。

# 三十二、最终结论

V1.2 数据库正式把平台从“人工维护型导航站”升级为：

自动发现 + AI 结构化 + 人工审核 + 持续增长的 AI 工具数据平台。

新增采集数据库结构后，系统可以支持：

1. 自动发现新工具；
2. 手动快速采集；
3. 批量导入 URL；
4. 用户投稿；
5. 付费提交；
6. AI 生成工具草稿；
7. 去重和风险检测；
8. 审核后入库；
9. 发布后自动同步搜索、SEO 和 GEO。

这会成为平台长期竞争力的底层数据能力。

# 三十三、版本记录

| 版本 | 日期 | 说明 |
| --- | --- | --- |
| V1.0 | 2026-06-17 | 完成基础数据库设计 |
| V1.1 | 2026-06-17 | 增加 Typesense、GEO/AEO、Programmatic SEO、AI 问题库、GEO 页面、llms.txt、工具内容化字段 |
| V1.2 | 2026-06-17 | 增加采集源、采集任务、AI 提取、投稿、付费提交、入库审核、去重检测、风险检测、队列日志与外链检测 |