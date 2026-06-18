# Review Worksheet - Phase 8C 人工审核工作表

本文件包含了对 Phase 8B Round 3 抽取的 5 个典型 AI 工具样本（Claude, Cursor, ElevenLabs, Notion AI, Zapier）进行的逐字段人工模拟审核记录。

---

## Claude

### Overall
- **AI confidenceScore**: 70
- **AI manualEditLevel**: medium
- **Human manualEditLevel**: medium
- **Estimated review time**: 10min
- **Draft readiness**: needs_medium_edit

### Field Review

| Field | AI Value Summary | Human Decision | Edit Level | Notes |
|---|---|---|---|---|
| **name** | "Claude" | accept | none | 拼写正确。 |
| **slug** | "claude" | accept | none | 命名规范。 |
| **website** | "https://claude.ai" | accept | none | 直达官网，有效。 |
| **shortDescription** | "Claude is Anthropic's AI, built for problem solvers." | edit | low | 英文描述，需汉化为：“Anthropic 推出的 AI 助手，专为解决复杂问题的创作者和开发者打造”。 |
| **pricingType** | "unknown" | verify_required | low | 官网未抓取到定价，需人工更正为 `freemium`。 |
| **pricingSummary** | null | verify_required | low | 需补充描述：“提供免费额度，Pro 计划每月 $20 起”。 |
| **whatIs** | "Claude is an AI assistant created by Anthropic, designed to help with complex challenges, data analysis, coding, and thinking through difficult work." | edit | low | 英文描述，需汉化为：“Claude 是由 Anthropic 开发的智能 AI 助手，旨在帮助用户解决复杂挑战、进行数据分析、编写代码并理清困难的工作思路。” |
| **features** | `["Tackle complex challenges", "Analyze data", "Write code", "Think through your hardest work"]` | edit | low | 英文列表，需汉化为中文特色点。 |
| **useCases** | `["Analyze data", "Write code", "Tackle complex challenges"]` | edit | low | 英文列表，需汉化为中文场景。 |
| **targetUsers** | `["Problem solvers"]` | edit | low | 英文列表，需汉化为 `["问题解决者", "开发者", "研究人员"]`。 |
| **pros** | `[]` | verify_required | low | 空缺，需人工补充优点（如“长文本上下文理解能力极强，代码生成质量高”）。 |
| **cons** | `[]` | verify_required | low | 空缺，需人工补充缺点（如“国内直接访问受限，免费额度有频次限制”）。 |
| **categorySuggestions** | `["AI 聊天助手", "AI 编程开发", "AI 数据分析"]` | accept | none | 完美吻合系统中已有的 `ai-chatbots`, `ai-coding-development`, `ai-data-analysis` 分类。 |
| **tagSuggestions** | `["AI assistant", "Anthropic", "code writing", "data analysis", "problem solving"]` | edit | low | 英文标签，需映射/翻译为系统中的中文标签（如 `chatbot`, `code-completion`, `data-analysis`）。 |
| **faqs** | `[]` | accept | none | 真实无幻觉，保持为空。 |
| **seoTitle** | "Claude - Anthropic's AI Assistant for Problem Solvers - RunToAI" | edit | low | 英文格式，需汉化为：“Claude - Anthropic 智能 AI 助手 - RunToAI”。 |
| **seoDescription** | "Claude is an AI assistant by Anthropic that helps tackle complex challenges, analyze data, write code, and think through difficult work." | edit | low | 英文描述，需汉化为：“Claude 是一款由 Anthropic 开发的智能 AI 助手。支持复杂问题求解、代码编写、数据分析与创意写作。立即访问官网了解更多关于 Claude 的信息。” |
| **geoSummary** | null | accept | none | 保持为空，安全防错。 |
| **answerSnippet** | "Claude is Anthropic's AI assistant for problem solvers." | edit | low | 汉化为：“Claude 是 Anthropic 旗下的智能 AI 助手。” |
| **uncertainFields** | `["features", "pros", "cons", ...]` | accept | none | 标记准确。 |
| **riskFlags** | `["low_info", "pricing_unclear"]` | accept | none | 识别真实。 |

---

## Cursor

### Overall
- **AI confidenceScore**: 80
- **AI manualEditLevel**: medium
- **Human manualEditLevel**: low
- **Estimated review time**: 5min
- **Draft readiness**: ready_with_minor_edits

### Field Review

| Field | AI Value Summary | Human Decision | Edit Level | Notes |
|---|---|---|---|---|
| **name** | "Cursor" | accept | none | 拼写正确。 |
| **slug** | "cursor" | accept | none | 规范。 |
| **website** | "https://cursor.com" | accept | none | 有效。 |
| **shortDescription** | "AI 编程智能体，专为开发者实现超高生产力而打造。" | accept | none | 中英文混排有空格，可直接使用。 |
| **pricingType** | "unknown" | verify_required | low | 官网首页无定价，需人工纠正为 `freemium`。 |
| **pricingSummary** | null | verify_required | low | 人工补充为：“提供免费额度，Pro 计划每月 $20 起”。 |
| **whatIs** | "Cursor 是一款 AI 编程工具，提供代码补全、定向编辑和完全自主的智能体模式，可在终端、Slack 和 GitHub 中协作。" | accept | none | 准确流畅，中英文排版符合要求。 |
| **features** | `["并行运行智能体，端到端完成功能构建、测试和演示", ...]` | accept | none | 提取全面，中英文空格排版正确，质量高。 |
| **useCases** | `["代码自动补全", "定向编辑", "智能体自主完成任务", ...]` | accept | none | 精准贴切。 |
| **targetUsers** | `["软件开发者", "工程师", "企业开发团队", ...]` | accept | none | 精准。 |
| **pros** | `[]` | verify_required | low | 补充优点：“深度集成 VS Code，代码补全速度快，智能体模式好用”。 |
| **cons** | `[]` | verify_required | low | 补充缺点：“部分高级功能使用频次受限，需要稳定的网络连接”。 |
| **categorySuggestions** | `["AI 编程开发", "AI 自动化 Agent"]` | accept | none | 完美映射分类 `ai-coding-development` 和 `ai-automation-agent`。 |
| **tagSuggestions** | `["AI编程", "代码助手", "智能体", "代码补全", ...]` | edit | low | 需映射至系统现有标签（如 `code-completion`, `code-review`, `agent`）。 |
| **faqs** | `[]` | accept | none | 无幻觉。 |
| **seoTitle** | "Cursor - AI 编程智能体 - RunToAI" | accept | none | 符合 SEO 规范。 |
| **seoDescription** | "Cursor 是一款 AI 编程工具，提供代码补全、定向编辑和智能体模式，支持多种前沿模型，深受企业信赖。" | edit | low | 建议微调，补充 guidelines 后缀。 |
| **geoSummary** | null | accept | none | 安全防错。 |
| **answerSnippet** | "Cursor 是一款 AI 编程智能体，提供代码补全、定向编辑和智能体模式。" | accept | none | 简洁流畅。 |
| **uncertainFields** | `["pricingType", ...]` | accept | none | 合理。 |
| **riskFlags** | `[]` | accept | none | 合理。 |

---

## ElevenLabs

### Overall
- **AI confidenceScore**: 75
- **AI manualEditLevel**: medium
- **Human manualEditLevel**: low
- **Estimated review time**: 5min
- **Draft readiness**: ready_with_minor_edits

### Field Review

| Field | AI Value Summary | Human Decision | Edit Level | Notes |
|---|---|---|---|---|
| **name** | "ElevenLabs" | accept | none | 拼写正确。 |
| **slug** | "elevenlabs" | accept | none | 规范。 |
| **website** | "https://elevenlabs.io" | accept | none | 有效。 |
| **shortDescription** | "Create lifelike speech with our AI voice generator and voice agents platform..." | edit | low | 英文描述，汉化为：“ElevenLabs 是一款逼真的 AI 语音生成与语音代理平台，支持多语言语音合成与克隆。” |
| **pricingType** | "freemium" | accept | none | 识别正确。 |
| **pricingSummary** | null | verify_required | low | 补充：“提供免费版每月 10,000 字符额度，付费版 $5/月起。” |
| **whatIs** | "ElevenLabs是一个AI语音生成器和语音代理平台..." | edit | low | 补充空格：“ElevenLabs 是一个 AI 语音生成器...” |
| **features** | `["Text to Speech API：独立评级的领先TTS模型...", ...]` | accept | none | 提取全面，质量高。 |
| **useCases** | `["多语言营销内容创作", "产品更新和本地化", ...]` | accept | none | 贴切准确。 |
| **targetUsers** | `["开发者", "企业", "内容创作者", "本地化团队"]` | accept | none | 准确。 |
| **pros** | `[]` | verify_required | low | 补充优点：“声音逼真度极高，支持多语种及声音克隆”。 |
| **cons** | `[]` | verify_required | low | 补充缺点：“长文本生成消耗额度较快，情感控制有时不够精细”。 |
| **categorySuggestions** | `["AI音频语音"]` | edit | low | 缺空格，需手动匹配到系统分类 `AI 音频语音` (slug: `ai-audio-voice`)。 |
| **tagSuggestions** | `["语音生成", "文本转语音", "语音转文本", "声音克隆", ...]` | edit | low | 手动映射至系统标签 `text-to-speech`, `voice-cloning`, `speech-to-text`。 |
| **faqs** | `[]` | accept | none | 保持为空合理。 |
| **seoTitle** | "ElevenLabs - AI语音生成器与语音代理平台 - RunToAI" | edit | low | 补充空格：“ElevenLabs - AI 语音生成器与语音代理平台 - RunToAI”。 |
| **seoDescription** | "ElevenLabs提供逼真的AI语音生成和语音代理服务..." | edit | low | 补充空格。 |
| **geoSummary** | null | accept | none | 安全防错。 |
| **answerSnippet** | "ElevenLabs是一款AI语音生成器，可创建逼真语音并支持语音代理。" | edit | low | 补充空格。 |
| **uncertainFields** | `[...]` | accept | none | 合理。 |
| **riskFlags** | `[]` | accept | none | 合理。 |

---

## Notion AI

### Overall
- **AI confidenceScore**: 65
- **AI manualEditLevel**: medium
- **Human manualEditLevel**: low
- **Estimated review time**: 5min
- **Draft readiness**: ready_with_minor_edits

### Field Review

| Field | AI Value Summary | Human Decision | Edit Level | Notes |
|---|---|---|---|---|
| **name** | "Notion AI" | accept | none | 拼写正确。 |
| **slug** | "notion-ai" | accept | none | 规范。 |
| **website** | "https://www.notion.com/" | edit | low | 建议替换为直达 AI 产品页 `https://www.notion.com/product/ai`，但首页链接亦能使用。 |
| **shortDescription** | "Notion 内置的AI助手，可搜索、生成、分析和聊天。" | edit | low | 补充空格：“Notion 内置的 AI 助手...”。 |
| **pricingType** | "unknown" | verify_required | low | 无法确定定价，需人工纠正为 `paid`。 |
| **pricingSummary** | null | verify_required | low | 补充：“作为 Notion 订阅的附加服务提供，价格为 $10/月/人。” |
| **whatIs** | "Notion AI 是 Notion 工作空间内的内置AI功能集合..." | edit | low | 调整空格（“内置 AI 功能集合”）。 |
| **features** | `["Notion Agent 可以理解整个工作空间上下文并执行创建编辑页面/数据库等任务", ...]` | edit | low | 调整中英文空格。 |
| **useCases** | `["自动执行重复性团队任务", "跨工作空间和连接应用搜索信息", ...]` | accept | none | 提炼非常精准。 |
| **targetUsers** | `["需要提升团队协作效率的企业团队", ...]` | accept | none | 准确。 |
| **pros** | `[]` | verify_required | low | 补充优点：“与 Notion 笔记和数据库无缝集成，跨应用搜索能力强”。 |
| **cons** | `[]` | verify_required | low | 补充缺点：“无免费额度，对非 Notion 用户门槛高”。 |
| **categorySuggestions** | `["AI 办公效率", "AI 自动化 Agent", "AI 写作文本"]` | accept | none | 完美映射至系统 `ai-office-productivity`, `ai-automation-agent`, `ai-writing-text` 分类。 |
| **tagSuggestions** | `["Notion", "工作空间AI", "团队协作", "自动化Agent", ...]` | edit | low | 手动映射至数据库标签（`team-collaboration`, `meeting-notes`, `document-summary`）。 |
| **faqs** | `[]` | accept | none | 无幻觉。 |
| **seoTitle** | "Notion AI - 内置AI团队助手，搜索生成分析聊天 - RunToAI" | edit | low | 调整空格（“内置 AI 团队助手”）。 |
| **seoDescription** | "Notion AI将AI能力融入Notion工作空间..." | edit | low | 调整空格。 |
| **geoSummary** | null | accept | none | 安全防错。 |
| **answerSnippet** | "Notion AI是Notion内置的AI功能，可搜索、生成、分析和聊天。" | edit | low | 调整空格。 |
| **uncertainFields** | `[...]` | accept | none | 合理。 |
| **riskFlags** | `["pricing_unclear", "low_info"]` | accept | none | 识别准确。 |

---

## Zapier

### Overall
- **AI confidenceScore**: 85
- **AI manualEditLevel**: medium
- **Human manualEditLevel**: low
- **Estimated review time**: 5min
- **Draft readiness**: ready_with_minor_edits

### Field Review

| Field | AI Value Summary | Human Decision | Edit Level | Notes |
|---|---|---|---|---|
| **name** | "Zapier" | accept | none | 拼写正确。 |
| **slug** | "zapier" | accept | none | 规范。 |
| **website** | "https://zapier.com" | accept | none | 有效。 |
| **shortDescription** | "最互联的AI编排平台，可在9000多个应用中构建和扩展AI工作流与代理。" | edit | low | 调整空格（“最互联的 AI 编排平台”、“在 9000 多个应用...”）。 |
| **pricingType** | "unknown" | verify_required | low | 定价识别为 unknown，需人工纠正为 `freemium`。 |
| **pricingSummary** | null | verify_required | low | 补充：“提供免费版本，付费计划 $19.99/月起。” |
| **whatIs** | "Zapier是一个AI自动化编排平台，提供AI工作流、AI代理和MCP/SDK集成..." | edit | low | 调整空格。 |
| **features** | `["AI工作流自动化", "AI代理自主执行任务", "MCP集成（Claude、ChatGPT等）", ...]` | edit | low | 调整空格。 |
| **useCases** | `["AI营销追踪与跨渠道报告", "续费风险预警", ...]` | edit | low | 调整空格。 |
| **targetUsers** | `["企业IT团队", "开发者", "业务运营人员", "自动化工程师"]` | edit | low | 调整空格。 |
| **pros** | `[]` | verify_required | low | 补充优点：“集成生态极其庞大，支持可视化工作流配置，企业级安全管控好”。 |
| **cons** | `[]` | verify_required | low | 补充缺点：“高级集成及高频次任务费用较高，部分复杂逻辑有学习门槛”。 |
| **categorySuggestions** | `["AI 自动化 Agent", "AI 办公效率", "AI 数据分析"]` | accept | none | 完美吻合系统中的分类：`ai-automation-agent`, `ai-office-productivity`, `ai-data-analysis`。 |
| **tagSuggestions** | `["AI工作流", "AI代理", "应用集成", "MCP", ...]` | edit | low | 手动映射至数据库标签（`workflow-automation`, `agent`, `low-code`）。 |
| **faqs** | `[]` | accept | none | 保持为空合理。 |
| **seoTitle** | "Zapier - AI工作流与代理自动化平台 - RunToAI" | edit | low | 调整空格（“AI 工作流与代理自动化平台”）。 |
| **seoDescription** | "Zapier是连接9000+应用的AI编排平台，支持构建AI工作流、AI代理，并提供安全治理与审计功能，适合企业团队使用。" | edit | low | 调整空格。 |
| **geoSummary** | null | accept | none | 安全防错。 |
| **answerSnippet** | "Zapier是AI自动化编排平台，连接9000+应用，构建AI工作流和代理。" | edit | low | 调整空格。 |
| **uncertainFields** | `[...]` | accept | none | 合理。 |
| **riskFlags** | `[]` | accept | none | 合理。 |
