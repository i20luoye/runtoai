# AI导航平台系统架构设计文档 V1.2

# 一、文档信息

| 项目 | 内容 |
| --- | --- |
| 文档名称 | 系统架构设计文档 |
| 英文名称 | System Architecture Design |
| 项目名称 | AI导航平台 |
| 当前版本 | V1.2 |
| 更新时间 | 2026-06-17 |
| 技术阶段 | MVP + GEO 增强 + 采集入库系统 |
| 适用对象 | 产品、前端、后端、数据库、运维、SEO、GEO、爬虫、内容运营 |

# 二、本次版本更新说明

V1.2 在 V1.1 基础上新增：

| 模块 | V1.1 | V1.2 |
| --- | --- | --- |
| 工具数据来源 | 主要依赖后台录入和初始化导入 | 增加自动采集、手动采集、投稿、付费提交 |
| 采集系统 | 未纳入主架构 | 新增 Crawler / Ingestion / Review 架构 |
| AI 处理 | 用于 GEO 内容 | 扩展为工具信息提取、分类标签建议、FAQ、SEO、GEO 摘要 |
| 队列系统 | 仅定时任务 | 增加 BullMQ + Redis 任务队列 |
| 入库流程 | 后台直接新增工具 | 采集 → AI 提取 → 去重 → 审核 → 入库 |
| 投稿系统 | V1.1 规划 | 纳入 MVP / V1.1 关键模块 |
| 付费提交 | V2 商业化 | 提前预留流程，付费后进入优先审核 |
| 采集源 | 泛化描述 | 明确 AI 导航站、Hugging Face、GitHub、Product Hunt、AIBase 等 |
| 审核机制 | 内容审核 | 增加入库审核、重复审核、风险审核 |
| 后台 | 工具/GEO 管理 | 增加采集中心 |

# 三、架构总目标更新

本项目最终不是一个靠人工长期维护的网址导航站，而是一个具备持续数据增长能力的 AI 工具知识库平台。

系统需要同时具备四种能力：

1. **用户发现能力**
   用户可以通过搜索、分类、标签、榜单、场景页找到 AI 工具。
2. **SEO / GEO 增长能力**
   页面可以被搜索引擎收录，也能被 AI 引擎理解。
3. **工具数据增长能力**
   系统可以通过自动采集、手动采集、用户投稿和付费提交持续发现新工具。
4. **运营审核能力**
   所有采集和投稿内容都要经过去重、风险判断和人工审核，确保内容质量。

# 四、整体系统架构 V1.2

text id="d7tz8v" 用户 / 搜索引擎 / AI 爬虫 / 投稿用户 / 管理员 ↓ Cloudflare / CDN / DNS ↓ Nginx ↓ Next.js 前台 + 后台 ↓ NestJS API 服务 ↓ PostgreSQL 主数据库 ↓ Redis 缓存 + BullMQ 队列 ↓ Typesense 搜索引擎 ↓ Object Storage ↓ 外部采集源 / AI 模型 API

# 五、系统核心子系统

V1.2 后，系统由以下子系统组成：

| 子系统 | 说明 |
| --- | --- |
| 前台用户系统 | 首页、工具、搜索、分类、GEO 页面、投稿 |
| 后台管理系统 | 工具、分类、标签、SEO、GEO、采集中心、审核 |
| API 服务系统 | NestJS 后端业务接口 |
| 数据库系统 | PostgreSQL 主数据 |
| 搜索系统 | Typesense |
| 缓存系统 | Redis |
| 队列系统 | BullMQ |
| 采集系统 | 自动/手动采集工具数据 |
| AI 提取系统 | 调用大模型结构化整理网页内容 |
| 投稿系统 | 用户/工具方提交工具 |
| 付费提交系统 | 付费加急审核、付费收录、赞助工具 |
| 审核系统 | 入库审核、风险审核、重复审核 |
| SEO/GEO 系统 | Sitemap、JSON-LD、llms.txt、GEO 页面 |
| 运维监控系统 | Sentry、日志、备份、健康检查 |

# 六、新增采集与入库架构

## 6.1 采集系统定位

采集系统不是简单爬虫。

它的定位是：

持续发现 AI 工具，并通过 AI 结构化整理和人工审核，把外部信息转化为本站可运营的数据资产。

## 6.2 采集入口

系统支持四类采集入口。

### 自动采集

由服务器每天定时执行。

来源包括：

* AI 导航站；
* AI 工具榜单；
* AIBase 资讯；
* Hugging Face；
* GitHub；
* Product Hunt；
* 官方博客；
* 搜索无结果关键词；
* 已收录工具官网更新检测。

### 手动单个采集

管理员在后台输入一个 URL。

系统自动：

text id="sy1h36" 抓取页面 ↓ AI 提取信息 ↓ 去重检测 ↓ 生成草稿 ↓ 进入审核

### 手动批量采集

管理员一次粘贴多个 URL 或上传 CSV。

系统通过队列异步处理。

### 用户投稿 / 付费提交

普通用户或工具方提交工具。

系统可以自动采集官网并生成草稿，但发布前仍需审核。

# 七、采集数据流

## 7.1 自动采集数据流

text id="t65bdk" 定时任务触发 ↓ 读取 crawl\_sources ↓ 抓取列表页 / 调用 API ↓ 提取候选工具 URL ↓ URL 去重 ↓ 创建 crawl\_tasks ↓ 加入 crawl\_queue ↓ 抓取工具官网 ↓ 保存 crawled\_pages ↓ 加入 extract\_queue ↓ AI 提取结构化数据 ↓ 保存 ai\_extraction\_results ↓ DuplicateCheckModule 去重 ↓ RiskCheckModule 风险初筛 ↓ 生成 ingestion\_reviews ↓ 进入入库审核队列

## 7.2 手动单个采集数据流

text id="77y28m" 管理员输入 URL ↓ 创建 crawl\_task ↓ 立即加入 crawl\_queue ↓ 抓取页面 ↓ AI 提取 ↓ 展示提取结果预览 ↓ 管理员确认 ↓ 进入审核队列 ↓ 审核通过 ↓ 创建工具

## 7.3 手动批量采集数据流

text id="kxujr5" 管理员上传 URL 列表 ↓ 系统校验 URL ↓ 批量创建 crawl\_tasks ↓ 加入 crawl\_queue ↓ 异步逐条处理 ↓ 生成成功 / 失败 / 重复结果 ↓ 成功项进入审核队列

## 7.4 投稿入库数据流

text id="v5mhql" 用户提交工具 ↓ 创建 tool\_submission ↓ 状态 submitted ↓ 系统自动抓取官网 ↓ AI 提取结构化信息 ↓ 去重检测 ↓ 进入 pending\_review ↓ 审核通过 ↓ 创建工具草稿或直接发布

## 7.5 付费提交数据流

text id="gzoc8w" 用户提交工具 ↓ 选择付费类型 ↓ 生成订单 ↓ 支付成功 ↓ 状态 paid ↓ 自动采集官网 ↓ AI 生成工具草稿 ↓ 进入优先审核队列 ↓ 审核通过 ↓ 发布 / 推荐 / 排期

说明：

付费提高处理优先级，但不代表无审核发布。

# 八、后端模块架构 V1.2

## 8.1 原有核心模块

text id="r9ti6l" AuthModule UserModule AdminModule ToolModule CategoryModule TagModule FavoriteModule SearchModule SearchSyncModule GeoModule SeoModule SitemapModule LlmsModule RankModule NewsModule TopicModule UploadModule SettingModule LogModule AnalyticsModule JobsModule

## 8.2 新增采集相关模块

text id="f8ej58" CrawlerModule CrawlSourceModule IngestionModule AiExtractionModule AiModelConfigModule DuplicateCheckModule RiskCheckModule SubmissionModule PaymentSubmissionModule ReviewModule LinkCheckModule QueueModule

# 九、新增模块职责

## 9.1 CrawlerModule

负责：

* 抓取网页；
* 调用外部 API；
* 获取页面标题；
* 获取 meta description；
* 提取正文；
* 提取候选链接；
* 保存抓取结果；
* 处理抓取异常。

## 9.2 CrawlSourceModule

负责：

* 采集源管理；
* 配置采集频率；
* 配置采集方式；
* 配置来源优先级；
* 控制是否启用；
* 记录最近采集时间。

## 9.3 IngestionModule

负责：

* 手动单个采集；
* 手动批量采集；
* 采集任务管理；
* 入库流程控制；
* 从 AI 提取结果生成工具草稿；
* 审核通过后创建工具。

## 9.4 AiExtractionModule

负责：

* 调用后台配置的大模型；
* 将网页内容转成结构化 JSON；
* 生成工具简介；
* 生成 FAQ；
* 生成 SEO；
* 生成 GEO 摘要；
* 推荐分类；
* 推荐标签；
* 给出置信度。

## 9.5 AiModelConfigModule

负责：

* 大模型 API Key 配置；
* 模型用途配置；
* 模型优先级；
* 每日调用上限；
* API Key 加密存储；
* API Key 脱敏展示；
* 模型调用测试。

## 9.6 DuplicateCheckModule

负责：

* 官网域名去重；
* URL 去重；
* slug 去重；
* 名称相似度检测；
* 简介相似度检测；
* 疑似重复结果处理；
* 合并到已有工具。

## 9.7 RiskCheckModule

负责：

* 风险关键词检测；
* 成人、博彩、灰产、恶意软件下载初筛；
* URL 安全检查；
* 非 AI 工具判断；
* 低质量工具标记；
* 自动驳回建议。

## 9.8 SubmissionModule

负责：

* 用户提交工具；
* 投稿状态流转；
* 投稿邮箱记录；
* 投稿进入自动处理；
* 投稿审核。

## 9.9 PaymentSubmissionModule

负责：

* 付费提交类型；
* 支付状态；
* 加急审核；
* 付费推荐；
* 赞助工具；
* 付费提交审核流程预留。

MVP 可以先不接真实支付，但要预留数据结构和状态。

## 9.10 ReviewModule

负责：

* 入库审核队列；
* 审核通过；
* 审核驳回；
* 修改后通过；
* 合并到已有工具；
* 标记重复；
* 标记风险；
* 创建工具草稿；
* 发布工具。

## 9.11 LinkCheckModule

负责：

* 工具官网可访问检测；
* 失效链接检测；
* 重定向检测；
* 状态码记录；
* Top100 工具定期核验。

## 9.12 QueueModule

负责：

* BullMQ 队列封装；
* crawl\_queue；
* extract\_queue；
* review\_queue；
* sync\_queue；
* link\_check\_queue；
* 失败重试；
* 队列监控。

# 十、队列架构

## 10.1 为什么需要队列

以下任务不能同步执行：

* 批量 URL 采集；
* 自动定时采集；
* AI 提取；
* 批量入库；
* 搜索索引同步；
* Sitemap 更新；
* llms.txt 更新；
* 外链检测。

因此使用：

text id="njs7vn" BullMQ + Redis

## 10.2 队列类型

| 队列 | 用途 |
| --- | --- |
| crawl\_queue | 网页抓取、API 抓取 |
| extract\_queue | AI 信息提取 |
| review\_queue | 生成审核记录 |
| sync\_queue | Typesense / Sitemap / llms 同步 |
| link\_check\_queue | 官网可用性检测 |

## 10.3 队列处理流程

text id="w1h4a2" crawl\_queue 完成 ↓ extract\_queue ↓ review\_queue ↓ 人工审核 ↓ sync\_queue

# 十一、采集源架构

## 11.1 采集源分级

### S 级：官方 API / 开放数据源

| 来源 | 方式 | 价值 |
| --- | --- | --- |
| Hugging Face | API | 模型、Spaces、开源 AI Demo |
| GitHub | API | 开源 AI 工具、Agent、RAG 项目 |
| Product Hunt | API | 新产品发现 |
| arXiv | API | AI 研究趋势 |
| Semantic Scholar | API | 论文与趋势 |
| 工具官网 | 页面采集 | 信息核验 |

### A 级：重点 AI 导航站

| 来源 | 方式 | 频率 |
| --- | --- | --- |
| ai-bot.cn | HTML | 每周 |
| Toolify | HTML | 每日 |
| There’s An AI For That | HTML | 每日 |
| AIHub | HTML | 每周 |
| AIXZD | HTML | 每周 |
| TopAI.tools | HTML | 每日 |
| Futurepedia | HTML | 每周 |
| FutureTools | HTML | 每日 |
| AIBase | HTML | 每日 |

### B 级：中文补充来源

| 来源 | 方式 | 频率 |
| --- | --- | --- |
| AITop100 | HTML | 每周 |
| 发现 AI | HTML | 每周 |

### C 级：人工参考源

不做自动爬取，只人工参考：

* 小红书；
* B站；
* YouTube；
* 微信公众号；
* Reddit；
* Hacker News；
* 个人博客；
* 社群讨论。

## 11.2 采集原则

text id="vze490" 导航站用于发现工具 工具官网用于生成详情 官方 API 用于获取结构化数据 资讯站用于发现动态 搜索日志用于发现用户需求

# 十二、AI 模型调用架构

## 12.1 模型配置来源

后台：

text id="du7v58" 系统设置 → AI 模型配置

## 12.2 支持 Provider

text id="f8v5nr" OpenAI Claude Gemini DeepSeek Qwen Doubao Kimi OpenAI-Compatible

## 12.3 模型用途

| 用途 | 说明 |
| --- | --- |
| tool\_extraction | 工具信息提取 |
| faq\_generation | FAQ 生成 |
| seo\_generation | SEO 生成 |
| geo\_generation | GEO 摘要生成 |
| category\_suggestion | 分类建议 |
| tag\_suggestion | 标签建议 |
| duplicate\_judgement | 重复判断 |
| content\_review | 内容初审 |
| risk\_check | 风险判断 |

## 12.4 API Key 安全

必须满足：

* 加密存储；
* 后台脱敏展示；
* 不写入日志；
* 不传给前端；
* 只有 super\_admin 可查看配置；
* 支持禁用；
* 支持每日限额；
* 支持调用日志。

# 十三、数据库架构新增表

V1.2 需要新增以下表：

text id="pi5o2x" crawl\_sources crawl\_tasks crawled\_pages ai\_extraction\_results tool\_submissions payment\_submissions ingestion\_reviews ai\_model\_configs crawler\_logs link\_check\_logs queue\_job\_logs

# 十四、前台架构更新

## 14.1 新增页面

text id="2of2x6" /submit /submit/success /submit/status

## 14.2 投稿页功能

用户可以提交：

* 工具名称；
* 官网；
* 简介；
* 联系邮箱；
* Logo；
* 分类建议；
* 是否希望推广；
* 备注。

## 14.3 付费提交预留

未来可以增加：

text id="2a9q3y" /submit/pricing /submit/payment /submit/order/{id}

MVP 可先只收集 promotionIntent，不立即接支付。

# 十五、后台架构更新

## 15.1 新增一级菜单

text id="3a0r1w" 采集中心

## 15.2 子菜单

| 菜单 | 说明 |
| --- | --- |
| 采集 Dashboard | 展示采集任务、成功率、失败率 |
| 采集源管理 | 管理 crawl\_sources |
| 单个 URL 采集 | 管理员输入 URL |
| 批量 URL 采集 | 批量粘贴或上传 CSV |
| 采集任务列表 | 查看 crawl\_tasks |
| AI 提取结果 | 查看结构化结果 |
| 入库审核队列 | 审核采集结果 |
| 用户投稿审核 | 审核 tool\_submissions |
| 付费提交审核 | 审核 paid submissions |
| AI 模型配置 | 配置大模型 API |
| 失效链接检测 | 检查官网可用性 |
| 采集日志 | 查看爬取与提取日志 |

# 十六、发布链路更新

V1.2 后，工具发布不仅来自后台手动新增，也可能来自采集系统。

统一发布链路如下：

text id="jmjxfm" 手动新增 / 采集草稿 / 投稿 / 付费提交 ↓ 工具草稿 ↓ 内容审核 ↓ 发布 ↓ 写入 tools ↓ 写入 tool\_contents ↓ 写入 tool\_faqs ↓ 写入 seo\_meta ↓ 同步 Typesense ↓ 清理 Redis ↓ 更新 Sitemap ↓ 更新 llms.txt ↓ 关联 GEO 页面

# 十七、SEO / GEO 联动更新

采集系统发布新工具后，需要触发：

| 对象 | 动作 |
| --- | --- |
| Typesense | 同步工具索引 |
| Sitemap | 更新工具 sitemap |
| llms.txt | 重点工具加入 llms\_entries |
| GEO 页面 | 检查相关页面是否需要补充工具 |
| 分类页 | 更新工具数量 |
| 标签页 | 更新工具数量 |
| 榜单 | 根据规则重新计算 |
| Redis | 清理相关缓存 |

# 十八、安全与合规架构

## 18.1 爬取合规

必须遵守：

* 不绕过登录；
* 不破解反爬；
* 不采集隐私信息；
* 不高频请求；
* 尊重 robots；
* 不复制大段版权内容；
* 保留来源；
* 优先回源工具官网；
* 只生成自己的结构化摘要。

## 18.2 自动发布限制

MVP 阶段：

text id="tiw6v8" 禁止采集结果自动公开发布

允许：

text id="i7ra8u" 自动生成草稿 自动生成审核记录 自动补充字段 自动推荐分类标签

## 18.3 风险内容处理

以下内容必须进入风险审核：

* 成人；
* 博彩；
* 灰产；
* 虚假金融；
* 恶意软件下载；
* 钓鱼站；
* 违法违规；
* 夸大宣传；
* 非 AI 工具。

# 十九、部署架构更新

V1.2 部署新增：

text id="njrbzo" worker queue crawler

Docker 服务从：

text id="dc8evh" frontend backend postgres redis typesense nginx

升级为：

text id="cvsp9w" frontend backend worker postgres redis typesense nginx

其中：

* backend 负责 API；
* worker 负责 BullMQ 队列任务；
* Redis 同时服务缓存和队列；
* worker 可后续水平扩容。

# 二十、定时任务更新

新增任务：

| 任务 | 频率 | 说明 |
| --- | --- | --- |
| 自动采集新工具 | 每日 | 从配置源发现新工具 |
| Hugging Face 同步 | 每日 | 获取热门模型和 Spaces |
| GitHub AI 项目同步 | 每日 | 获取开源 AI 项目 |
| 用户投稿预处理 | 每 30 分钟 | 自动采集投稿官网 |
| 付费提交预处理 | 每 10 分钟 | 优先处理付费提交 |
| 失效链接检测 | 每周 | 检查官网状态 |
| Top100 工具核验 | 每月 | 更新价格、可用性、描述 |
| 搜索无结果分析 | 每日 | 反推缺失工具 |

# 二十一、监控架构更新

新增监控对象：

| 对象 | 监控项 |
| --- | --- |
| crawl\_queue | 等待数、失败数、耗时 |
| extract\_queue | AI 调用失败率、token 用量 |
| review\_queue | 待审核数量 |
| sync\_queue | 索引同步失败 |
| AI 模型 API | 调用失败、额度、响应时间 |
| 采集源 | 最近成功时间、失败次数 |
| 投稿系统 | 新投稿数量、审核时长 |
| 付费提交 | 支付状态、处理状态 |
| 外链检测 | 失效工具数量 |

# 二十二、MVP 范围更新

## 22.1 MVP 必做

| 功能 | 说明 |
| --- | --- |
| 手动单个 URL 采集 | 提升录入效率 |
| 手动批量 URL 采集 | 批量导入工具 |
| AI 信息提取 | 自动整理结构化字段 |
| 去重检测 | 防止重复入库 |
| 入库审核队列 | 人工审核 |
| 用户投稿 | 前台收集工具 |
| AI 模型配置 | 后台配置 API Key |
| 审核通过创建工具 | 连接采集与工具库 |
| 操作日志 | 记录审核和入库 |
| Typesense 同步 | 发布后可搜索 |
| Sitemap / llms 更新 | 发布后进入 SEO/GEO 系统 |

## 22.2 V1.1 必做

| 功能 | 说明 |
| --- | --- |
| 自动定时采集 | 每天从来源发现工具 |
| 采集源管理 | 管理不同来源 |
| BullMQ 队列 | 异步处理采集任务 |
| Hugging Face API | 模型和 Spaces |
| GitHub API | 开源 AI 项目 |
| AI 导航站增量采集 | 发现竞品新增工具 |
| 失效链接检测 | 工具可用性维护 |
| 付费提交优先审核 | 商业化基础 |

## 22.3 V2 做

| 功能 | 说明 |
| --- | --- |
| 支付系统 | 微信/支付宝 |
| 投稿方后台 | 工具方自助管理 |
| 品牌方资料修改 | 商业化 |
| 推荐位购买 | 广告 |
| 自动续费 | 商业化 |
| GEO 曝光监测 | AI 引擎提及 |
| 自动更新工具资料 | 工具持续维护 |

# 二十三、最终系统架构结论

V1.2 后，系统最终架构为：

text id="75tfkd" Next.js 前台/后台 + NestJS API + PostgreSQL 主数据库 + Redis 缓存 + BullMQ 队列 + Typesense 搜索 + Crawler / Ingestion + AI Extraction + Review Workflow + SEO / GEO / llms.txt + Docker / Nginx

这个架构的核心能力是：

1. 工具可以人工录入；
2. 工具可以自动发现；
3. 工具可以手动采集；
4. 工具可以批量采集；
5. 工具可以用户投稿；
6. 工具可以付费提交；
7. 工具信息可以 AI 结构化；
8. 工具入库前可以人工审核；
9. 工具发布后自动进入搜索、SEO 和 GEO 系统。

最终目标：

让 AI导航平台具备持续增长的数据生产能力，而不是长期依赖人工一个个录入工具。

# 二十四、版本记录

| 版本 | 日期 | 说明 |
| --- | --- | --- |
| V1.0 | 2026-06-17 | 完成基础系统架构设计 |
| V1.1 | 2026-06-17 | 增加 Typesense、Programmatic SEO、GEO/AEO、llms.txt、AI 问题库与 GEO 页面系统 |
| V1.2 | 2026-06-17 | 增加工具采集、AI 入库、用户投稿、付费提交、BullMQ 队列、采集中心与审核流程 |