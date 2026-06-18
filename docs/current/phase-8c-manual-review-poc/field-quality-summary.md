# Field Quality Summary - Phase 8C 字段质量与人工审核成本汇总

本报告对 Phase 8B Round 3 抽取的 5 个典型 AI 工具样本（Claude, Cursor, ElevenLabs, Notion AI, Zapier）的字段质量、接受率、风险点及人工审核成本进行统计和总结。

---

## 一、 5 个样本总览

- **样本工具数量**：5 个
- **AI 结构化成功率**：100%（5/5 全部输出合法 JSON 且通过 Schema 校验）
- **lowInfoMode 判定**：由于上一阶段修复了 `lowInfoMode` 判定逻辑，本次判定中：
  - **Claude, ElevenLabs**：低信息量判定为 `false`（信息完整）。
  - **Cursor, Notion AI, Zapier**：低信息量判定为 `true`（受限于首页文本长度或反爬策略，主要依赖元数据和备用文本提取）。
- **幻觉风险评估**：100% 低风险。未发现价格编造、常见问题（FAQ）编造、国内可用性乱断言。

---

## 二、 各字段接受率与质量评估表

根据人工逐字段审核，字段质量及自动填充建议如下表所示：

| Field (字段) | Accept Rate (接受率) | Common Issue (常见问题) | Auto-fill Recommendation (自动填充建议) | Human Review Required (是否需人工确认) |
|---|---|---|---|---|
| **name** | 100% | 无明显问题，拼写符合官方规范 | `safe_as_draft` | 否 |
| **slug** | 100% | 无明显问题，符合全小写中划线规范 | `safe_as_draft` | 否 |
| **website** | 100% | 无明显问题，部分需替换为直达 AI 落地页 | `safe_as_draft` | 否 (建议可配编辑) |
| **shortDescription** | 60% | 英文网站抓取结果为英文，中英文混排有时缺空格 | `draft_only` | 是 (翻译/格式微调) |
| **whatIs** | 60% | 英文网站抓取结果为英文，中英文混排有时缺空格 | `draft_only` | 是 (翻译/格式微调) |
| **features** | 60% | 英文网站为英文，中文网站提取排版较好 | `draft_only` | 是 (确认翻译/微调) |
| **useCases** | 60% | 英文网站为英文 | `draft_only` | 是 (确认翻译/微调) |
| **targetUsers** | 60% | 英文网站为英文 | `draft_only` | 是 (确认翻译/微调) |
| **pros** | 0% | 5/5 样本均为空白，官网信息一般不提供缺点 | `manual_only` | 是 (必须人工补充) |
| **cons** | 0% | 5/5 样本均为空白，官网不提供缺点 | `manual_only` | 是 (必须人工补充) |
| **pricingType** | 20% | 4/5 被判为 unknown，信息提取局限在首页 | `verify_required` | 是 (必须人工选择) |
| **pricingSummary** | 0% | 5/5 均为 null，无法从单页安全提炼 | `verify_required` | 是 (必须人工补充) |
| **categorySuggestions** | 80% | 语义精准，但偶有无空格情况（如 `AI音频语音`） | `verify_required` | 是 (映射转换) |
| **tagSuggestions** | 0% | 英文或非标中文，无法 100% 映射数据库 tag ID | `verify_required` | 是 (标签映射) |
| **faqs** | 100% | 5/5 均为空。由于严格防错，未编造 FAQ | `do_not_use` | 否 (目前阶段暂不填充) |
| **seoTitle** | 60% | 英文网站为英文，且需微调空格 | `draft_only` | 是 (微调) |
| **seoDescription** | 60% | 英文网站为英文，且需补充后缀 | `draft_only` | 是 (微调) |
| **geoSummary** | 100% | 5/5 均为空。防错底线，未乱断言可用性 | `do_not_use` | 否 (目前阶段暂不填充) |
| **answerSnippet** | 60% | 英文网站为英文，中文需微调空格 | `draft_only` | 是 (微调) |

> [!NOTE]
> **自动填充建议说明**：
> - `safe_as_draft`: 安全，可直接写入草稿字段。
> - `draft_only`: 填入草稿，但必须人工预览确认，通常涉及翻译或格式优化。
> - `verify_required`: 写入草稿推荐选项，必须经由人工审核勾选/更正后才能生效。
> - `manual_only`: 必须完全由人工手动编写或填入，AI 无法提供有效预填。
> - `do_not_use`: 暂不填入，或阶段性禁用。

---

## 三、 核心质量分析

### 1. 最稳定字段
- `name` / `slug` / `website` / `categorySuggestions`
- **分析**：这些基础字段的提炼极度精准。虽然 ElevenLabs 的分类建议缺失了一个空格（`AI音频语音` vs `AI 音频语音`），但其分类语义完全吻合系统。

### 2. 最不稳定字段
- `pricingType` / `pricingSummary` / `pros` / `cons` / `tagSuggestions`
- **分析**：
  - **定价信息**：由于官网定价往往在 `/pricing` 子页面，仅爬取首页导致大部分定价识别为 `unknown`，极易遗漏。
  - **优缺点 (pros/cons)**：官网是宣传阵地，极少有自我暴露缺点的，因此 AI 在没有其他来源的情况下无法提取出缺点。
  - **标签建议 (tagSuggestions)**：AI 推荐的标签在英文网页是英文，中文网页是未归一化的中文（例如 `智能体`、`AI编程`），与系统中已有的 Tag 模型 ID（如 `agent`、`code-completion`）无法直接映射。

### 3. Category / Tag 映射挑战
- **分类映射**：支持人工映射。AI 的 `categorySuggestions` 语义吻合度达到 90%+，只需要实现模糊匹配或映射表即可。
- **标签映射**：面临不确定性。AI 倾向于生成任意词作为标签，而数据库的 Tag 需要保持整洁。**必须在后台审核界面中提供一个“标签模糊匹配与勾选”小部件**，方便管理员快速选择已有标签。

### 4. Pricing / FAQ 风险
- **定价风险**：极高。如果错判为免费会造成用户体验受损。因此 `pricingType` 绝不能自动发布，必须由人工勾选。
- **FAQ 风险**：中高。虽然在此次 5 个样本中无幻觉，但在长文本提取中可能生成非官方 FAQ。**现阶段 FAQ 应处于 do_not_use 状态，禁止自动发布，必须完全由人工录入或严格把关**。

---

## 四、 人工审核成本与提效评估

### 1. 每个工具预计审核时间
- **Claude**：**10 分钟**（主干文本全部是英文，需要对照翻译并手动补充 pros/cons 及 pricing）
- **Cursor**：**5 分钟**（中文质量极高，只需补充定价和 pros/cons 并勾选 tags）
- **ElevenLabs**：**5 分钟**（仅需翻译 shortDescription、补充定价和 pros/cons）
- **Notion AI**：**5 分钟**（补充定价和 pros/cons，确认 tags 即可）
- **Zapier**：**5 分钟**（补充定价和 pros/cons，确认 tags 即可）

### 2. 整体效率对比
- **平均人工审核时间**：**6 分钟 / 工具**（完美通过 $\le$ 15 分钟的指标）
- **纯人工从零录入时间**：通常为 **20 - 30 分钟 / 工具**（需要自行查官网、翻译、撰写符合 SEO 规范的 title/description、提炼核心 useCases、理清 features 列表）。
- **效率提升（POC 估算）**：基于 5 个样本的 POC 估算，AI 提取结果可能将单工具人工整理时间从约 25 分钟降低到约 6 分钟，约节省 70%~80% 的录入整理时间；该结论仍需更多样本和真实运营流程验证。AI 提取结果只应作为草稿预填和审核辅助，不应直接自动发布。
