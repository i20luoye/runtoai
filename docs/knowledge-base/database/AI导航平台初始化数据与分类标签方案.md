# AI导航平台初始化数据与分类标签方案 V1.0

# 一、文档信息

| 项目 | 内容 |
| --- | --- |
| 文档名称 | 初始化数据与分类标签方案 |
| 项目名称 | AI导航平台 |
| 当前版本 | V1.0 |
| 更新时间 | 2026-06-17 |
| 适用阶段 | MVP 数据初始化 |
| 适用对象 | 产品、运营、后端、数据库、SEO、GEO 内容运营 |
| 目标 | 建立首批可导入、可运营、可搜索、可做 SEO/GEO 的基础数据体系 |

# 二、文档目标

本文件用于定义 AI导航平台 MVP 阶段的初始化数据结构和内容标准。

主要解决以下问题：

1. 首批分类怎么设计；
2. 首批标签怎么设计；
3. 工具数据字段怎么整理；
4. AI 问题库怎么整理；
5. GEO 页面怎么规划；
6. 榜单怎么初始化；
7. 专题怎么初始化；
8. CSV 导入文件怎么准备；
9. 数据质量怎么审核；
10. 哪些内容必须先上线。

本项目不是简单导入一批网址，而是要从一开始就建立：

工具库 + 分类库 + 标签库 + 问题库 + GEO 页面库 + SEO 页面库

# 三、初始化数据总览

MVP 上线前建议准备：

| 数据类型 | 最低数量 | 推荐数量 | 说明 |
| --- | --- | --- | --- |
| 一级分类 | 20 | 30 | 构建导航主结构 |
| 二级分类 | 50 | 100 | 提升浏览和 SEO |
| 标签 | 100 | 300 | 支持筛选和长尾页 |
| AI 工具 | 500 | 1000 | 上线内容基础 |
| 工具 FAQ | 300 | 1000 | 支持 GEO/AEO |
| AI 问题 | 100 | 300 | GEO 选题基础 |
| GEO 页面 | 30 | 100 | 首批 AI 可理解页面 |
| 榜单 | 5 | 10 | 首页和 SEO 入口 |
| 专题 | 10 | 30 | 内容运营与 SEO |
| 资讯 | 50 | 100 | 保持更新感 |

# 四、分类体系设计原则

分类不是越多越好，而是要满足：

1. 用户能快速理解；
2. 工具能准确归类；
3. 页面适合 SEO；
4. 后续能扩展；
5. 分类之间不严重重叠；
6. 每个分类都能生成独立页面；
7. 每个分类都能写出介绍、选择建议和 FAQ。

# 五、一级分类方案

MVP 推荐 30 个一级分类。

| 分类名称 | Slug | 说明 | 优先级 |
| --- | --- | --- | --- |
| AI聊天 | ai-chat | ChatGPT、Claude、Kimi、豆包等聊天机器人 | P0 |
| AI写作 | ai-writing | 文案、文章、小说、脚本生成 | P0 |
| AI绘画 | ai-image | AI 生图、插画、海报、艺术图 | P0 |
| AI视频 | ai-video | 视频生成、视频编辑、文生视频 | P0 |
| AI编程 | ai-code | 编程助手、代码补全、Agent IDE | P0 |
| AI办公 | ai-office | 办公效率、文档处理、会议总结 | P0 |
| AI PPT | ai-ppt | PPT 生成、演示文稿设计 | P0 |
| AI搜索 | ai-search | AI 搜索、答案引擎、研究助手 | P0 |
| AI Agent | ai-agent | 智能代理、任务自动化 Agent | P0 |
| AI自动化 | ai-automation | 工作流、自动化、RPA、n8n 类工具 | P0 |
| AI设计 | ai-design | 平面设计、UI、Logo、视觉生成 | P0 |
| AI电商 | ai-ecommerce | 商品图、标题、详情页、客服、选品 | P0 |
| AI营销 | ai-marketing | 广告、SEO、投放、增长工具 | P0 |
| AI语音 | ai-voice | 语音合成、配音、声音克隆 | P0 |
| AI音乐 | ai-music | 音乐生成、作曲、伴奏、人声 | P1 |
| AI数字人 | ai-avatar | 虚拟人、数字人视频、口播工具 | P0 |
| AI翻译 | ai-translate | 文本翻译、字幕翻译、同传 | P1 |
| AI笔记 | ai-notes | 笔记、知识库、会议记录 | P1 |
| AI思维导图 | ai-mindmap | 思维导图、流程图、白板 | P1 |
| AI论文 | ai-paper | 论文写作、文献阅读、学术研究 | P1 |
| AI教育 | ai-education | 学习、题库、教学、课程生成 | P1 |
| AI法律 | ai-legal | 合同、法务、法规问答 | P2 |
| AI金融 | ai-finance | 财务分析、投研、量化、报表 | P2 |
| AI医疗 | ai-health | 医疗辅助、健康问答、医学资料 | P2 |
| AI开源项目 | ai-open-source | 开源模型、开源工具、GitHub 项目 | P1 |
| AI模型 | ai-models | 大模型、图像模型、语音模型 | P1 |
| API 平台 | api-platform | 模型 API、聚合 API、开发接口 | P1 |
| AI浏览器插件 | ai-browser-extensions | 浏览器插件、网页助手 | P1 |
| AI数据分析 | ai-data-analysis | 表格分析、BI、数据洞察 | P1 |
| AI安全 | ai-security | 安全检测、代码安全、内容安全 | P2 |

# 六、二级分类方案

## 6.1 AI聊天

| 二级分类 | Slug |
| --- | --- |
| 通用聊天机器人 | general-chatbots |
| 国产 AI 助手 | chinese-ai-assistants |
| 角色聊天 | character-chat |
| 企业知识库问答 | enterprise-qa |
| 多模型聚合聊天 | multi-model-chat |

## 6.2 AI写作

| 二级分类 | Slug |
| --- | --- |
| 文案写作 | copywriting |
| 小红书文案 | xiaohongshu-writing |
| 公众号写作 | wechat-writing |
| 小说写作 | novel-writing |
| 脚本写作 | script-writing |
| SEO 文章 | seo-writing |
| 邮件写作 | email-writing |

## 6.3 AI绘画

| 二级分类 | Slug |
| --- | --- |
| 文生图 | text-to-image |
| 图生图 | image-to-image |
| AI海报 | ai-poster |
| AI头像 | ai-avatar-image |
| AI商品图 | ai-product-image |
| AI修图 | ai-photo-editing |
| AI Logo | ai-logo |
| AI插画 | ai-illustration |

## 6.4 AI视频

| 二级分类 | Slug |
| --- | --- |
| 文生视频 | text-to-video |
| 图生视频 | image-to-video |
| 视频剪辑 | video-editing |
| 视频增强 | video-enhancement |
| AI数字人口播 | ai-avatar-video |
| AI字幕 | ai-subtitle |
| AI配音视频 | ai-voice-video |
| 短视频生成 | short-video-generation |

## 6.5 AI编程

| 二级分类 | Slug |
| --- | --- |
| AI IDE | ai-ide |
| 代码补全 | code-completion |
| 代码审查 | code-review |
| 代码生成 | code-generation |
| Debug 助手 | debug-assistant |
| Agent 编程 | agentic-coding |
| 低代码开发 | low-code |
| API 开发 | api-development |

## 6.6 AI办公

| 二级分类 | Slug |
| --- | --- |
| 文档总结 | document-summary |
| 会议记录 | meeting-notes |
| 表格处理 | spreadsheet-ai |
| 邮件助手 | email-assistant |
| 日程助手 | calendar-ai |
| PDF 工具 | pdf-ai |
| 知识库 | knowledge-base |

## 6.7 AI电商

| 二级分类 | Slug |
| --- | --- |
| 商品图生成 | product-image-generation |
| 商品标题优化 | product-title-optimization |
| 商品详情页 | product-detail-page |
| 电商客服 | ecommerce-customer-service |
| 选品分析 | product-research |
| 跨境电商 | cross-border-ecommerce |
| 广告素材 | ecommerce-ads |

# 七、标签体系设计原则

标签用于：

1. 工具筛选；
2. 工具详情展示；
3. SEO 标签页；
4. GEO 页面组合；
5. 搜索 facet；
6. 榜单筛选；
7. 用户理解工具特征。

标签不应只按功能分，也要按价格、平台、人群、场景、模型、地区、使用门槛拆分。

# 八、标签分类方案

## 8.1 价格标签

| 标签 | Slug | 说明 |
| --- | --- | --- |
| 免费 | free | 完全免费或有免费额度 |
| 付费 | paid | 主要为付费使用 |
| Freemium | freemium | 免费 + 付费升级 |
| 免费试用 | free-trial | 提供试用期 |
| 开源免费 | open-source-free | 开源且免费 |
| 按量计费 | pay-as-you-go | API 或用量计费 |

## 8.2 地区与可用性标签

| 标签 | Slug | 说明 |
| --- | --- | --- |
| 国产 | china | 中国公司或国内产品 |
| 海外 | overseas | 海外产品 |
| 支持中文 | chinese-support | 中文体验较好 |
| 无需科学上网 | no-vpn-needed | 国内可直接访问 |
| 需要科学上网 | vpn-needed | 国内访问可能受限 |
| 支持支付宝 | alipay | 支持支付宝支付 |
| 支持微信支付 | wechat-pay | 支持微信支付 |

## 8.3 平台标签

| 标签 | Slug |
| --- | --- |
| Web | web |
| iOS | ios |
| Android | android |
| Windows | windows |
| macOS | macos |
| Chrome 插件 | chrome-extension |
| API | api |
| Discord | discord |
| 微信小程序 | wechat-miniapp |
| 桌面端 | desktop |

## 8.4 模型标签

| 标签 | Slug |
| --- | --- |
| GPT | gpt |
| Claude | claude |
| Gemini | gemini |
| DeepSeek | deepseek |
| 通义千问 | qwen |
| 豆包 | doubao |
| Kimi | kimi |
| 文心一言 | wenxin |
| Midjourney | midjourney |
| Stable Diffusion | stable-diffusion |
| Flux | flux |
| Llama | llama |

## 8.5 功能标签

| 标签 | Slug |
| --- | --- |
| 文本生成 | text-generation |
| 图片生成 | image-generation |
| 视频生成 | video-generation |
| 语音合成 | text-to-speech |
| 语音识别 | speech-to-text |
| 数字人 | ai-avatar |
| 代码生成 | code-generation |
| 数据分析 | data-analysis |
| 搜索增强 | search-enhancement |
| 自动化工作流 | workflow-automation |
| 知识库问答 | knowledge-base-qa |
| PDF 总结 | pdf-summary |
| OCR | ocr |
| 字幕生成 | subtitle-generation |
| 图像编辑 | image-editing |
| 背景移除 | background-removal |

## 8.6 人群标签

| 标签 | Slug |
| --- | --- |
| 自媒体 | creator |
| 设计师 | designer |
| 程序员 | developer |
| 电商运营 | ecommerce-operator |
| 学生 | student |
| 教师 | teacher |
| 企业用户 | business |
| 产品经理 | product-manager |
| 运营 | marketer |
| 律师 | lawyer |
| 财务 | finance |
| 研究人员 | researcher |

## 8.7 场景标签

| 标签 | Slug |
| --- | --- |
| 小红书 | xiaohongshu |
| 抖音 | douyin |
| 视频号 | wechat-video |
| B站 | bilibili |
| 跨境电商 | cross-border |
| 独立站 | independent-site |
| 亚马逊 | amazon |
| Shopify | shopify |
| 公众号 | wechat-official-account |
| SEO | seo |
| 广告投放 | ads |
| 直播带货 | live-commerce |
| 教学课件 | teaching-materials |
| 论文写作 | academic-writing |

# 九、工具数据 CSV 字段标准

文件名建议：

tools.csv

## 9.1 必填字段

| 字段名 | 类型 | 说明 | 示例 |
| --- | --- | --- | --- |
| name | string | 工具名称 | ChatGPT |
| slug | string | URL slug | chatgpt |
| website | string | 官网 | https://chatgpt.com |
| short\_description | string | 一句话简介 | OpenAI 推出的 AI 对话助手 |
| category\_slugs | string | 分类 slug，多值用英文逗号 | ai-chat,ai-writing |
| tag\_slugs | string | 标签 slug，多值用英文逗号 | freemium,gpt,chinese-support |
| status | string | 状态 | published |

## 9.2 建议字段

| 字段名 | 类型 | 说明 |
| --- | --- | --- |
| logo | string | Logo URL |
| pricing\_type | string | free / freemium / paid / trial / unknown |
| is\_free | boolean | 是否免费 |
| support\_chinese | boolean | 是否支持中文 |
| need\_vpn | boolean | 是否需要科学上网 |
| is\_open\_source | boolean | 是否开源 |
| company | string | 公司 |
| country | string | 国家 |
| launch\_year | number | 发布时间 |
| platforms | string | Web,iOS,Android,API |
| ai\_models | string | GPT-4o,GPT-4 |
| target\_users | string | 自媒体,程序员,办公用户 |
| use\_cases | string | 写作,问答,翻译,编程 |
| editor\_score | number | 编辑评分 |
| source\_notes | string | 数据来源说明 |

## 9.3 内容字段

| 字段名 | 类型 | 说明 |
| --- | --- | --- |
| what\_is | text | 什么是这个工具 |
| description | text | 详细介绍 |
| features | text | 核心功能，多条用换行 |
| pros | text | 优点，多条用换行 |
| cons | text | 缺点，多条用换行 |
| pricing\_summary | text | 价格说明 |
| best\_for | text | 适合人群 |
| not\_for | text | 不适合人群 |
| usage\_tips | text | 使用建议 |
| geo\_summary | text | GEO 一句话结论 |
| answer\_snippet | text | AEO 直接答案 |

# 十、工具数据质量标准

每个工具最低发布标准：

| 项目 | 要求 |
| --- | --- |
| 工具名称 | 必须有 |
| 官网 | 必须有 |
| Slug | 必须唯一 |
| 简介 | 必须有，30-120 字 |
| 分类 | 至少 1 个 |
| 标签 | 至少 3 个 |
| 定价 | 尽量标注 |
| 中文支持 | 尽量标注 |
| 科学上网 | 尽量标注 |
| Logo | 建议有 |
| FAQ | 至少 2 个 |
| GEO 摘要 | 重点工具必须有 |
| 替代工具 | 重点工具建议有 |

# 十一、AI 问题库设计

AI 问题库是 GEO 内容生产源头。

文件名建议：

geo\_questions.csv

字段：

| 字段名 | 类型 | 说明 |
| --- | --- | --- |
| question | string | 用户可能向 AI 提出的问题 |
| slug | string | 问题 slug |
| intent | string | 意图 |
| category\_slug | string | 关联分类 |
| tag\_slug | string | 关联标签 |
| priority | number | 优先级 |
| answer\_page\_url | string | 对应页面 |
| status | string | draft / published |

# 十二、AI 问题 intent 枚举

| intent | 说明 | 示例 |
| --- | --- | --- |
| recommendation | 推荐类 | 有哪些好用的 AI 视频工具？ |
| comparison | 对比类 | ChatGPT 和 Claude 哪个好？ |
| alternative | 替代品类 | ChatGPT 有哪些替代品？ |
| how\_to | 教程类 | 如何用 AI 做短视频？ |
| pricing | 价格类 | 哪些 AI 工具是免费的？ |
| domestic\_tools | 国产工具类 | 国产 AI 编程工具有哪些？ |
| free\_tools | 免费工具类 | 免费 AI PPT 工具有哪些？ |
| use\_case | 场景类 | 做小红书用什么 AI 工具？ |
| beginner | 新手类 | 新手适合用哪些 AI 工具？ |

# 十三、首批 AI 问题库示例

## 13.1 推荐类

| 问题 | intent | 对应页面 |
| --- | --- | --- |
| 有哪些好用的 AI 视频工具？ | recommendation | /best/ai-video-tools |
| 有哪些免费的 AI 视频工具？ | free\_tools | /best/free-ai-video-tools |
| 有哪些好用的 AI 编程工具？ | recommendation | /best/ai-coding-tools |
| 有哪些适合新手的 AI 绘画工具？ | beginner | /best/ai-image-tools-for-beginners |
| 有哪些好用的 AI PPT 工具？ | recommendation | /best/ai-ppt-tools |

## 13.2 场景类

| 问题 | intent | 对应页面 |
| --- | --- | --- |
| 做小红书内容用什么 AI 工具？ | use\_case | /best/ai-tools-for-xiaohongshu |
| 做短视频用什么 AI 工具？ | use\_case | /scene/short-video |
| 做电商商品图用什么 AI 工具？ | use\_case | /scene/ecommerce-product-image |
| 写公众号文章用什么 AI 工具？ | use\_case | /scene/wechat-writing |
| 跨境电商卖家适合用什么 AI 工具？ | use\_case | /best/ai-tools-for-cross-border-ecommerce |

## 13.3 替代品类

| 问题 | intent | 对应页面 |
| --- | --- | --- |
| ChatGPT 有哪些替代品？ | alternative | /alternative/chatgpt |
| Midjourney 有哪些替代品？ | alternative | /alternative/midjourney |
| Cursor 有哪些替代品？ | alternative | /alternative/cursor |
| Notion AI 有哪些替代品？ | alternative | /alternative/notion-ai |
| Runway 有哪些替代品？ | alternative | /alternative/runway |

## 13.4 对比类

| 问题 | intent | 对应页面 |
| --- | --- | --- |
| ChatGPT 和 Claude 哪个好？ | comparison | /compare/chatgpt-vs-claude |
| Cursor 和 Augment 哪个更适合写代码？ | comparison | /compare/cursor-vs-augment |
| Midjourney 和 Stable Diffusion 有什么区别？ | comparison | /compare/midjourney-vs-stable-diffusion |
| Runway 和可灵哪个好？ | comparison | /compare/runway-vs-kling |
| Gemini 和 ChatGPT 哪个好？ | comparison | /compare/gemini-vs-chatgpt |

# 十四、GEO 页面初始化方案

GEO 页面是 Programmatic SEO + AEO + AI 引擎理解的核心。

文件名建议：

geo\_pages.csv

字段：

| 字段名 | 类型 | 说明 |
| --- | --- | --- |
| type | string | scene / compare / alternative / best / guide |
| title | string | 页面标题 |
| slug | string | URL slug |
| summary | string | 页面摘要 |
| conclusion | text | 一句话结论 |
| target\_question | string | 目标问题 |
| category\_slug | string | 关联分类 |
| tag\_slug | string | 关联标签 |
| related\_tool\_slugs | string | 关联工具，多值逗号 |
| recommendation\_logic | text | 推荐逻辑 |
| status | string | draft / published |

# 十五、首批 GEO 页面清单

## 15.1 最佳工具页 best

| 页面标题 | URL | 优先级 |
| --- | --- | --- |
| 免费 AI 工具推荐 | /best/free-ai-tools | P0 |
| 免费 AI 视频工具推荐 | /best/free-ai-video-tools | P0 |
| AI 编程工具推荐 | /best/ai-coding-tools | P0 |
| AI PPT 工具推荐 | /best/ai-ppt-tools | P0 |
| AI 绘画工具推荐 | /best/ai-image-tools | P0 |
| AI 搜索工具推荐 | /best/ai-search-tools | P0 |
| 国产 AI 工具推荐 | /best/chinese-ai-tools | P0 |
| 适合小红书的 AI 工具 | /best/ai-tools-for-xiaohongshu | P0 |
| 适合电商的 AI 工具 | /best/ai-tools-for-ecommerce | P0 |
| 适合自媒体人的 AI 工具 | /best/ai-tools-for-creators | P0 |

## 15.2 场景页 scene

| 页面标题 | URL | 优先级 |
| --- | --- | --- |
| 做短视频需要哪些 AI 工具 | /scene/short-video | P0 |
| 做小红书内容需要哪些 AI 工具 | /scene/xiaohongshu | P0 |
| 做电商商品图需要哪些 AI 工具 | /scene/ecommerce-product-image | P0 |
| AI 编程工作流 | /scene/code | P0 |
| AI PPT 制作工作流 | /scene/ppt | P0 |
| AI 论文写作工作流 | /scene/paper | P1 |
| AI Logo 设计工作流 | /scene/logo | P1 |
| AI 公众号写作工作流 | /scene/wechat-writing | P1 |
| AI 跨境电商工作流 | /scene/cross-border | P1 |
| AI 自动化办公工作流 | /scene/office-automation | P1 |

## 15.3 替代品页 alternative

| 页面标题 | URL | 优先级 |
| --- | --- | --- |
| ChatGPT 替代品推荐 | /alternative/chatgpt | P0 |
| Midjourney 替代品推荐 | /alternative/midjourney | P0 |
| Cursor 替代品推荐 | /alternative/cursor | P0 |
| Notion AI 替代品推荐 | /alternative/notion-ai | P1 |
| Runway 替代品推荐 | /alternative/runway | P1 |
| Canva AI 替代品推荐 | /alternative/canva-ai | P1 |
| Gamma 替代品推荐 | /alternative/gamma | P1 |
| Perplexity 替代品推荐 | /alternative/perplexity | P1 |

## 15.4 对比页 compare

| 页面标题 | URL | 优先级 |
| --- | --- | --- |
| ChatGPT vs Claude 对比 | /compare/chatgpt-vs-claude | P0 |
| Cursor vs Augment 对比 | /compare/cursor-vs-augment | P0 |
| Midjourney vs Stable Diffusion 对比 | /compare/midjourney-vs-stable-diffusion | P0 |
| Runway vs 可灵 对比 | /compare/runway-vs-kling | P1 |
| Gemini vs ChatGPT 对比 | /compare/gemini-vs-chatgpt | P1 |
| Gamma vs Tome 对比 | /compare/gamma-vs-tome | P1 |
| 豆包 vs Kimi 对比 | /compare/doubao-vs-kimi | P1 |

## 15.5 指南页 guide

| 页面标题 | URL | 优先级 |
| --- | --- | --- |
| 如何选择 AI 视频工具 | /guide/how-to-choose-ai-video-tools | P1 |
| 如何用 AI 做小红书内容 | /guide/how-to-use-ai-for-xiaohongshu | P1 |
| 如何用 AI 做电商商品图 | /guide/how-to-use-ai-for-ecommerce-product-images | P1 |
| 如何选择 AI 编程工具 | /guide/how-to-choose-ai-coding-tools | P1 |
| 如何用 AI 制作 PPT | /guide/how-to-create-ppt-with-ai | P1 |

# 十六、GEO 页面内容最低标准

每个 GEO 页面发布前必须具备：

| 内容项 | 是否必须 |
| --- | --- |
| 页面标题 | 必须 |
| Slug | 必须 |
| 目标问题 | 必须 |
| 一句话结论 | 必须 |
| 页面摘要 | 必须 |
| 推荐工具 | 必须 |
| 推荐理由 | 必须 |
| FAQ | 必须 |
| SEO Title | 必须 |
| SEO Description | 必须 |
| JSON-LD | 必须 |
| 更新时间 | 必须 |
| 内链 | 必须 |
| 数据来源说明 | 建议 |

# 十七、FAQ 初始化方案

FAQ 对 GEO / AEO 非常重要。

每个重点工具至少 3 个 FAQ。

每个 GEO 页面至少 5 个 FAQ。

## 17.1 工具 FAQ 模板

| 问题类型 | 示例 |
| --- | --- |
| 定义 | ChatGPT 是什么？ |
| 价格 | ChatGPT 免费吗？ |
| 中文 | ChatGPT 支持中文吗？ |
| 国内可用性 | ChatGPT 在国内可以直接使用吗？ |
| 替代品 | ChatGPT 有哪些替代品？ |
| 适合人群 | ChatGPT 适合哪些人使用？ |
| 优缺点 | ChatGPT 的优缺点是什么？ |

## 17.2 分类 FAQ 模板

| 问题类型 | 示例 |
| --- | --- |
| 定义 | AI 视频工具是什么？ |
| 选择 | 如何选择 AI 视频工具？ |
| 免费 | 免费 AI 视频工具有哪些？ |
| 中文 | 哪些 AI 视频工具支持中文？ |
| 国内 | 国内可用的 AI 视频工具有哪些？ |
| 场景 | AI 视频工具适合做短视频吗？ |

## 17.3 GEO 页面 FAQ 模板

| 问题类型 | 示例 |
| --- | --- |
| 推荐 | 做小红书内容最推荐哪些 AI 工具？ |
| 新手 | 新手适合用哪些 AI 工具？ |
| 免费 | 有没有免费方案？ |
| 组合 | 多个 AI 工具怎么组合使用？ |
| 替代 | 如果某个工具不能用，有什么替代品？ |

# 十八、榜单初始化方案

文件名建议：

ranks.csv
rank\_items.csv

## 18.1 首批榜单

| 榜单名称 | Slug | 类型 | 优先级 |
| --- | --- | --- | --- |
| AI 工具 Top100 | top100 | top100 | P0 |
| 本周热门 AI 工具 | week | week | P0 |
| 本月热门 AI 工具 | month | month | P0 |
| 免费 AI 工具榜 | free | free | P0 |
| 国产 AI 工具榜 | china | china | P0 |
| AI 视频工具榜 | ai-video | video | P1 |
| AI 编程工具榜 | ai-code | code | P1 |
| AI 绘画工具榜 | ai-image | image | P1 |
| AI Agent 工具榜 | ai-agent | agent | P1 |
| AI 办公工具榜 | ai-office | office | P1 |

## 18.2 榜单评分规则

初始公式：

score = view\_score \* 0.2
 + click\_score \* 0.3
 + favorite\_score \* 0.3
 + editor\_score \* 0.2

MVP 阶段可先使用：

score = editor\_score

上线后逐步加入真实数据。

# 十九、专题初始化方案

专题用于承接 SEO 和内容运营。

文件名建议：

topics.csv
topic\_tools.csv

## 19.1 首批专题

| 专题标题 | Slug | 优先级 |
| --- | --- | --- |
| 2026 年值得关注的 AI 工具 | best-ai-tools-2026 | P0 |
| 自媒体人必备 AI 工具合集 | ai-tools-for-creators | P0 |
| AI 视频创作者工具合集 | ai-video-creator-tools | P0 |
| AI 编程效率工具合集 | ai-coding-productivity-tools | P0 |
| 免费 AI 工具合集 | free-ai-tools-collection | P0 |
| 国产 AI 工具合集 | chinese-ai-tools-collection | P0 |
| 电商运营 AI 工具合集 | ecommerce-ai-tools-collection | P1 |
| 小红书运营 AI 工具合集 | xiaohongshu-ai-tools-collection | P1 |
| AI PPT 工具合集 | ai-ppt-tools-collection | P1 |
| AI 绘画与设计工具合集 | ai-image-design-tools-collection | P1 |

# 二十、资讯初始化方案

资讯不是 MVP 最核心，但能让网站显得持续更新。

文件名建议：

news.csv

字段：

| 字段名 | 说明 |
| --- | --- |
| title | 标题 |
| slug | URL slug |
| summary | 摘要 |
| content | 正文 |
| source\_name | 来源名称 |
| source\_url | 来源 URL |
| related\_tool\_slugs | 关联工具 |
| status | draft / published |
| published\_at | 发布时间 |

原则：

* 可以参考 AIBase；
* 不能无脑复制；
* 必须保留来源；
* 重点资讯要关联工具；
* 标题要适合搜索。

# 二十一、CSV 文件清单

上线前建议准备以下 CSV：

categories.csv
tags.csv
tools.csv
tool\_faqs.csv
geo\_questions.csv
geo\_pages.csv
geo\_page\_tools.csv
geo\_page\_faqs.csv
ranks.csv
rank\_items.csv
topics.csv
topic\_tools.csv
news.csv
llms\_entries.csv

# 二十二、CSV 导入顺序

必须按依赖顺序导入：

1. categories.csv
2. tags.csv
3. tools.csv
4. tool\_faqs.csv
5. geo\_questions.csv
6. geo\_pages.csv
7. geo\_page\_tools.csv
8. geo\_page\_faqs.csv
9. ranks.csv
10. rank\_items.csv
11. topics.csv
12. topic\_tools.csv
13. news.csv
14. llms\_entries.csv

导入后执行：

1. 生成 SEO Meta
2. 同步 Typesense
3. 生成 Sitemap
4. 生成 llms.txt
5. 清理 Redis 缓存

# 二十三、初始化数据验收标准

## 23.1 分类验收

* 一级分类不少于 20 个；
* 分类 slug 唯一；
* 分类名称清晰；
* 重点分类有介绍；
* 分类页可访问。

## 23.2 标签验收

* 标签不少于 100 个；
* 标签 slug 唯一；
* 标签无明显重复；
* 标签能用于工具筛选；
* 标签页可访问。

## 23.3 工具验收

* 工具不少于 500 个；
* 工具 slug 唯一；
* 每个工具至少 1 个分类；
* 每个工具至少 3 个标签；
* 每个工具有一句话简介；
* 重点工具有 FAQ；
* 重点工具有 GEO 摘要；
* 工具详情页可访问。

## 23.4 GEO 验收

* AI 问题不少于 100 个；
* GEO 页面不少于 30 个；
* 每个 GEO 页面有目标问题；
* 每个 GEO 页面有关联工具；
* 每个 GEO 页面有 FAQ；
* 每个 GEO 页面有 SEO Title；
* 每个 GEO 页面进入 Sitemap；
* 重点 GEO 页面进入 llms.txt。

## 23.5 搜索验收

* 工具已同步 Typesense；
* GEO 页面已同步 Typesense；
* 搜索可以搜到工具；
* 搜索可以搜到 GEO 页面；
* 热门搜索可展示。

# 二十四、MVP 初始化数据优先级

如果时间有限，优先级如下：

## 第一优先级

必须完成：

* 20 个一级分类；
* 100 个标签；
* 500 个工具；
* 100 个 AI 问题；
* 30 个 GEO 页面；
* 5 个榜单；
* Sitemap；
* llms.txt。

## 第二优先级

上线后 1 个月内补：

* 工具扩展到 1000；
* GEO 页面扩展到 100；
* 专题扩展到 30；
* 资讯扩展到 200；
* FAQ 扩展到 1000。

## 第三优先级

上线后 3 个月内补：

* 工具扩展到 3000；
* GEO 页面扩展到 300；
* AI 问题扩展到 1000；
* 专题扩展到 100；
* 标签扩展到 300+。

# 二十五、最终结论

初始化数据不是简单填库，而是决定平台能不能从第一天就具备增长能力。

MVP 初始化必须围绕四个核心：

工具库
+
分类标签体系
+
AI 问题库
+
GEO 页面库

只要这四个基础打好，后续平台可以持续扩展：

* SEO 页面；
* GEO 页面；
* 专题内容；
* 工具榜单；
* AI 问答入口；
* 商业化广告位；
* 工具推广页。

最终目标：

让平台上线当天就不是空壳，而是一个有内容、有结构、有搜索、有 SEO/GEO 基础的 AI 工具知识库。

# 二十六、版本记录

| 版本 | 日期 | 说明 |
| --- | --- | --- |
| V1.0 | 2026-06-17 | 完成初始化数据与分类标签方案 |