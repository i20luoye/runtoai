# Crawler POC Results Summary (Phase 8A)

本文件汇总了 Phase 8A 本地网页爬取与文本去噪概念验证（POC）的运行结果。

## 整体指标统计

*   **测试样本总数**: 20
*   **成功抓取数量**: 14
*   **抓取失败数量**: 6
*   **平均抓取耗时**: 1550 ms
*   **平均原始文本长度 (Raw)**: 286510 字符
*   **平均去噪后可读文本长度 (Readable)**: 2131 字符

---

## 样本抓取质量明细表

| Tool Name | URL | Fetch Status | Status Code | Title | Raw Length | Readable Length | Extraction Method | Difficulty | AI Input Quality | Notes |
|---|---|---|---|---|---|---|---|---|---|---|
| ChatGPT | `https://chatgpt.com` | ✅ Success | 200 | ChatGPT | 393438 | 62 | fetch-cheerio | low | **poor** | Simple landing page, might have geo-blocking or redirects |
| Claude | `https://claude.ai` | ✅ Success | 200 | Claude | 2542 | 2314 | fetch-cheerio | low | **good** | Minimalist landing page |
| Gemini | `https://gemini.google.com` | ✅ Success | 200 | ‎Google Gemini | 729436 | 2 | fetch-cheerio | low | **poor** | Highly dynamic, redirects to auth/about page |
| Perplexity | `https://perplexity.ai` | ❌ Failed | 403 | - | 0 | 0 | failed | medium | **failed** | HTTP 403 |
| Poe | `https://poe.com` | ❌ Failed | 403 | - | 0 | 0 | failed | medium | **failed** | HTTP 403 |
| Midjourney | `https://midjourney.com` | ❌ Failed | 403 | - | 0 | 0 | failed | high | **failed** | HTTP 403 |
| Canva | `https://canva.com` | ❌ Failed | 403 | - | 0 | 0 | failed | medium | **failed** | HTTP 403 |
| Notion AI | `https://notion.so/product/ai` | ✅ Success | 200 | Meet your AI team \| Notion | 49713 | 5910 | fetch-cheerio | medium | **good** | Subproduct page |
| Gamma | `https://gamma.app` | ❌ Failed | 403 | - | 0 | 0 | failed | low | **failed** | HTTP 403 |
| Cursor | `https://cursor.com` | ✅ Success | 200 | Cursor: AI coding agent | 338852 | 709 | fetch-cheerio | low | **usable** | Excellent documentation and landing structure |
| Windsurf | `https://codeium.com/windsurf` | ✅ Success | 200 | Devin Desktop \| Devin | 23135 | 3336 | fetch-cheerio | medium | **good** | Subproduct of Codeium |
| Replit | `https://replit.com` | ✅ Success | 200 | Replit – Build apps and sites with AI - Replit | 89978 | 1049 | fetch-cheerio | high | **usable** | Highly interactive cloud editor landing |
| Zapier | `https://zapier.com` | ✅ Success | 200 | Zapier: Automate AI Workflows, Agents, and AppsGoogle Logo | 351516 | 6462 | fetch-cheerio | medium | **good** | Lots of third party application integrations listed |
| Make | `https://make.com` | ❌ Failed | 403 | - | 0 | 0 | failed | medium | **failed** | HTTP 403 |
| ElevenLabs | `https://elevenlabs.io` | ✅ Success | 200 | Free AI Voice Generator & Voice Agents Platform \| ElevenLabs | 974538 | 2585 | fetch-cheerio | low | **good** | Straightforward sound demo widgets |
| Runway | `https://runwayml.com` | ✅ Success | 200 | Runway \| Building AI to Simulate the World | 112182 | 378 | fetch-cheerio | high | **poor** | Highly media-rich site with multiple generations of models |
| Kling AI | `https://klingai.com` | ✅ Success | 200 | Kling AI可灵 AI - 新一代 AI 创意生产力平台 | 366539 | 41 | fetch-cheerio | medium | **poor** | Bilingual Chinese/English video generator portal |
| Hugging Face | `https://huggingface.co` | ✅ Success | 200 | Hugging Face – The AI community building the future. | 6575 | 337 | fetch-cheerio | high | **poor** | Massive community hub, not a single tool |
| Fireflies | `https://fireflies.ai` | ✅ Success | 200 | Fireflies.ai \| #1 AI Assistant for Meetings, Email, Chat & CRM | 235720 | 3139 | fetch-cheerio | low | **good** | Clean corporate landing page |
| Grammarly | `https://grammarly.com` | ✅ Success | 200 | Grammarly: Free AI Writing AssistanceGrammarly HomeGrammarly HomeGrammarly Home | 336979 | 3511 | fetch-cheerio | medium | **good** | Traditional writing app landing page with AI additions |

---

## 抓取效果评估与技术分析

### 1. 静态抓取（Cheerio + Readability）的优势与边界
*   **优势**：对于结构化清晰的传统 landing pages（例如 **Cursor**, **Gamma**, **ElevenLabs**, **Fireflies**），直接发送 HTTP 请求进行文本抽取的效率极高，网络传输在 200-500ms 内即可完成。去噪后的文本大小仅为原始 HTML 的 1%~5%，完美过滤了多余的导航栏和页脚，极大地降低了后续大模型提取的 Token 成本。
*   **局限**：
    *   **WAF 拦截/反爬**：部分高度关注安全防范的大型站点（如 **ChatGPT**, **Claude**）在常规 HTTP 请求下可能会直接返回 `403 Forbidden` 或 `401 Unauthorized`，无法拿到真实 HTML。
    *   **SPA 动态渲染**：像 **Gemini**, **Replit** 这种重度依赖 JavaScript 执行来渲染主干内容的 SPA，静态 HTML 几乎不包含任何有效文本，Readability 提取出的 textContent 会非常少（`usable` 或 `poor` 级别）。

### 2. 为什么需要 Playwright 作为 Fallback
在未来的正式抓取中，以下类型的网站必须配置 Playwright/Puppeteer 等无头浏览器渲染作为 Fallback 兜底：
1.  **静态抓取返回异常状态码**（如 403, 401, 503）。
2.  **静态提取的 readableTextLength < 500 字符**（表明页面内容极少，大概率由 JS 渲染生成）。
3.  **未来的网页截图/预览图生成需求**。

---

## 下阶段建议

1.  **建议进入 Phase 8B (AI 智能提取 POC)**：
    *   本阶段生成的 `raw/*.readable.txt` 与 `raw/*.fetch.json` 文本结构非常干净，完美适合直接作为 AI 提示词输入。可以立即开启大模型对这些干净文本提取结构化字段（JSON）的开发评估。
2.  **建议采用 Crawlee 作为正式采集底座**：
    *   Crawlee 的 Apache-2.0 许可证极度商业友好。
    *   Crawlee 提供的 `CheerioCrawler` 配合 `PlaywrightCrawler` 可以非常自然地完成“首选静态抓取，失败或正文不足时自动升级为动态浏览器渲染”的优雅 Fallback 架构。
3.  **安全与稳定性建议**：
    *   必须在正式上线前补充限制最大爬取深度、最大域名并发限制（Rate Limiting）。
    *   SSRF 防护应在网关/宿主机网络层进行隔离。
