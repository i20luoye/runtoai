# Phase 8: AI Extraction POC Samples

本文件整理了 20 个典型的真实 AI 工具官网样本，用于 Phase 8 的 AI 提取概念验证（POC）。样本涵盖了不同的应用领域、技术形态以及提取难度，便于测试提取引擎的泛化能力和信息准确度。

---

## 样本列表

| # | Tool Name | Website URL | Expected Category | Expected Tags | Why Included | Extraction Difficulty | Notes |
|---|---|---|---|---|---|---|---|
| 1 | ChatGPT | `https://chatgpt.com` | AI 聊天助手 | 文本生成, 多模态, AI 助手 | 行业标杆，结构简单，主要提取核心定位和付费模式 | Low | 官网首页非常简洁，需处理多语言重定向问题。 |
| 2 | Claude | `https://claude.ai` | AI 聊天助手 | 写作辅助, 代码生成, 长文本 | 行业标杆，长文本处理能力强 | Low | 首页结构化内容较少，重点在于提取其独有的 Artifacts 或 Projects 特色。 |
| 3 | Gemini | `https://gemini.google.com` | AI 聊天助手 | 谷歌生态, 多模态, 效率工具 | 谷歌官方大模型产品 | Low | 提取重点为其多模态输入与 Google 生态整合。 |
| 4 | Perplexity | `https://perplexity.ai` | AI 搜索 | AI 搜索, 学术研究, 信息检索 | AI 搜索引擎的开创者 | Medium | 官网信息动态性强，需提取其“即时研究”和“智能摘要”功能。 |
| 5 | Poe | `https://poe.com` | AI 聊天助手 | 聚合平台, 机器人创建, 效率工具 | 知名 AI 模型聚合平台 | Medium | 包含大量用户自建机器人的概念，需测试提取器是否能识别其“平台”属性。 |
| 6 | Midjourney | `https://midjourney.com` | AI 绘画 | 图像生成, 艺术设计, 提示词 | 绘画领域霸主，无常规网页应用端 | High | 首页非常极简（复古风格），可能需要提取其 Discord 交互方式或新版 Web 体验信息。 |
| 7 | Canva | `https://canva.com` | 图形设计 | 设计助手, 演示文稿, 团队协作 | 传统设计软件接入 AI 功能的典型 | Medium | 官网庞大，需准确识别其 AI 创作（Magic Write, Magic Design）相关的子模块。 |
| 8 | Notion AI | `https://notion.so/product/ai` | 效率工具 | 笔记整理, 写作辅助, 知识库 | 协同办公笔记软件内置 AI 的代表 | Medium | 属于大站点的子产品线，测试提取器是否能聚焦于 Notion AI 本身而非 Notion 笔记软件本身。 |
| 9 | Gamma | `https://gamma.app` | 演示文稿 | PPT 生成, 网页设计, 演示模板 | 一键生成演示文稿的领军工具 | Low | 页面宣传重点突出，很容易提取出“PPT/文档/网页一键生成”的特性。 |
| 10 | Cursor | `https://cursor.com` | AI 编程助手 | 代码编辑, 自动补全, 智能重构 | AI 编程编辑器的绝对王者 | Low | 专注于开发者服务，字段定位清晰，利于测试编程分类数据。 |
| 11 | Windsurf | `https://codeium.com/windsurf` | AI 编程助手 | 代码编辑, 协同编程, 自动代理 | Cursor 的强劲竞争对手，代理模式 | Medium | 作为 Codeium 的子产品，需过滤母公司的通用介绍，提取 Windsurf 独有的 Agent 机制。 |
| 12 | Replit | `https://replit.com` | 云端开发 | 云端 IDE, 代码部署, 协作开发 | 云端集成开发环境与 AI Agent 结合 | High | 官网涵盖传统云端 IDE 功能与 Replit Agent 等多重概念，容易发生信息混淆。 |
| 13 | Zapier | `https://zapier.com` | 工作流自动化 | 自动工作流, 接口集成, 效率工具 | 传统工作流整合 AI 的典型 | Medium | 官网有大量整合第三方 AI 应用的介绍，需避免错提为“第三方 AI”。 |
| 14 | Make | `https://make.com` | 工作流自动化 | 自动工作流, 可视化配置, 效率工具 | Zapier 的核心竞品，主打可视化流程 | Medium | 同 Zapier，要提取其利用 AI 加速工作流构建（AI Assistant）的能力。 |
| 15 | ElevenLabs | `https://elevenlabs.io` | 语音合成 | 配音生成, 声音克隆, 文本转语音 | 语音合成与声音克隆领域的绝对标杆 | Low | 页面直观，有大量的音频试听和特性说明，易于提取音频属性。 |
| 16 | Runway | `https://runwayml.com` | AI 视频 | 视频生成, 艺术创作, 视频编辑 | AI 视频生成及特效制作领域的先行者 | High | 页面包含 Gen-2, Gen-3 等多代模型介绍，需测试提取器对版本迭代信息的整合。 |
| 17 | Kling AI | `https://klingai.com` | AI 视频 | 视频生成, 3D 动画, 提示词 | 国产优秀 AI 视频生成代表 (快手) | Medium | 需处理其中英文双语页面的提取与整合。 |
| 18 | Hugging Face | `https://huggingface.co` | 开发工具 | 开源社区, 模型托管, 数据集 | AI 开发者与开源模型的枢纽中心 | High | 并非单一工具，是一个庞大的社区和托管平台，极难被单一定义。测试提取器抽象概括能力。 |
| 19 | Fireflies | `https://fireflies.ai` | 会议记录 | 会议转录, 智能摘要, 笔记整理 | 智能会议记录与转写工具的代表 | Low | 专注会议场景，页面结构化清晰，定价模式（按席位收费）明确。 |
| 20 | Grammarly | `https://grammarly.com` | 写作辅助 | 语法纠错, 语气调整, 文本优化 | 传统语法检查软件融合 AI 助手 | Medium | 属于老牌软件的 AI 升级，需着重提取其智能重写和风格调整的 AI 属性。 |

---

## 提取任务（POC）检查维度
在 Phase 8 进行实际 AI 提取测试时，需评估以下维度的准确性：
1. **主要功能提取**：是否准确提炼出该工具是一句话生成视频、写代码、写 PPT 还是录会议。
2. **价格档位解析**：是否能正确区分完全免费、提供每日额度（Freemium）和无免费试用（Paid），并抓取到正确的起始定价（例如 $20/mo）。
3. **标签分类映射**：提取出的关键词是否能正确匹配 RunToAI 现有的分类和标签列表。
4. **冗余数据过滤**：在面对 Canva/Notion 等母品牌页面时，是否能精准剥离无关的母公司宣传，只留下 AI 特性。
