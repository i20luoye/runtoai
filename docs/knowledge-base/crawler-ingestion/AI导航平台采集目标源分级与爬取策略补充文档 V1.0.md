# AI导航平台采集目标源分级与爬取策略补充文档 V1.0

# 一、文档信息

| 项目 | 内容 |
| --- | --- |
| 文档名称 | 采集目标源分级与爬取策略补充文档 |
| 所属文档 | 23《工具采集、自动爬取与入库系统设计文档》 |
| 项目名称 | AI导航平台 |
| 当前版本 | V1.0 |
| 更新时间 | 2026-06-17 |
| 适用对象 | 后端、爬虫开发、运营、审核、数据采集、AI 信息提取 |
| 核心目标 | 明确哪些网站适合采集、如何采集、采集后如何入库与审核 |

# 二、核心原则

本平台采集系统不能只写“从竞品网站爬取”，必须明确目标源、采集方式、频率和风险等级。

采集目标源分为五类：

1. AI 导航站；
2. AI 工具榜单站；
3. AI 新闻资讯站；
4. AI 模型 / 开源 / 研究平台；
5. 官方 API / 官方目录 / 官方发布源。

采集策略不是所有网站都每天全量爬。

正确策略是：

能用 API 的优先 API
能用 RSS 的优先 RSS
能用 Sitemap 的优先 Sitemap
能用列表页的只抓列表页
详情信息优先回源到工具官网
敏感来源只做人工参考

# 三、用户提供的重点采集源

## 3.1 AI-BOT

https://ai-bot.cn/

定位：

中文 AI 工具导航站。

适合采集：

* 工具名称；
* 工具分类；
* 工具简介；
* 工具官网链接；
* 中文标签；
* 热门工具；
* 新增工具。

建议策略：

| 项目 | 策略 |
| --- | --- |
| 采集等级 | A |
| 采集方式 | 列表页 + 分类页 + 工具详情页 |
| 频率 | 每日增量 |
| 是否自动入库 | 不直接入库，生成草稿 |
| 是否需要人工审核 | 是 |
| 重点价值 | 中文工具分类和本土化标签参考 |

注意：

不能直接复制对方正文内容，只能提取结构化线索，然后回源到工具官网重新整理。

## 3.2 Toolify

https://www.toolify.ai/

定位：

大型国际 AI 工具目录。

适合采集：

* 海外 AI 工具；
* 工具分类；
* 访问趋势；
* 价格信息参考；
* 工具官网；
* 替代品线索。

建议策略：

| 项目 | 策略 |
| --- | --- |
| 采集等级 | A |
| 采集方式 | 分类页 + 搜索结果页 + 工具详情页 |
| 频率 | 每日增量 / 每周全量抽样 |
| 是否自动入库 | 否 |
| 是否需要人工审核 | 是 |
| 重点价值 | 国际工具覆盖广，适合发现新工具 |

注意：

Toolify 数据量较大，建议先采集分类和 URL，不要一开始全量深爬。

## 3.3 There’s An AI For That

https://theresanaiforthat.com/

定位：

全球知名 AI 工具目录。

适合采集：

* 新工具发现；
* 任务型分类；
* 工具用途；
* 替代品；
* 用户搜索意图；
* AI 工具趋势。

建议策略：

| 项目 | 策略 |
| --- | --- |
| 采集等级 | A |
| 采集方式 | 新增工具页 + 分类页 + 工具页 |
| 频率 | 每日增量 |
| 是否自动入库 | 否 |
| 是否需要人工审核 | 是 |
| 重点价值 | 任务型分类和长尾场景非常适合 GEO 页面选题 |

特别说明：

这个站很适合反推 GEO 问题库。

例如：

* AI tools for video editing；
* AI tools for teachers；
* AI tools for ecommerce；
* AI tools for coding。

这些可以转成中文 GEO 页面：

适合老师的 AI 工具有哪些？
适合电商运营的 AI 工具有哪些？
适合剪辑视频的 AI 工具有哪些？

## 3.4 AIHub

https://www.aihub.cn/

定位：

中文 AI 工具与资源平台。

适合采集：

* 国产 AI 工具；
* 中文简介；
* 分类结构；
* AI 资讯；
* 工具官网；
* 中文用户使用场景。

建议策略：

| 项目 | 策略 |
| --- | --- |
| 采集等级 | A |
| 采集方式 | 分类页 + 工具详情页 + 资讯页 |
| 频率 | 每日增量 |
| 是否自动入库 | 否 |
| 是否需要人工审核 | 是 |
| 重点价值 | 国产工具、中文站点、国内用户场景 |

## 3.5 AITop100

https://www.aitop100.cn/

定位：

AI 工具排行榜 / 中文 AI 工具站。

适合采集：

* 榜单工具；
* 热门工具；
* 分类工具；
* 国产工具；
* 新工具。

建议策略：

| 项目 | 策略 |
| --- | --- |
| 采集等级 | B |
| 采集方式 | 榜单页 + 分类页 |
| 频率 | 每周 |
| 是否自动入库 | 否 |
| 是否需要人工审核 | 是 |
| 重点价值 | 榜单参考和中文热门工具参考 |

## 3.6 AIXZD

https://aixzd.com/

定位：

中文 AI 工具导航。

适合采集：

* 分类体系；
* 工具收录；
* 国产工具；
* AI 场景；
* 中文简介。

建议策略：

| 项目 | 策略 |
| --- | --- |
| 采集等级 | A |
| 采集方式 | 分类页 + 工具详情页 |
| 频率 | 每日增量 / 每周校验 |
| 是否自动入库 | 否 |
| 是否需要人工审核 | 是 |
| 重点价值 | 中文 AI 导航结构参考 |

## 3.7 TopAI.tools

https://topai.tools/

定位：

海外 AI 工具目录。

适合采集：

* 海外工具；
* 分类；
* 工具简介；
* 价格信息；
* 工具官网；
* 替代品线索。

建议策略：

| 项目 | 策略 |
| --- | --- |
| 采集等级 | A |
| 采集方式 | 列表页 + 分类页 + 工具页 |
| 频率 | 每日增量 |
| 是否自动入库 | 否 |
| 是否需要人工审核 | 是 |
| 重点价值 | 海外工具覆盖和英文分类参考 |

## 3.8 发现 AI

https://www.faxianai.com/

定位：

中文 AI 工具导航 / AI 资源发现站。

适合采集：

* 中文 AI 工具；
* 国产工具；
* 分类；
* 工具官网；
* 中文简介。

建议策略：

| 项目 | 策略 |
| --- | --- |
| 采集等级 | B |
| 采集方式 | 分类页 + 新增页 |
| 频率 | 每周 |
| 是否自动入库 | 否 |
| 是否需要人工审核 | 是 |
| 重点价值 | 中文工具补充源 |

## 3.9 Futurepedia

https://www.futurepedia.io/

定位：

海外 AI 工具目录和 AI 资源平台。

适合采集：

* 国际 AI 工具；
* 工具分类；
* 新工具；
* 热门工具；
* 使用场景；
* 工具标签；
* 定价信息。

建议策略：

| 项目 | 策略 |
| --- | --- |
| 采集等级 | A |
| 采集方式 | 分类页 + 工具页 + 新增页 |
| 频率 | 每日增量 / 每周抽样更新 |
| 是否自动入库 | 否 |
| 是否需要人工审核 | 是 |
| 重点价值 | 国际工具发现和分类参考 |

## 3.10 FutureTools

https://futuretools.io/

定位：

AI 工具发现站。

适合采集：

* 新工具；
* 分类；
* 标签；
* 工具官网；
* 热门工具。

建议策略：

| 项目 | 策略 |
| --- | --- |
| 采集等级 | A |
| 采集方式 | 新增工具页 + 分类页 |
| 频率 | 每日增量 |
| 是否自动入库 | 否 |
| 是否需要人工审核 | 是 |
| 重点价值 | 新工具发现 |

## 3.11 AIBase

https://www.aibase.com/zh

定位：

AI 资讯、AI 产品库、GEO 相关内容平台。

适合采集：

* AI 新闻；
* 新工具；
* 热门工具；
* AI 产品更新；
* GEO 方向参考；
* 中文资讯。

建议策略：

| 项目 | 策略 |
| --- | --- |
| 采集等级 | A |
| 采集方式 | 资讯页 + 工具页 + GEO 相关页面 |
| 频率 | 每日 |
| 是否自动入库 | 不直接发布 |
| 是否需要人工审核 | 是 |
| 重点价值 | AI 新闻、工具动态、GEO 方向参考 |

注意：

资讯不能直接搬运，需要：

* 保留来源；
* 改写摘要；
* 关联工具；
* 提炼用户价值；
* 进入审核后发布。

## 3.12 Hugging Face

https://huggingface.co/

定位：

AI 模型、数据集、Spaces、开源 AI 应用平台。

适合采集：

* AI 模型；
* AI Spaces；
* 开源工具；
* Demo 应用；
* 热门模型；
* 研究相关工具；
* 开发者工具。

建议策略：

| 项目 | 策略 |
| --- | --- |
| 采集等级 | S |
| 采集方式 | 优先 API，其次页面 |
| 频率 | 每日 / 每周 |
| 是否自动入库 | 可生成草稿 |
| 是否需要人工审核 | 是 |
| 重点价值 | 模型、开源工具、Spaces、开发者生态 |

采集方向：

Models
Datasets
Spaces
Papers
Organizations
Trending

特别适合生成这些分类：

* AI 模型；
* 开源 AI 工具；
* AI Demo；
* AI 图像模型；
* AI 语音模型；
* AI 多模态模型；
* AI 开发者工具。

# 四、采集源分级策略

## 4.1 S 级：官方 / 开放数据源

这类来源优先级最高。

特点：

* 数据结构清晰；
* 稳定性较高；
* 通常有 API；
* 更适合自动化；
* 法律和技术风险较低。

建议来源：

| 来源 | 类型 | 采集方式 | 价值 |
| --- | --- | --- | --- |
| Hugging Face | 模型 / Spaces | API 优先 | 模型、开源 AI 应用 |
| GitHub | 开源项目 | API 优先 | 开源 AI 工具 |
| Product Hunt | 新产品 | API 优先 | 新工具发现 |
| arXiv | AI 论文 | API 优先 | 研究趋势 |
| Semantic Scholar | 论文 / 学术图谱 | API 优先 | 研究趋势 |
| 官方博客 | 官方发布 | RSS / Sitemap | 新模型、新产品 |
| 工具官网 | 第一手资料 | 页面采集 | 最准确信息 |

## 4.2 A 级：重点 AI 工具目录

特点：

* 工具覆盖广；
* 适合发现新工具；
* 适合参考分类和标签；
* 不建议直接复制详情内容。

来源：

| 来源 | 用途 |
| --- | --- |
| ai-bot.cn | 中文工具发现 |
| Toolify | 海外工具发现 |
| There’s An AI For That | 场景型工具发现 |
| AIHub | 中文工具与资讯 |
| AIXZD | 中文导航结构参考 |
| TopAI.tools | 海外工具补充 |
| Futurepedia | 国际工具目录 |
| FutureTools | 新工具发现 |
| AIBase | AI 资讯与工具动态 |

策略：

只把它们作为“发现工具”的来源
不要把它们作为“正文内容”的唯一来源
详情内容尽量回到工具官网重新采集

## 4.3 B 级：中文补充来源

特点：

* 可补充中文工具；
* 更新频率可能不稳定；
* 适合每周采集；
* 需要较强去重。

来源：

| 来源 | 用途 |
| --- | --- |
| AITop100 | 榜单参考 |
| 发现 AI | 中文工具补充 |
| 其他中文导航站 | 长尾工具补充 |

## 4.4 C 级：低频人工参考来源

特点：

* 不适合自动大规模爬取；
* 可由运营手动参考；
* 只在缺数据时使用。

来源：

* 社交媒体帖子；
* 小红书笔记；
* B站视频；
* YouTube 视频；
* 个人博客；
* 微信公众号；
* Reddit 讨论；
* Hacker News 讨论。

策略：

不做自动爬取
只做人工发现和人工录入

# 五、推荐新增采集源

除了用户提供的网站，建议新增以下来源。

## 5.1 Product Hunt

用途：

* 新 AI 产品发现；
* Startup 工具发现；
* 热门产品趋势；
* 产品发布时间。

采集方式：

API 优先

适合生成：

* 新工具草稿；
* 本周新 AI 工具；
* 海外 AI 新品榜；
* Product Hunt 热门 AI 工具。

## 5.2 GitHub

用途：

* 开源 AI 工具；
* AI Agent 项目；
* AI 编程工具；
* LLM 应用框架；
* 模型工具链；
* RAG 工具；
* 自动化工具。

采集方式：

GitHub REST API

推荐关键词：

ai tool
llm
agent
rag
chatbot
text-to-image
text-to-video
ai coding
openai
claude
gemini
deepseek

适合生成分类：

* AI 开源项目；
* AI Agent；
* AI 编程；
* RAG 工具；
* API 平台；
* 开发者工具。

## 5.3 Hugging Face

用途：

* 模型发现；
* Spaces 应用；
* 数据集；
* 开源 AI Demo；
* 研究趋势。

采集方式：

Hugging Face Hub API

适合生成页面：

* 热门 AI 模型；
* 开源 AI 模型；
* AI Demo 工具；
* 文生图模型；
* 语音模型；
* 多模态模型。

## 5.4 arXiv

用途：

* AI 研究趋势；
* 新模型论文；
* 新方法；
* 开源项目线索。

采集方式：

arXiv API

注意：

arXiv 更适合做“资讯和趋势”，不适合直接作为工具库主来源。

## 5.5 Semantic Scholar

用途：

* AI 论文搜索；
* 研究主题；
* 论文引用；
* 研究趋势；
* 新技术方向发现。

采集方式：

Semantic Scholar API

适合：

* 资讯；
* 专题；
* 技术趋势；
* AI 模型栏目。

## 5.6 官方博客和发布源

建议长期监控：

| 来源 | 用途 |
| --- | --- |
| OpenAI Blog | 模型与产品更新 |
| Anthropic News | Claude 更新 |
| Google AI Blog | Gemini 与研究 |
| DeepSeek 官方 | 国产模型动态 |
| 阿里云通义 | 通义模型更新 |
| 百度智能云 / 文心 | 文心模型更新 |
| 腾讯混元 / 元宝 | 国产 AI 动态 |
| 字节豆包 | 豆包模型与产品 |
| Stability AI | 图像模型 |
| Runway Blog | 视频工具 |
| Midjourney Announcements | 图像工具 |
| GitHub Blog | 开发者 AI 工具 |

采集方式：

RSS / Sitemap / 官方页面低频检测

# 六、采集源用途矩阵

| 来源 | 新工具发现 | 工具详情补充 | 分类参考 | 标签参考 | 新闻资讯 | GEO 选题 | 模型/开源 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| ai-bot.cn | 高 | 中 | 高 | 高 | 低 | 中 | 低 |
| Toolify | 高 | 中 | 高 | 高 | 低 | 高 | 低 |
| There’s An AI For That | 高 | 中 | 高 | 高 | 低 | 高 | 低 |
| AIHub | 高 | 中 | 高 | 中 | 中 | 中 | 低 |
| AITop100 | 中 | 低 | 中 | 中 | 低 | 中 | 低 |
| AIXZD | 高 | 中 | 高 | 高 | 低 | 中 | 低 |
| TopAI.tools | 高 | 中 | 高 | 高 | 低 | 高 | 低 |
| 发现 AI | 中 | 低 | 中 | 中 | 低 | 中 | 低 |
| Futurepedia | 高 | 中 | 高 | 高 | 低 | 高 | 低 |
| FutureTools | 高 | 中 | 高 | 中 | 低 | 高 | 低 |
| AIBase | 中 | 中 | 中 | 中 | 高 | 高 | 低 |
| Hugging Face | 高 | 高 | 中 | 高 | 中 | 高 | 高 |
| GitHub | 高 | 中 | 中 | 高 | 中 | 高 | 高 |
| Product Hunt | 高 | 中 | 中 | 中 | 中 | 高 | 低 |
| arXiv | 低 | 低 | 低 | 中 | 高 | 中 | 高 |
| Semantic Scholar | 低 | 低 | 低 | 中 | 高 | 中 | 高 |

# 七、不同来源的采集策略

## 7.1 AI 导航站采集策略

适用来源：

* ai-bot.cn；
* Toolify；
* There’s An AI For That；
* AIHub；
* AIXZD；
* TopAI.tools；
* Futurepedia；
* FutureTools；
* 发现 AI；
* AITop100。

采集流程：

抓取分类页
↓
提取工具名称和官网
↓
检查是否已存在
↓
抓取工具官网
↓
AI 提取结构化信息
↓
生成工具草稿
↓
人工审核

关键原则：

导航站用于发现工具
工具官网用于生成详情

## 7.2 AI 新闻站采集策略

适用来源：

* AIBase；
* 官方博客；
* 行业媒体。

采集流程：

抓取资讯列表
↓
提取标题、摘要、来源
↓
识别是否提到新工具
↓
如果是新工具，进入工具采集流程
↓
如果是资讯，生成资讯草稿
↓
人工审核后发布

重点：

* 不复制全文；
* 保留来源；
* 关联工具；
* 改写摘要；
* 提炼影响。

## 7.3 Hugging Face 采集策略

采集对象：

Models
Datasets
Spaces
Papers
Organizations

优先采集：

* Trending Models；
* Trending Spaces；
* 高下载模型；
* 高点赞 Spaces；
* 最近更新的 AI Demo；
* 与热门分类相关的模型。

处理方式：

Hugging Face Item
↓
判断是模型 / Space / 数据集
↓
AI 生成结构化简介
↓
映射到分类和标签
↓
如适合作为工具，生成工具草稿
↓
如适合作为模型，进入 AI 模型栏目

建议新增分类：

AI模型
AI开源项目
AI Demo
AI开发者工具

## 7.4 GitHub 采集策略

采集对象：

* Repository；
* Topics；
* README；
* Stars；
* License；
* Latest release；
* Updated time。

关键词：

llm
ai-agent
rag
chatbot
ai-tool
text-to-image
text-to-video
openai
claude
gemini
deepseek
cursor
automation

处理方式：

GitHub Repository
↓
读取名称、描述、README、stars、topics
↓
判断是否 AI 工具
↓
AI 结构化整理
↓
生成开源工具草稿
↓
人工审核

适合字段：

* 是否开源；
* GitHub Stars；
* License；
* 最近更新时间；
* 安装方式；
* README 摘要；
* 适合开发者还是普通用户。

## 7.5 Product Hunt 采集策略

采集对象：

* 新产品；
* AI 相关 Topic；
* 热门产品；
* Launch 日期；
* Product tagline；
* 官网链接。

处理方式：

Product Hunt Product
↓
判断是否 AI 工具
↓
提取官网
↓
回源工具官网
↓
AI 提取工具信息
↓
生成草稿

适合生成：

* 本周新 AI 工具；
* 海外新工具；
* Product Hunt 热门 AI 工具专题。

# 八、采集频率建议

## 8.1 每日采集

| 来源 | 说明 |
| --- | --- |
| AIBase | 资讯和新工具 |
| Toolify | 新工具 |
| There’s An AI For That | 新工具和场景 |
| FutureTools | 新工具 |
| Product Hunt | 新产品 |
| Hugging Face Trending | 模型和 Spaces |
| GitHub Trending / Search | 开源项目 |

## 8.2 每周采集

| 来源 | 说明 |
| --- | --- |
| ai-bot.cn | 中文工具更新 |
| AIHub | 中文工具和资讯 |
| AIXZD | 中文工具更新 |
| TopAI.tools | 海外工具补充 |
| Futurepedia | 海外工具补充 |
| AITop100 | 榜单参考 |
| 发现 AI | 中文补充 |
| 官方博客 | 产品动态 |

## 8.3 每月采集 / 校验

| 目标 | 说明 |
| --- | --- |
| Top100 已收录工具 | 核验价格、功能、可用性 |
| 高流量分类页 | 补充新工具 |
| 高流量 GEO 页面 | 更新推荐工具 |
| 替代品页 | 检查替代工具是否过时 |
| 对比页 | 检查功能和价格变化 |

# 九、采集优先级设计

## 9.1 第一阶段：MVP

优先实现：

1. 手动单个 URL 采集；
2. 手动批量 URL 采集；
3. ai-bot.cn；
4. Toolify；
5. There’s An AI For That；
6. AIBase；
7. Hugging Face；
8. GitHub；
9. 入库审核队列。

MVP 不建议一开始对所有站点做复杂爬虫。

## 9.2 第二阶段：V1.1

增加：

1. Futurepedia；
2. FutureTools；
3. TopAI.tools；
4. AIHub；
5. AIXZD；
6. Product Hunt；
7. 自动定时采集；
8. BullMQ 队列；
9. 自动去重；
10. 自动生成草稿。

## 9.3 第三阶段：V2

增加：

1. 付费提交自动处理；
2. 投稿方后台；
3. GEO 监测；
4. 自动更新已有工具；
5. 竞品新增工具监控；
6. 模型趋势栏目；
7. 开源工具趋势栏目；
8. AI 研究趋势栏目。

# 十、采集源后台配置字段

后台“采集源管理”需要支持以下字段：

| 字段 | 说明 |
| --- | --- |
| name | 来源名称 |
| base\_url | 网站 URL |
| source\_type | directory / news / api / official / github / huggingface |
| crawl\_method | html / sitemap / rss / api |
| priority | 优先级 |
| frequency | daily / weekly / monthly |
| enabled | 是否启用 |
| respect\_robots | 是否遵守 robots |
| rate\_limit | 请求频率限制 |
| max\_pages\_per\_run | 每次最大页数 |
| parse\_strategy | 解析策略 |
| requires\_api\_key | 是否需要 API Key |
| api\_config\_id | API 配置 |
| last\_crawled\_at | 最近采集时间 |
| last\_success\_at | 最近成功时间 |
| failure\_count | 失败次数 |
| note | 备注 |

# 十一、采集结果入库规则

采集结果不能直接发布。

所有来源统一进入：

采集任务
↓
AI 提取结果
↓
去重检测
↓
入库审核
↓
工具草稿
↓
发布

只有满足极高可信度条件时，才允许自动创建草稿。

不允许自动公开发布，除非未来设置白名单。

# 十二、从竞品采集时必须避免的问题

禁止：

1. 复制对方正文；
2. 复制对方图片并冒充自有；
3. 高频请求；
4. 绕过登录；
5. 绕过反爬；
6. 抓取对方禁止抓取页面；
7. 直接批量搬运对方页面结构；
8. 不经审核直接发布；
9. 不保留来源；
10. 不回源工具官网核验。

允许：

1. 发现工具名称；
2. 获取工具官网链接；
3. 参考分类；
4. 参考标签；
5. 记录来源；
6. 生成自己的原创摘要；
7. 回源官网提取信息；
8. 人工审核后发布。

# 十三、采集系统最佳实践

最推荐的数据流：

竞品导航站 / Product Hunt / GitHub / Hugging Face
↓
发现候选工具 URL
↓
去重
↓
回源工具官网
↓
抓取官网公开信息
↓
AI 提取结构化字段
↓
人工审核
↓
发布到工具库

不要走：

直接复制竞品工具详情页
↓
直接发布到本站

# 十四、需要加入数据库的采集源初始化数据

建议初始写入 crawl\_sources：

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

# 十五、最终结论

采集源应该分为两条主线。

第一条：

AI 导航站
↓
发现工具
↓
回源官网
↓
AI 结构化
↓
人工审核

第二条：

官方 API / 开源平台 / 模型平台
↓
获取结构化数据
↓
AI 分类和摘要
↓
生成工具 / 模型 / 资讯草稿
↓
人工审核

平台不要只依赖竞品导航站。

更好的长期策略是：

竞品站发现工具
+
官方源核验信息
+
API 平台发现趋势
+
用户投稿补充新工具
+
付费提交补充商业工具
+
搜索日志反推用户需求

这样 AI 导航平台才能形成自己的数据资产，而不是单纯跟在别的导航站后面复制。