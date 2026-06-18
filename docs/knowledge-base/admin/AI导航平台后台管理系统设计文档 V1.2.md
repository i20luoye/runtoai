# AI导航平台后台管理系统设计文档 V1.2

# 一、文档信息

| 项目 | 内容 |
| --- | --- |
| 文档名称 | 后台管理系统设计文档 |
| 项目名称 | AI导航平台 |
| 当前版本 | V1.2 |
| 更新时间 | 2026-06-17 |
| 适用阶段 | MVP + GEO 增强 + 采集入库系统 |
| 前端技术栈 | Next.js App Router + TypeScript + Tailwind CSS + shadcn/ui |
| 后端技术栈 | NestJS + PostgreSQL + Prisma + Redis + Typesense + BullMQ |
| 适用对象 | 产品、前端、后端、运营、审核、内容编辑、SEO/GEO 运营、采集运营 |

# 二、本次版本更新说明

V1.2 在 V1.1 后台基础上新增 **采集中心**。

| 模块 | V1.1 | V1.2 |
| --- | --- | --- |
| 工具入库 | 后台人工新增为主 | 新增采集入库、投稿入库、付费提交入库 |
| 后台菜单 | 工具、分类、标签、GEO、SEO、资讯、专题 | 新增采集中心 |
| 采集管理 | 无 | 单个 URL、批量 URL、采集源、任务队列 |
| AI 处理 | GEO 内容辅助 | 工具信息提取、FAQ、SEO、分类标签建议 |
| 审核流程 | 工具/资讯/GEO 审核 | 新增入库审核队列 |
| 用户投稿 | 预留 | 新增投稿审核页面 |
| 付费提交 | 预留 | 新增付费提交审核页面 |
| 大模型配置 | 无 | 新增 AI 模型配置页面 |
| 队列监控 | 无 | 新增 BullMQ 队列状态页面 |
| 外链检测 | 无 | 新增失效链接检测页面 |

# 三、后台系统定位

后台不只是 CRUD 管理后台，而是 AI 导航平台的 **内容中台 + 数据增长中台 + 审核中台**。

它需要支撑：

1. 工具数据管理；
2. 分类标签管理；
3. SEO / GEO 内容管理；
4. AI 问题库管理；
5. 工具采集入库；
6. 用户投稿处理；
7. 付费提交处理；
8. AI 自动提取结果审核；
9. 搜索索引管理；
10. Sitemap / llms.txt 管理；
11. 内容质量评分；
12. 日志与权限管理。

最终目标：

让运营人员可以持续发现、整理、审核、发布和优化 AI 工具数据。

# 四、后台信息架构 V1.2

后台一级菜单建议如下：

text id="7djm4s" Dashboard 工具管理 采集中心 分类管理 标签管理 GEO 内容 SEO 管理 搜索管理 榜单管理 资讯管理 专题管理 用户投稿 商业化 系统设置 日志中心

# 五、后台菜单结构

## 5.1 Dashboard

text id="notlz3" Dashboard ├── 数据总览 ├── 今日新增 ├── 待审核事项 ├── 搜索数据 ├── GEO 健康分 ├── 采集任务概览 └── 系统异常提醒

## 5.2 工具管理

text id="d65lx5" 工具管理 ├── 工具列表 ├── 新增工具 ├── 批量导入 ├── 工具审核 ├── 工具质量分 ├── 失效工具 └── 工具更新记录

## 5.3 采集中心

text id="hzhn9p" 采集中心 ├── 采集 Dashboard ├── 采集源管理 ├── 单个 URL 采集 ├── 批量 URL 采集 ├── 采集任务列表 ├── AI 提取结果 ├── 入库审核队列 ├── 用户投稿审核 ├── 付费提交审核 ├── AI 模型配置 ├── 外链检测 ├── 队列监控 └── 采集日志

## 5.4 GEO 内容

text id="c8yr23" GEO 内容 ├── AI 问题库 ├── GEO 页面列表 ├── 新增 GEO 页面 ├── 场景页 ├── 对比页 ├── 替代品页 ├── 最佳工具页 ├── 指南页 ├── GEO 健康检查 └── llms.txt 管理

## 5.5 搜索管理

text id="99e73g" 搜索管理 ├── 搜索索引状态 ├── 重建索引 ├── 搜索日志 ├── 热门搜索 ├── 无结果关键词 └── 搜索同步日志

# 六、后台角色权限设计

## 6.1 角色

| 角色 | 说明 |
| --- | --- |
| super\_admin | 超级管理员 |
| admin | 管理员 |
| editor | 内容编辑 |
| reviewer | 审核员 |
| operator | 运营人员 |
| finance | 商业化 / 付款审核人员 |

## 6.2 采集中心权限矩阵

| 功能 | editor | reviewer | operator | admin | super\_admin |
| --- | --- | --- | --- | --- | --- |
| 查看采集 Dashboard | ✅ | ✅ | ✅ | ✅ | ✅ |
| 单个 URL 采集 | ✅ | ❌ | ✅ | ✅ | ✅ |
| 批量 URL 采集 | ✅ | ❌ | ✅ | ✅ | ✅ |
| 查看采集任务 | ✅ | ✅ | ✅ | ✅ | ✅ |
| 重试采集任务 | ✅ | ❌ | ✅ | ✅ | ✅ |
| 取消采集任务 | ❌ | ❌ | ✅ | ✅ | ✅ |
| 查看 AI 提取结果 | ✅ | ✅ | ✅ | ✅ | ✅ |
| 修正 AI 提取结果 | ✅ | ❌ | ✅ | ✅ | ✅ |
| 入库审核 | ❌ | ✅ | ❌ | ✅ | ✅ |
| 审核通过并创建工具 | ❌ | ✅ | ❌ | ✅ | ✅ |
| 合并到已有工具 | ❌ | ✅ | ❌ | ✅ | ✅ |
| 采集源管理 | ❌ | ❌ | ❌ | ✅ | ✅ |
| AI 模型配置 | ❌ | ❌ | ❌ | ❌ | ✅ |
| 付费提交审核 | ❌ | ❌ | ❌ | ✅ | ✅ |
| 队列监控 | ❌ | ❌ | ❌ | ✅ | ✅ |
| 采集日志 | ✅ | ✅ | ✅ | ✅ | ✅ |

# 七、采集 Dashboard 页面

## 7.1 页面目标

采集 Dashboard 用于让管理员快速了解：

* 今天采集了多少；
* 成功多少；
* 失败多少；
* 有多少待审核；
* AI 调用了多少；
* 队列是否堵塞；
* 是否有风险内容；
* 是否有付费提交等待处理。

## 7.2 页面路径

text id="u5zw9d" /admin/ingestion

## 7.3 页面模块

### 顶部数据卡片

| 指标 | 说明 |
| --- | --- |
| 今日采集任务 | 今天创建的 crawl\_tasks |
| 今日抓取成功 | 成功抓取页面数 |
| 今日 AI 提取 | AI 提取成功数 |
| 待审核入库 | ingestion\_reviews pending |
| 疑似重复 | duplicate\_status = possible\_duplicate |
| 风险内容 | risk\_status = high / critical |
| 付费优先审核 | paid submissions pending |
| 今日 AI 成本 | ai\_usage\_logs 估算成本 |

### 队列状态

展示：

text id="u20ve8" crawl\_queue extract\_queue review\_queue sync\_queue link\_check\_queue

每个队列展示：

* waiting；
* active；
* completed；
* failed；
* delayed。

### 最近失败任务

表格字段：

| 字段 | 说明 |
| --- | --- |
| URL | 采集 URL |
| 任务类型 | single / batch / auto |
| 失败阶段 | crawl / extract / review |
| 失败原因 | error\_message |
| 重试次数 | retry\_count |
| 操作 | 重试 / 查看详情 |

### 待处理审核

展示最近 10 条待审核记录。

字段：

* 工具名称；
* 来源；
* 置信度；
* 去重状态；
* 风险状态；
* 是否付费；
* 创建时间；
* 操作。

## 7.4 操作按钮

* 新建单个采集；
* 新建批量采集；
* 查看待审核；
* 查看失败任务；
* 查看队列状态。

# 八、采集源管理页面

## 8.1 页面目标

管理系统每天要从哪些网站或 API 获取数据。

## 8.2 页面路径

text id="0a3lzs" /admin/ingestion/sources

## 8.3 表格字段

| 字段 | 说明 |
| --- | --- |
| 来源名称 | Toolify / Hugging Face 等 |
| 来源类型 | directory / api / news |
| 采集方式 | html / api / rss / sitemap |
| 频率 | daily / weekly / monthly |
| 优先级 | priority |
| 是否启用 | enabled |
| 最近采集 | last\_crawled\_at |
| 最近成功 | last\_success\_at |
| 失败次数 | failure\_count |
| 操作 | 编辑 / 测试 / 立即运行 / 禁用 |

## 8.4 筛选条件

* 来源类型；
* 采集方式；
* 是否启用；
* 频率；
* 关键词。

## 8.5 新增 / 编辑采集源表单

字段：

| 字段 | 类型 |
| --- | --- |
| name | input |
| baseUrl | input |
| sourceType | select |
| crawlMethod | select |
| priority | number |
| frequency | select |
| enabled | switch |
| respectRobots | switch |
| rateLimitPerMinute | number |
| maxPagesPerRun | number |
| parseStrategy | input/select |
| requiresApiKey | switch |
| apiConfigId | select |
| note | textarea |

## 8.6 初始采集源预置

后台初始化时应预置：

* AI-BOT；
* Toolify；
* There Is An AI For That；
* AIHub；
* AITop100；
* AIXZD；
* TopAI.tools；
* 发现AI；
* Futurepedia；
* FutureTools；
* AIBase；
* Hugging Face；
* GitHub；
* Product Hunt；
* arXiv；
* Semantic Scholar。

# 九、单个 URL 采集页面

## 9.1 页面目标

让运营人员输入一个工具官网或工具介绍页，系统自动生成工具草稿。

## 9.2 页面路径

text id="tbffvg" /admin/ingestion/crawl-single

## 9.3 表单字段

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| URL | input | 工具官网或介绍页 |
| 来源类型 | select | official / directory / news / producthunt |
| 自动生成 FAQ | switch | 默认开启 |
| 自动推荐分类 | switch | 默认开启 |
| 自动推荐标签 | switch | 默认开启 |
| 自动提交审核 | switch | 默认开启 |
| 优先级 | number | 默认 50 |
| 备注 | textarea | 可选 |

## 9.4 页面流程

text id="vhjxy2" 输入 URL ↓ 点击“开始采集” ↓ 创建采集任务 ↓ 显示任务状态 ↓ 抓取成功后显示 AI 提取结果 ↓ 可选择提交审核

## 9.5 结果预览

显示：

* 页面标题；
* 页面描述；
* 抓取正文摘要；
* 工具名称；
* 一句话简介；
* 功能列表；
* 分类建议；
* 标签建议；
* FAQ；
* SEO Title；
* SEO Description；
* GEO 摘要；
* 置信度；
* 去重结果；
* 风险提示。

## 9.6 操作按钮

* 重新抓取；
* 重新 AI 提取；
* 编辑提取结果；
* 提交审核；
* 放弃。

# 十、批量 URL 采集页面

## 10.1 页面目标

让运营人员一次性处理多个工具 URL。

## 10.2 页面路径

text id="s4p8u5" /admin/ingestion/crawl-batch

## 10.3 输入方式

支持两种：

### 文本框粘贴

text id="0j3b46" https://tool-a.com https://tool-b.com https://tool-c.com

### CSV 上传

字段：

text id="9smxi4" url,source\_type,category\_hint,tag\_hint,priority,note

## 10.4 批量任务创建结果

表格字段：

| 字段 | 说明 |
| --- | --- |
| URL | 原始 URL |
| 校验状态 | 有效 / 无效 |
| 是否重复 | 是 / 否 |
| 任务 ID | crawl\_task |
| 状态 | queued |
| 失败原因 | 如有 |

## 10.5 批量采集任务进度

显示：

* 总任务数；
* 等待中；
* 抓取中；
* AI 提取中；
* 待审核；
* 失败；
* 跳过；
* 已完成。

# 十一、采集任务列表页面

## 11.1 页面路径

text id="7r0ev7" /admin/ingestion/tasks

## 11.2 表格字段

| 字段 | 说明 |
| --- | --- |
| URL | 采集地址 |
| 域名 | domain |
| 来源 | source |
| 任务类型 | single / batch / auto / submission |
| 状态 | status |
| 优先级 | priority |
| 重试次数 | retry\_count |
| 创建人 | admin |
| 创建时间 | created\_at |
| 更新时间 | updated\_at |
| 操作 | 查看 / 重试 / 取消 / 提交审核 |

## 11.3 筛选条件

* 状态；
* 任务类型；
* 来源；
* 域名；
* 创建时间；
* 关键词；
* 是否失败。

## 11.4 状态标签颜色

| 状态 | 颜色 |
| --- | --- |
| pending | 灰色 |
| queued | 蓝色 |
| crawling | 蓝色动画 |
| crawled | 青色 |
| extracting | 紫色 |
| extracted | 绿色 |
| duplicate | 橙色 |
| risk\_flagged | 红色 |
| review\_pending | 黄色 |
| completed | 绿色 |
| failed | 红色 |
| skipped | 灰色 |

# 十二、采集任务详情页

## 12.1 页面路径

text id="xswrrz" /admin/ingestion/tasks/:id

## 12.2 页面结构

### 基础信息

* URL；
* normalized\_url；
* domain；
* task\_type；
* source\_type；
* status；
* priority；
* retry\_count；
* created\_at；
* completed\_at。

### 抓取结果

* final\_url；
* status\_code；
* title；
* meta\_description；
* raw\_text 摘要；
* logo\_url；
* favicon\_url；
* crawled\_at。

### AI 提取结果

* structured\_data；
* confidence\_score；
* is\_ai\_tool；
* risk\_flags；
* provider；
* model；
* token 使用量；
* created\_at。

### 去重检测

* duplicate\_status；
* matched\_tool；
* match\_type；
* similarity\_score。

### 风险检测

* risk\_level；
* risk\_flags；
* risk\_reason；
* auto\_reject\_suggested。

### 日志

* 抓取日志；
* AI 提取日志；
* 队列日志。

## 12.3 操作按钮

* 重试抓取；
* 重新 AI 提取；
* 编辑 AI 结果；
* 提交审核；
* 标记跳过；
* 查看原始页面。

# 十三、AI 提取结果页面

## 13.1 页面路径

text id="1w17tx" /admin/ingestion/extractions

## 13.2 页面目标

集中查看 AI 提取是否准确，方便运营修正。

## 13.3 表格字段

| 字段 | 说明 |
| --- | --- |
| 工具名称 | AI 提取 name |
| 官网 | website |
| 是否 AI 工具 | is\_ai\_tool |
| 置信度 | confidence\_score |
| 分类建议 | categorySuggestions |
| 标签建议 | tagSuggestions |
| 模型 | provider/model |
| Token | input/output |
| 状态 | success / failed |
| 创建时间 | created\_at |
| 操作 | 查看 / 修正 / 重新提取 / 提交审核 |

## 13.4 编辑 AI 提取结果

编辑器分区：

1. 基础信息；
2. 分类标签；
3. 功能介绍；
4. 优缺点；
5. FAQ；
6. SEO；
7. GEO；
8. 风险标记。

# 十四、入库审核队列页面

## 14.1 页面目标

这是采集系统最重要的后台页面。

所有自动采集、手动采集、投稿、付费提交都要在这里审核。

## 14.2 页面路径

text id="6akd0b" /admin/ingestion/reviews

## 14.3 表格字段

| 字段 | 说明 |
| --- | --- |
| 工具名称 | extracted\_data.name |
| 官网 | extracted\_data.website |
| 来源 | source\_type |
| 置信度 | confidence\_score |
| 去重状态 | duplicate\_status |
| 风险状态 | risk\_status |
| 是否付费 | payment\_submission |
| 审核状态 | review\_status |
| 创建时间 | created\_at |
| 操作 | 审核 / 通过 / 驳回 / 合并 |

## 14.4 筛选条件

* 审核状态；
* 来源类型；
* 置信度；
* 去重状态；
* 风险状态；
* 是否付费；
* 关键词；
* 创建时间。

## 14.5 优先级排序

默认排序：

text id="rwhmse" 付费提交 ↓ 高置信度 ↓ 低风险 ↓ 创建时间

# 十五、入库审核详情页

## 15.1 页面路径

text id="oxk0r6" /admin/ingestion/reviews/:id

## 15.2 页面布局建议

建议使用三栏布局：

text id="3me2ra" 左侧：来源与原始信息 中间：AI 提取后的工具草稿 右侧：审核操作与风险提示

## 15.3 左侧：来源信息

展示：

* 来源类型；
* 采集 URL；
* 来源网站；
* 投稿人；
* 是否付费；
* 支付状态；
* 原网页标题；
* 原网页描述；
* 原始正文摘要；
* 原网页链接。

## 15.4 中间：工具草稿编辑

可编辑字段：

* 工具名称；
* slug；
* 官网；
* Logo；
* 一句话简介；
* 分类；
* 标签；
* 是否免费；
* 定价类型；
* 是否支持中文；
* 是否需要科学上网；
* 是否开源；
* 平台；
* 模型；
* 目标用户；
* 使用场景；
* what\_is；
* features；
* pros；
* cons；
* pricing\_summary；
* FAQ；
* SEO Title；
* SEO Description；
* GEO 摘要；
* answer\_snippet。

## 15.5 右侧：审核辅助信息

展示：

### AI 置信度

text id="cz7x41" confidence\_score

### 去重检测

* unique；
* possible\_duplicate；
* duplicate；
* update\_existing。

如疑似重复，展示匹配工具：

* 工具名称；
* slug；
* 官网；
* 相似度；
* 查看已有工具；
* 合并按钮。

### 风险检测

* risk\_level；
* risk\_flags；
* risk\_reason。

### 审核备注

textarea。

## 15.6 审核操作

按钮：

| 操作 | 说明 |
| --- | --- |
| 通过并创建草稿 | 创建 tools，status=draft |
| 通过并发布 | 创建 tools，status=published |
| 驳回 | 填写驳回原因 |
| 合并到已有工具 | 选择已有工具 |
| 标记重复 | 不创建新工具 |
| 标记风险 | 风险队列 |
| 需要修改 | 返回编辑状态 |
| 暂存 | 保存修改但不审核 |

## 15.7 发布前强校验

通过前必须校验：

* 工具名称不为空；
* 官网不为空；
* slug 不重复；
* 至少选择一个分类；
* 至少选择一个标签；
* 简介不为空；
* SEO Title 不为空；
* SEO Description 不为空；
* 高风险内容不得直接发布；
* duplicate 状态不得直接创建新工具。

# 十六、用户投稿审核页面

## 16.1 页面路径

text id="epyuk0" /admin/submissions/tools

## 16.2 表格字段

| 字段 | 说明 |
| --- | --- |
| 工具名称 | tool\_name |
| 官网 | website |
| 提交人 | submitter\_name |
| 邮箱 | submitter\_email |
| 是否推广意向 | promotion\_intent |
| 支付状态 | payment\_status |
| 投稿状态 | status |
| 创建时间 | created\_at |
| 操作 | 查看 / 创建采集任务 / 标记需付款 / 驳回 |

## 16.3 投稿详情页

展示：

* 用户填写内容；
* 系统抓取任务；
* AI 提取结果；
* 入库审核记录；
* 支付记录；
* 审核备注。

## 16.4 投稿处理动作

* 创建采集任务；
* 转入入库审核；
* 标记为需要支付；
* 标记已联系；
* 驳回；
* 审核通过；
* 查看创建后的工具。

# 十七、付费提交审核页面

## 17.1 页面路径

text id="9a3za3" /admin/payment-submissions

## 17.2 页面目标

管理付费加急审核、付费收录、赞助工具。

## 17.3 表格字段

| 字段 | 说明 |
| --- | --- |
| 工具名称 | 来自 submission/tool |
| 套餐类型 | package\_type |
| 金额 | amount |
| 支付状态 | payment\_status |
| 支付渠道 | payment\_provider |
| 订单号 | payment\_order\_no |
| 审核优先级 | review\_priority |
| 支付时间 | paid\_at |
| 操作 | 标记已支付 / 创建优先审核 / 查看 |

## 17.4 MVP 阶段操作

MVP 暂不接真实支付时，后台支持：

* 创建付费提交；
* 手动标记已支付；
* 进入优先审核；
* 记录订单号；
* 备注付款方式。

## 17.5 注意事项

付费提交必须显示提示：

text id="okdiqk" 付费只代表优先审核，不保证一定收录或推荐。

# 十八、AI 模型配置页面

## 18.1 页面路径

text id="1uislx" /admin/settings/ai-models

或者：

text id="y1mn7s" /admin/ingestion/ai-models

建议放在采集中心下，同时系统设置里也可入口。

## 18.2 页面权限

仅：

text id="fj8plu" super\_admin

可访问。

## 18.3 表格字段

| 字段 | 说明 |
| --- | --- |
| Provider | openai / deepseek / qwen |
| Model | 模型名称 |
| Base URL | API 地址 |
| API Key | 脱敏显示 |
| 用途 | purpose |
| 优先级 | priority |
| 是否启用 | enabled |
| 每日上限 | daily\_limit |
| 今日已用 | used\_today |
| 超时 | timeout\_seconds |
| 操作 | 编辑 / 禁用 / 测试 |

## 18.4 新增配置表单

字段：

| 字段 | 类型 |
| --- | --- |
| provider | select |
| model | input |
| baseUrl | input |
| apiKey | password |
| purpose | select |
| priority | number |
| enabled | switch |
| dailyLimit | number |
| timeoutSeconds | number |
| maxTokens | number |
| temperature | number |

## 18.5 API Key 显示规则

只显示：

text id="eacugf" sk-\*\*\*\*abcd

禁止：

* 显示完整 key；
* 复制完整 key；
* 从接口返回完整 key。

## 18.6 模型测试

测试按钮：

* 输入测试 prompt；
* 点击测试；
* 显示响应时间；
* 显示是否成功；
* 显示截断后的返回内容；
* 记录 ai\_usage\_logs。

# 十九、外链检测页面

## 19.1 页面路径

text id="vhiu25" /admin/link-check

## 19.2 页面目标

发现官网失效、跳转异常、访问失败的工具。

## 19.3 页面模块

### 失效工具列表

字段：

| 字段 | 说明 |
| --- | --- |
| 工具名称 | name |
| 官网 | website |
| 最近状态码 | status\_code |
| 是否可访问 | is\_available |
| 响应时间 | response\_time\_ms |
| 最近检测时间 | checked\_at |
| 操作 | 重新检测 / 编辑工具 / 下架 |

### 批量检测

支持：

* 检测 Top100；
* 检测某分类；
* 检测全部 published 工具；
* 检测指定工具。

## 19.4 工具状态建议

| 检测结果 | 建议 |
| --- | --- |
| 200 | 正常 |
| 301/302 | 记录 final\_url，必要时更新官网 |
| 404 | 标记失效 |
| 500 | 稍后重试 |
| timeout | 标记异常 |
| domain error | 高风险，需人工检查 |

# 二十、队列监控页面

## 20.1 页面路径

text id="748t3e" /admin/queues

## 20.2 页面目标

帮助管理员查看 BullMQ 是否堆积或失败。

## 20.3 队列卡片

每个队列显示：

* waiting；
* active；
* completed；
* failed；
* delayed；
* paused 状态。

队列包括：

text id="y9tdnb" crawl\_queue extract\_queue review\_queue sync\_queue link\_check\_queue

## 20.4 队列任务列表

字段：

| 字段 | 说明 |
| --- | --- |
| Queue | 队列名 |
| Job ID | job\_id |
| Job Type | job\_type |
| 关联对象 | related\_entity |
| 状态 | status |
| 尝试次数 | attempts\_made |
| 错误信息 | error\_message |
| 开始时间 | started\_at |
| 完成时间 | completed\_at |
| 操作 | 重试 / 查看 / 清理 |

# 二十一、采集日志页面

## 21.1 页面路径

text id="7l60nx" /admin/ingestion/logs

## 21.2 表格字段

| 字段 | 说明 |
| --- | --- |
| 时间 | created\_at |
| 等级 | level |
| 任务 | task\_id |
| 来源 | source\_id |
| 消息 | message |
| 详情 | detail |
| 操作 | 查看任务 |

## 21.3 筛选条件

* 日志等级；
* 任务 ID；
* 来源；
* 关键词；
* 时间范围。

# 二十二、工具管理页面补充

## 22.1 工具列表新增字段

原工具列表增加：

| 字段 | 说明 |
| --- | --- |
| 来源 | source\_type |
| 数据质量分 | data\_quality\_score |
| 最近采集 | last\_crawled\_at |
| 最近检测 | last\_link\_checked\_at |
| 链接状态 | link\_status |
| 入库审核 | ingestion\_review\_id |

## 22.2 工具列表新增筛选

* 来源；
* 数据质量分；
* 是否失效链接；
* 最近采集时间；
* 是否投稿来源；
* 是否付费提交来源。

## 22.3 工具详情后台新增信息

新增“来源信息”Tab：

展示：

* source\_type；
* source\_url；
* submission\_id；
* ingestion\_review\_id；
* last\_crawled\_at；
* last\_content\_checked\_at；
* data\_quality\_score；
* 创建来源；
* 审核记录。

# 二十三、采集中心交互状态

## 23.1 Loading 状态

必须明确展示：

* 采集中；
* AI 提取中；
* 去重检测中；
* 风险检测中；
* 等待审核；
* 同步搜索中；
* 更新 Sitemap 中；
* 更新 llms.txt 中。

## 23.2 Empty 状态

不同页面空状态提示：

| 页面 | 空状态 |
| --- | --- |
| 采集任务 | 暂无采集任务，可以先尝试单个 URL 采集 |
| 审核队列 | 暂无待审核内容 |
| 投稿审核 | 暂无用户投稿 |
| 付费提交 | 暂无付费提交 |
| AI 模型配置 | 请先配置一个可用的大模型 API Key |

## 23.3 Error 状态

错误要给出可操作建议：

* URL 无效；
* 抓取失败；
* AI 模型未配置；
* API Key 无效；
* 任务失败；
* 队列异常；
* 权限不足。

# 二十四、后台操作日志要求

采集中心以下操作必须写入 admin\_logs：

text id="5pzxg7" crawl\_source\_create crawl\_source\_update crawl\_source\_disable crawl\_task\_create crawl\_task\_retry crawl\_task\_cancel ai\_extraction\_update ai\_model\_config\_create ai\_model\_config\_update ai\_model\_config\_disable ingestion\_review\_approve ingestion\_review\_reject ingestion\_review\_merge tool\_submission\_status\_update payment\_submission\_mark\_paid link\_check\_run queue\_job\_retry

# 二十五、MVP 后台新增页面清单

MVP 必须完成：

text id="ukmn5k" 采集 Dashboard 单个 URL 采集 批量 URL 采集 采集任务列表 采集任务详情 AI 提取结果查看 入库审核队列 入库审核详情 用户投稿审核 AI 模型配置 采集日志

# 二十六、V1.1 后台新增页面清单

V1.1 完成：

text id="llc76z" 采集源管理 付费提交审核 外链检测 队列监控 批量 CSV 采集 采集源测试 自动采集运行记录

# 二十七、后台验收标准 V1.2

后台 V1.2 通过标准：

* 管理员能看到采集中心；
* 管理员能配置 AI 模型；
* API Key 不明文显示；
* 管理员能提交单个 URL 采集；
* 管理员能批量提交 URL；
* 能看到采集任务状态；
* 能看到 AI 提取结果；
* 能编辑 AI 提取结果；
* 能把采集结果提交审核；
* 审核员能查看入库审核详情；
* 审核员能通过并创建工具；
* 审核员能驳回；
* 审核员能合并到已有工具；
* 用户投稿能在后台看到；
* 付费提交有预留管理；
* 工具列表能看到来源；
* 失效链接可检测；
* 队列状态可查看；
* 所有关键操作写入日志；
* 审核通过后工具能进入工具库；
* 发布后搜索、Sitemap、llms.txt 能同步。

# 二十八、最终结论

V1.2 后台的核心变化是新增了：

采集中心 + 入库审核中心 + AI 模型配置中心

后台从“内容录入工具”升级为：

AI 工具数据生产和审核系统。

完整链路是：

text id="gy1703" 发现工具 ↓ 单个/批量/自动采集 ↓ AI 提取 ↓ 去重和风险检测 ↓ 审核 ↓ 创建工具 ↓ 同步搜索和 SEO/GEO

这套后台能明显提升运营效率，降低人工录入成本，同时通过审核机制保证内容质量。

# 二十九、版本记录

| 版本 | 日期 | 说明 |
| --- | --- | --- |
| V1.0 | 2026-06-17 | 完成基础后台管理系统设计 |
| V1.1 | 2026-06-17 | 增加 GEO/AEO、AI 问题库、GEO 页面、llms.txt、Typesense 搜索管理 |
| V1.2 | 2026-06-17 | 增加采集中心、AI 提取、入库审核、投稿审核、付费提交、AI 模型配置、外链检测和队列监控 |