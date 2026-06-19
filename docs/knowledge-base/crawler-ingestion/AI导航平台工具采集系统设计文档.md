# AI导航平台工具采集、自动爬取与入库系统设计文档 V1.0

# 一、文档信息

| 项目 | 内容 |
| --- | --- |
| 文档名称 | 工具采集、自动爬取与入库系统设计文档 |
| 项目名称 | AI导航平台 |
| 当前版本 | V1.0 |
| 更新时间 | 2026-06-17 |
| 适用阶段 | MVP + V1.1 |
| 适用对象 | 产品、后端、前端、运营、审核、AI 内容处理、爬虫开发 |
| 核心目标 | 建立自动+手动+投稿+付费提交的工具数据采集与入库流程 |

# 二、为什么必须增加这个模块

AI 工具导航平台最大的问题不是页面开发，而是：

工具数据如何持续增长、持续更新、持续保持准确。

如果完全靠人工录入，会出现几个问题：

1. 工具更新太快；
2. 新工具发现不及时；
3. 工具信息维护成本高；
4. 分类和标签容易混乱；
5. 详情页内容质量不稳定；
6. GEO 页面需要大量工具数据支撑；
7. 投稿和付费提交如果没有流程，后台会乱。

所以本项目必须从 MVP 阶段就预留：

* 自动爬取；
* 手动单个采集；
* 手动批量采集；
* 用户投稿；
* 付费提交；
* AI 自动结构化；
* 人工审核；
* 自动入库；
* 定时更新；
* 异常检测。

# 三、采集系统总体目标

本系统目标是建立一个完整的工具数据入口。

数据来源包括：

1. 自动定时爬取；
2. 后台手动单个采集；
3. 后台手动批量采集；
4. 用户投稿；
5. 付费推广提交；
6. 竞品网站参考；
7. AI 新闻资讯；
8. 搜索日志反推缺失工具；
9. GEO 页面需要补充的工具；
10. 管理员手动录入。

最终形成：

发现工具
↓
采集网页
↓
AI 提取结构化信息
↓
去重检测
↓
分类标签建议
↓
生成工具草稿
↓
审核
↓
发布
↓
同步搜索索引
↓
更新 Sitemap
↓
更新 llms.txt

# 四、采集方式总览

## 4.1 自动采集

服务器每天固定时间运行。

用途：

* 从指定来源发现新工具；
* 检查已有工具是否更新；
* 检查官网是否可访问；
* 抓取工具官网最新信息；
* 补充工具 Logo、简介、价格、FAQ；
* 发现新工具后生成草稿。

## 4.2 手动单个采集

后台输入一个 URL。

例如：

https://example-ai-tool.com

系统自动：

1. 抓取网页；
2. 读取标题、描述、正文；
3. 调用大模型分析；
4. 提取工具名称、简介、功能、价格等；
5. 给出分类和标签建议；
6. 生成工具草稿；
7. 等待管理员审核。

## 4.3 手动批量采集

后台一次性粘贴多个 URL，或上传 CSV。

例如：

https://tool-a.com
https://tool-b.com
https://tool-c.com

系统逐个处理：

* 抓取；
* AI 分析；
* 去重；
* 生成草稿；
* 输出成功/失败日志。

## 4.4 用户投稿

普通用户或工具方提交工具。

投稿内容包括：

* 工具名称；
* 官网；
* 简介；
* 联系邮箱；
* 是否付费推广；
* Logo；
* 分类建议；
* 说明文案。

投稿后进入：

待审核状态

## 4.5 付费提交

如果对方已经付费，系统可以走更快流程。

但仍然建议至少保留一层审核。

流程：

用户提交工具
↓
支付成功
↓
系统自动采集官网
↓
AI 生成工具信息
↓
进入优先审核队列
↓
审核通过
↓
自动发布或定时发布

不建议支付成功后完全无审核直接发布。

原因：

* 防止违法违规网站；
* 防止垃圾站；
* 防止成人、博彩、灰产；
* 防止虚假宣传；
* 防止恶意外链；
* 防止 SEO 降权。

# 五、核心模块设计

系统新增模块：

CrawlerModule
IngestionModule
SubmissionModule
PaymentSubmissionModule
AiExtractionModule
ReviewModule
SourceModule
DuplicateCheckModule
LinkCheckModule

# 六、自动爬取模块 CrawlerModule

## 6.1 功能目标

定期从指定来源抓取工具信息。

## 6.2 自动爬取来源

来源包括：

| 来源类型 | 示例 |
| --- | --- |
| 竞品工具站 | AI 工具导航站、榜单站 |
| 新闻资讯站 | AIBase、产品发布新闻 |
| Product Hunt 类网站 | 新工具发现 |
| GitHub Trending | 开源 AI 工具 |
| 官方博客 | OpenAI、Google、Anthropic 等 |
| 用户搜索日志 | 搜索不到的工具 |
| 管理员配置 URL | 自定义来源 |

## 6.3 爬取频率

| 任务 | 频率 |
| --- | --- |
| 新工具发现 | 每天 1 次 |
| 已收录工具官网检测 | 每周 1 次 |
| Top100 工具信息更新 | 每周 1 次 |
| 付费提交处理 | 实时或每 10 分钟 |
| 用户投稿自动预处理 | 每 30 分钟 |
| 搜索无结果关键词分析 | 每天 1 次 |

## 6.4 自动爬取流程

读取采集源
↓
抓取页面列表
↓
提取候选 URL
↓
过滤无效 URL
↓
检查是否已存在
↓
抓取详情页
↓
调用 AI 提取结构化信息
↓
生成采集记录
↓
生成工具草稿
↓
进入审核队列

# 七、手动单个采集流程

## 7.1 后台入口

后台增加：

工具采集 → 单个 URL 采集

输入字段：

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| url | input | 工具官网或介绍页 |
| sourceType | select | 官网 / 竞品页 / 新闻页 / Product Hunt |
| autoGenerateFaq | switch | 是否自动生成 FAQ |
| autoSuggestCategory | switch | 是否自动推荐分类 |
| autoSuggestTags | switch | 是否自动推荐标签 |
| createAsDraft | switch | 是否直接生成草稿 |

## 7.2 单个采集流程

输入 URL
↓
抓取网页内容
↓
提取 title / description / body / logo
↓
调用大模型分析
↓
生成结构化数据
↓
执行去重检测
↓
展示预览
↓
管理员确认
↓
创建工具草稿

# 八、手动批量采集流程

## 8.1 后台入口

后台增加：

工具采集 → 批量 URL 采集

支持两种方式：

1. 文本框粘贴多个 URL；
2. 上传 CSV。

## 8.2 批量 CSV 字段

url
source\_type
category\_hint
tag\_hint
priority
note

## 8.3 批量采集流程

上传 URL 列表
↓
系统逐条校验
↓
加入采集任务队列
↓
后台异步处理
↓
显示处理进度
↓
生成采集结果
↓
成功项进入草稿
↓
失败项显示原因

## 8.4 批量处理状态

| 状态 | 说明 |
| --- | --- |
| pending | 等待处理 |
| crawling | 正在抓取 |
| extracting | AI 正在分析 |
| duplicate | 疑似重复 |
| draft\_created | 已生成草稿 |
| failed | 失败 |
| skipped | 已跳过 |

# 九、AI 信息提取模块 AiExtractionModule

## 9.1 功能目标

调用后台配置的大模型 API，把网页内容转成结构化工具数据。

## 9.2 大模型 API KEY 管理

后台需要增加：

系统设置 → AI 模型配置

可配置多个模型：

| 字段 | 说明 |
| --- | --- |
| provider | OpenAI / Claude / Gemini / DeepSeek / Qwen |
| model | 模型名称 |
| api\_key | API Key |
| base\_url | API 地址 |
| priority | 优先级 |
| enabled | 是否启用 |
| usage\_limit | 每日调用限制 |
| purpose | 用途 |

## 9.3 API Key 安全要求

API Key 绝不能明文存储。

必须：

* 数据库存储前加密；
* 后台展示时脱敏；
* 不写入日志；
* 不返回前端明文；
* 只有超级管理员可配置；
* 支持禁用；
* 支持调用额度限制。

后台显示示例：

sk-\*\*\*\*abcd

## 9.4 模型用途分类

不同任务可以用不同模型。

| 用途 | 说明 |
| --- | --- |
| tool\_extraction | 工具信息提取 |
| faq\_generation | FAQ 生成 |
| seo\_generation | SEO 生成 |
| geo\_generation | GEO 页面生成 |
| category\_suggestion | 分类建议 |
| tag\_suggestion | 标签建议 |
| duplicate\_judgement | 重复判断 |
| content\_review | 内容审核 |

## 9.5 AI 提取字段

大模型需要输出：

{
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
 "isFree": false,
 "supportChinese": false,
 "needVpn": false,
 "isOpenSource": false,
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
 "confidenceScore": 0
}

# 十、AI 提取结果置信度

AI 提取结果必须有置信度。

| 分数 | 处理方式 |
| --- | --- |
| 90-100 | 可自动生成草稿，低风险 |
| 70-89 | 生成草稿，需要人工审核 |
| 50-69 | 标记为信息不完整 |
| 50 以下 | 不建议入库 |

# 十一、去重检测 DuplicateCheckModule

## 11.1 为什么需要去重

工具来源很多，必须防止重复入库。

## 11.2 去重规则

检查维度：

| 维度 | 说明 |
| --- | --- |
| website domain | 官网域名 |
| normalized URL | 标准化 URL |
| tool name | 工具名称 |
| slug | URL slug |
| logo hash | Logo 相似 |
| description similarity | 简介相似 |
| existing alternative | 是否已作为替代工具存在 |

## 11.3 去重结果

| 状态 | 说明 |
| --- | --- |
| unique | 没有发现重复 |
| possible\_duplicate | 疑似重复 |
| duplicate | 明确重复 |
| update\_existing | 建议更新已有工具 |

## 11.4 疑似重复处理

如果疑似重复，不直接创建工具。

进入：

重复检查队列

运营可以选择：

* 合并到已有工具；
* 创建新工具；
* 跳过；
* 更新已有工具。

# 十二、用户投稿 SubmissionModule

## 12.1 投稿入口

前台增加：

提交 AI 工具

URL：

/submit

## 12.2 投稿字段

| 字段 | 是否必填 | 说明 |
| --- | --- | --- |
| toolName | 必填 | 工具名称 |
| website | 必填 | 官网 |
| description | 必填 | 工具介绍 |
| submitterName | 可选 | 提交人 |
| submitterEmail | 必填 | 联系邮箱 |
| categorySuggestion | 可选 | 分类建议 |
| tags | 可选 | 标签建议 |
| logo | 可选 | Logo |
| promotionIntent | 可选 | 是否希望推广 |
| note | 可选 | 备注 |

## 12.3 投稿状态

| 状态 | 说明 |
| --- | --- |
| submitted | 已提交 |
| auto\_processing | 系统处理中 |
| pending\_review | 待审核 |
| need\_payment | 需要支付 |
| paid | 已支付 |
| approved | 已通过 |
| rejected | 已拒绝 |
| published | 已发布 |

# 十三、付费提交 PaymentSubmissionModule

## 13.1 付费提交类型

| 类型 | 说明 |
| --- | --- |
| free\_submission | 免费提交，正常审核 |
| paid\_fast\_review | 付费加急审核 |
| paid\_featured | 付费推荐位 |
| paid\_sponsored | 赞助工具 |
| paid\_listing | 付费收录 |

## 13.2 付费提交流程

用户提交工具
↓
选择付费类型
↓
生成订单
↓
支付成功
↓
状态变为 paid
↓
系统自动采集官网
↓
AI 生成工具草稿
↓
进入优先审核
↓
审核通过
↓
自动发布或进入排期

## 13.3 支付成功后是否自动发布

建议策略：

| 情况 | 是否自动发布 |
| --- | --- |
| 可信白名单客户 | 可自动发布为草稿后定时上线 |
| 普通付费提交 | 不建议完全自动发布 |
| 加急审核 | 人工审核后发布 |
| 赞助推荐 | 必须人工审核 |
| 涉及敏感行业 | 必须人工审核 |

结论：

支付成功可以自动处理，但不建议无审核直接发布。

# 十四、审核流程 ReviewModule

## 14.1 审核队列来源

审核队列包括：

* 自动爬取生成的工具；
* 手动采集生成的工具；
* 批量采集生成的工具；
* 用户投稿；
* 付费提交；
* 疑似重复工具；
* AI 低置信度工具。

## 14.2 审核页面字段

后台审核页需要显示：

* 来源；
* 工具名称；
* 官网；
* AI 提取内容；
* 原网页快照；
* 置信度；
* 去重结果；
* 分类建议；
* 标签建议；
* FAQ；
* SEO 建议；
* 是否付费；
* 付款状态；
* 提交人信息；
* 风险提示。

## 14.3 审核操作

审核员可以：

* 通过；
* 驳回；
* 修改后通过；
* 合并到已有工具；
* 标记重复；
* 标记风险；
* 请求补充信息；
* 设为待付款；
* 发布；
* 加入排期。

# 十五、自动审核策略

部分低风险内容可以自动审核，但必须谨慎。

## 15.1 自动通过条件

全部满足才可自动通过：

* 官网可访问；
* 域名未重复；
* AI 置信度 ≥ 90；
* 非敏感行业；
* 分类标签明确；
* 无风险关键词；
* 提交来源可信；
* 不是付费赞助展示位；
* 不涉及违法违规内容。

## 15.2 自动驳回条件

出现以下情况可自动驳回或标记风险：

* 官网无法访问；
* 成人内容；
* 赌博内容；
* 虚假金融；
* 恶意软件下载；
* 钓鱼链接；
* 域名已存在；
* 内容为空；
* AI 无法识别工具属性。

## 15.3 自动审核结果

自动审核不直接删除数据。

进入状态：

auto\_rejected

管理员可复查。

# 十六、采集任务队列设计

## 16.1 为什么需要队列

批量采集和自动爬取不能同步阻塞后台请求。

必须使用任务队列。

## 16.2 推荐方案

MVP 可用：

BullMQ + Redis

队列：

crawl\_queue
extract\_queue
review\_queue
sync\_queue

## 16.3 队列任务类型

| 队列 | 任务 |
| --- | --- |
| crawl\_queue | 抓取网页 |
| extract\_queue | AI 信息提取 |
| review\_queue | 生成审核记录 |
| sync\_queue | 同步 Typesense / Sitemap / llms |

## 16.4 任务状态

| 状态 | 说明 |
| --- | --- |
| waiting | 等待 |
| active | 执行中 |
| completed | 完成 |
| failed | 失败 |
| delayed | 延迟 |
| retrying | 重试 |

# 十七、数据库新增表

## 17.1 crawl\_sources 采集源表

| 字段 | 说明 |
| --- | --- |
| id | 主键 |
| name | 来源名称 |
| url | 来源 URL |
| type | 来源类型 |
| crawl\_frequency | 频率 |
| enabled | 是否启用 |
| last\_crawled\_at | 最后爬取时间 |
| created\_at | 创建时间 |
| updated\_at | 更新时间 |

## 17.2 crawl\_tasks 采集任务表

| 字段 | 说明 |
| --- | --- |
| id | 主键 |
| source\_id | 来源 ID |
| url | 待采集 URL |
| type | single / batch / auto / submission |
| status | 状态 |
| error\_message | 错误信息 |
| retry\_count | 重试次数 |
| created\_by | 创建人 |
| created\_at | 创建时间 |
| updated\_at | 更新时间 |

## 17.3 crawled\_pages 抓取页面表

| 字段 | 说明 |
| --- | --- |
| id | 主键 |
| task\_id | 任务 ID |
| url | 页面 URL |
| final\_url | 最终 URL |
| title | 页面标题 |
| meta\_description | 页面描述 |
| raw\_text | 抽取正文 |
| html\_snapshot | HTML 快照，可选 |
| screenshot\_url | 页面截图，可选 |
| status\_code | 状态码 |
| crawled\_at | 抓取时间 |

## 17.4 ai\_extraction\_results AI 提取结果表

| 字段 | 说明 |
| --- | --- |
| id | 主键 |
| task\_id | 任务 ID |
| provider | 模型提供商 |
| model | 模型 |
| input\_tokens | 输入 token |
| output\_tokens | 输出 token |
| raw\_output | 原始输出 |
| structured\_data | 结构化数据 |
| confidence\_score | 置信度 |
| status | 状态 |
| created\_at | 创建时间 |

## 17.5 tool\_submissions 用户投稿表

| 字段 | 说明 |
| --- | --- |
| id | 主键 |
| tool\_name | 工具名称 |
| website | 官网 |
| description | 描述 |
| submitter\_name | 提交人 |
| submitter\_email | 邮箱 |
| promotion\_intent | 是否推广 |
| payment\_status | 支付状态 |
| status | 投稿状态 |
| reviewed\_by | 审核人 |
| reviewed\_at | 审核时间 |
| created\_at | 创建时间 |

## 17.6 ingestion\_reviews 入库审核表

| 字段 | 说明 |
| --- | --- |
| id | 主键 |
| source\_type | auto / manual / batch / submission / paid |
| task\_id | 采集任务 ID |
| submission\_id | 投稿 ID |
| extracted\_data | AI 提取数据 |
| duplicate\_status | 去重状态 |
| risk\_status | 风险状态 |
| confidence\_score | 置信度 |
| review\_status | 审核状态 |
| reviewed\_by | 审核人 |
| reviewed\_at | 审核时间 |
| created\_tool\_id | 创建后的工具 ID |
| note | 审核备注 |

## 17.7 ai\_model\_configs AI 模型配置表

| 字段 | 说明 |
| --- | --- |
| id | 主键 |
| provider | 模型供应商 |
| model | 模型名称 |
| base\_url | API 地址 |
| encrypted\_api\_key | 加密后的 API Key |
| purpose | 用途 |
| priority | 优先级 |
| enabled | 是否启用 |
| daily\_limit | 每日调用上限 |
| used\_today | 今日已用 |
| created\_at | 创建时间 |
| updated\_at | 更新时间 |

# 十八、后台新增页面

后台需要新增一级菜单：

采集中心

下面包含：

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
11. 采集日志。

# 十九、API 新增设计

## 19.1 手动单个采集

POST /admin/ingestion/crawl-single

请求：

{
 "url": "https://example.com",
 "sourceType": "official",
 "autoGenerateFaq": true,
 "autoSuggestCategory": true,
 "autoSuggestTags": true
}

## 19.2 批量采集

POST /admin/ingestion/crawl-batch

请求：

{
 "urls": [
 "https://tool-a.com",
 "https://tool-b.com"
 ]
}

## 19.3 采集任务列表

GET /admin/ingestion/tasks

## 19.4 查看 AI 提取结果

GET /admin/ingestion/tasks/:id/extraction

## 19.5 提交入库审核

POST /admin/ingestion/tasks/:id/submit-review

## 19.6 审核通过并创建工具

POST /admin/ingestion/reviews/:id/approve

## 19.7 驳回入库

POST /admin/ingestion/reviews/:id/reject

## 19.8 合并到已有工具

POST /admin/ingestion/reviews/:id/merge

请求：

{
 "toolId": "existing-tool-id"
}

## 19.9 用户提交工具

POST /submissions/tools

## 19.10 投稿审核

GET /admin/submissions/tools
PATCH /admin/submissions/tools/:id/status

## 19.11 AI 模型配置

GET /admin/ai-models
POST /admin/ai-models
PATCH /admin/ai-models/:id
DELETE /admin/ai-models/:id

# 二十、AI 采集提示词模板

## 20.1 工具信息提取 Prompt

你是一个 AI 工具导航平台的数据编辑。

请从以下网页内容中提取 AI 工具信息，并输出严格 JSON。

要求：
1. 不要编造网页中没有的信息；
2. 不确定的字段填写 null；
3. 判断工具是否属于 AI 工具；
4. 给出分类建议；
5. 给出标签建议；
6. 生成适合 SEO 的一句话简介；
7. 生成 3-5 个 FAQ；
8. 给出置信度 confidenceScore，0-100。

网页 URL：
{{url}}

网页标题：
{{title}}

网页描述：
{{metaDescription}}

网页正文：
{{content}}

请输出 JSON：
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
 "faqs": [
 {
 "question": "",
 "answer": ""
 }
 ],
 "seoTitle": "",
 "seoDescription": "",
 "geoSummary": "",
 "answerSnippet": "",
 "confidenceScore": 0,
 "riskFlags": []
}

# 二十一、自动采集安全与合规

## 21.1 必须遵守的原则

* 不绕过登录；
* 不破解反爬；
* 不采集隐私数据；
* 不复制大段版权内容；
* 不抓取禁止抓取的页面；
* 不高频请求对方服务器；
* 保留来源链接；
* 只提取必要信息；
* 生成自己的摘要和结构化数据。

## 21.2 爬取频率限制

建议：

| 来源类型 | 频率 |
| --- | --- |
| 工具官网 | 单站每周最多 1 次 |
| 竞品列表页 | 每天 1 次 |
| 资讯来源 | 每天 1-3 次 |
| 用户提交 URL | 实时 |
| 手动批量 URL | 任务队列限速 |

## 21.3 User-Agent

建议使用明确身份：

AI-NavBot/1.0 (+https://www.example.com/bot)

# 二十二、人工审核必须保留的原因

即使有 AI 和自动化，也必须保留人工审核。

原因：

1. AI 可能误判；
2. 工具可能不是 AI 工具；
3. 工具可能已经失效；
4. 工具可能涉及灰产；
5. 付费用户也可能提交低质站；
6. 自动发布可能伤害 SEO；
7. 违法违规内容必须人工把关；
8. 推荐位涉及商业信用。

结论：

自动化负责提高效率，人工审核负责质量和风险控制。

# 二十三、MVP 实施建议

## 23.1 MVP 必做

MVP 建议实现：

* 手动单个 URL 采集；
* 手动批量 URL 采集；
* AI 信息提取；
* 去重检测；
* 入库审核队列；
* 用户投稿；
* AI 模型配置；
* 审核通过创建工具；
* 操作日志；
* 采集任务日志。

## 23.2 MVP 可简化

自动定时爬取可以先做基础版：

* 每天跑指定采集源；
* 不做复杂站点适配；
* 只抓取列表页和详情页；
* 先生成草稿，不自动发布。

## 23.3 V1.1 增强

V1.1 增加：

* BullMQ 队列；
* 定时采集；
* 采集源管理；
* 付费提交；
* 自动审核规则；
* 官网变更检测；
* 失效链接检测；
* 批量导入增强。

## 23.4 V2 增强

V2 增加：

* 支付系统；
* 投稿方后台；
* 付费推广位；
* 自动续费；
* 商业化报表；
* 品牌方自助修改资料；
* AI 自动生成推广页；
* GEO 曝光监测。

# 二十四、需要同步更新的前置文档

本模块加入后，需要同步更新：

1. 系统架构设计；
2. 数据库设计；
3. API 接口设计；
4. 后端设计；
5. 后台管理系统设计；
6. 部署与运维；
7. 开发路线图；
8. MVP 任务拆解清单；
9. 运营工作流；
10. Cursor / Claude Code 提示词库。

新增关键词：

* CrawlerModule；
* IngestionModule；
* SubmissionModule；
* AiExtractionModule；
* ReviewModule；
* crawl\_tasks；
* ai\_extraction\_results；
* ingestion\_reviews；
* ai\_model\_configs；
* BullMQ；
* 自动采集；
* 手动采集；
* 批量采集；
* 用户投稿；
* 付费提交；
* AI 审核。

# 二十五、最终结论

这个模块应该作为 AI 导航平台的核心基础设施之一。

它的价值不是“爬数据”，而是建立一条持续增长管道：

外部工具信息
↓
自动/手动采集
↓
AI 结构化整理
↓
去重与风险检测
↓
人工审核
↓
工具入库
↓
SEO / GEO 页面更新
↓
搜索索引同步

最终平台会从人工维护型导航站，升级为：

自动发现、自动整理、人工把关、持续增长的 AI 工具知识库平台。

# 二十六、版本记录

| 版本 | 日期 | 说明 |
| --- | --- | --- |
| V1.0 | 2026-06-17 | 新增工具采集、自动爬取、投稿、付费提交与 AI 入库系统设计 |