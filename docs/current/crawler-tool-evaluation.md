# RunToAI 开源网页采集与正文抽取工具选型评估报告 (Phase 8A)

本报告针对 RunToAI 在 Phase 8A（采集与网页抽取阶段）对 GitHub 常见开源采集工具进行评估，重点分析其许可证、技术栈契合度、可复用能力与技术风险，并给出最终推荐组合方案。

---

## 一、 本阶段目标与不做事项

### 1. 本阶段目标
*   评估并选择适合 RunToAI 技术栈（NestJS / TypeScript）的成熟开源采集、解析及正文抽取工具链。
*   编写本地抓取概念验证（POC）代码，实现对 10-20 个真实 AI 工具官网的安全抓取。
*   输出结构化元数据（meta tags, JSON-LD）与干净的网页正文（LLM-Ready），为 Phase 8B AI 智能提取提供高质量的文本输入。

### 2. 严格不做事项（底线约束）
*   **不做 AI 提取**：不调用任何大模型 API。
*   **不做数据库入库**：不写入 `Tool`、`ToolSubmission` 或任何正式表。
*   **不做异步队列**：不引入 BullMQ / Redis 任务消费逻辑，不做 Worker。
*   **不做后台管理界面**：不做任何采集控制台、入库审核界面。

---

## 二、 候选工具评估表

| 工具名称 | GitHub 地址 | 开源许可证 (License) | 技术栈 (Stack) | 是否建议采用 | 角色定位 |
|---|---|---|---|---|---|
| **Crawlee** | `https://github.com/apify/crawlee` | Apache-2.0 | TypeScript / Node.js | **是 (Strongly Recommend)** | 采集调度引擎 (CheerioCrawler / PlaywrightCrawler) |
| **Cheerio** | `https://github.com/cheeriojs/cheerio` | MIT | JavaScript / Node.js | **是 (Strongly Recommend)** | HTML 快速静态解析与通用 Meta/JSON-LD 提取 |
| **Mozilla Readability** | `https://github.com/mozilla/readability` | Apache-2.0 | JavaScript | **是 (Strongly Recommend)** | 网页去噪与主干正文抽取 (需要搭配 jsdom) |
| **Playwright** | `https://github.com/microsoft/playwright` | Apache-2.0 | Cross-language | **是 (Optional Fallback)** | 动态渲染兜底与后续网页截图 (本阶段仅作理论准备) |
| **unpdf** | `https://github.com/unjs/unpdf` | MIT | TypeScript / Node.js | **否 (未来备选)** | 白皮书、PDF 格式文档解析 (本阶段无需引入) |
| **Firecrawl** | `https://github.com/mendableai/firecrawl` | **AGPL-3.0** | TypeScript | **否 (禁止引入源码/私有部署)** | 仅作为外部 API 或产品设计思路的参考 |

---

## 三、 候选工具详细评估

### 1. Crawlee
*   **GitHub**: [apify/crawlee](https://github.com/apify/crawlee)
*   **许可证**: Apache-2.0 (商业友好，极其宽松)
*   **技术栈**: TypeScript / Node.js 原生
*   **可复用能力**: 
    *   内置 `RequestQueue` 请求队列与重试机制。
    *   内置限速 (Rate Limit)、最大并发数 (Autoscaling) 控制，防止 IP 被封。
    *   内置 Cheerio、Playwright 整合，可以一键在静态/动态爬取间切换。
    *   数据可直接存入 `Dataset`，方便本地调试。
*   **不适合部分 / 风险**: 框架较重，API 较多，需要遵循其系统生命周期设计。
*   **结论**: **建议采用**。作为后续正式采集系统（Phase 9）的底层框架，可方便地包装为 BullMQ Job 运行于 Worker 中。

### 2. Cheerio
*   **GitHub**: [cheeriojs/cheerio](https://github.com/cheeriojs/cheerio)
*   **许可证**: MIT (极其宽松)
*   **技术栈**: JavaScript / Node.js
*   **可复用能力**: 
    *   在服务器端以极高的速度解析 HTML，提供 jQuery 风格的选择器。
    *   适合抽取 Title、Meta Description、Favicon、og:image、canonicalUrl 以及 `ld+json` (JSON-LD)。
*   **不适合部分 / 风险**: 无法执行 JavaScript。对于重度依赖单页应用 (SPA) 渲染的网站，无法获取完整 DOM。
*   **结论**: **建议采用**。作为首选的轻量化 HTML 解析工具，能在 90% 的静态页面中以极低消耗提取元数据。

### 3. Mozilla Readability
*   **GitHub**: [mozilla/readability](https://github.com/mozilla/readability)
*   **许可证**: Apache-2.0
*   **技术栈**: JavaScript (Firefox 浏览器阅读模式的核心库)
*   **可复用能力**: 
    *   能够自动识别并剥离网页中的导航栏 (nav)、页脚 (footer)、广告栏、侧边栏等噪点。
    *   输出干净的标题、纯文本正文 (textContent) 或精简的 HTML 结构。
*   **不适合部分 / 风险**: 在 Node.js 环境下运行需要依赖 `jsdom` 来模拟浏览器 DOM 环境，`jsdom` 会有一定的内存占用。
*   **结论**: **建议采用**。这是为大模型 (LLM) 提取结构化数据前进行“文本脱水”的最佳选择，能有效降低 Token 消耗并提升提取准确率。

### 4. Playwright
*   **GitHub**: [microsoft/playwright](https://github.com/microsoft/playwright)
*   **许可证**: Apache-2.0
*   **技术栈**: Node.js API
*   **可复用能力**: 
    *   完美应对单页应用 (React/Vue/Svelte) 动态渲染的场景。
    *   可处理云防护绕过、人机校验兜底，以及未来生成工具缩略图的“网页截图”需求。
*   **风险**: 
    *   安装和运行成本极高：需要下载 Chromium、Firefox 等浏览器二进制文件。
    *   在服务器环境（如 Docker）下需要配置大量 Linux 依赖，内存和 CPU 开销是静态抓取的 10-100 倍。
*   **结论**: **作为 Fallback 兜底方案**。本阶段不作为默认抓取方式，仅在 Cheerio 抓取失败或正文为空时条件启用。

### 5. Firecrawl (特别说明)
*   **许可证**: **AGPL-3.0** (强传染性开源协议)
*   **政策风险**: AGPL-3.0 协议要求任何通过网络与之交互的修改版软件都必须开源其完整源码。**RunToAI 绝对不能引入任何 Firecrawl 的代码，也不能在 Monorepo 中进行本地部署 (Self-Host)**，否则会给商业化项目带来合规风险。
*   **结论**: **不引入**。其核心“网页转 Markdown”思路可通过 Readability + Turndown (或其他 HTML 转 MD 工具) 在本地自研实现。仅可将 Firecrawl Cloud API 作为紧急备用外部服务列入考察。

---

## 四、 最终推荐组合方案

RunToAI 最终确立的采集底层工具链组合为：

$$\text{Crawlee ( CheerioCrawler )} \xrightarrow{\text{Grab HTML}} \text{Cheerio ( Metadata )} \to \text{Readability ( Noise Strip )} \to \text{Playwright ( Fallback )}$$

1.  **调度框架**：使用 `Crawlee` 作为任务调度底座。静态爬取使用 `CheerioCrawler`。
2.  **元数据提取**：使用 `Cheerio` 定向匹配头部 tags 和结构化 JSON-LD 数据。
3.  **文本脱水**：将 Cheerio 抓取的完整 DOM 传入 `jsdom`，使用 `@mozilla/readability` 提取出核心文章或介绍文本。
4.  **动态渲染兜底**：若静态抓取返回 403/401，或 Readability 提取的文本长度过短，则升级使用 `Playwright` 抓取（生产环境下通过配置开关按需触发）。

---

## 五、 后续 Phase 8B / Phase 9 路线规划

1.  **Phase 8B (AI 智能提取)**：
    *   读取 Phase 8A 爬取的干净 txt 正文与 meta 元数据。
    *   使用提示词工程（Prompt Engineering）让大模型（如 Gemini / GPT）输出精准的 `Tool` 字段 JSON（包含价格策略、优缺点、分类映射建议等）。
2.  **Phase 9 (分布式工作流异步化)**：
    *   将 Crawlee 调度模块移入独立的后台 Worker。
    *   使用 `BullMQ` + `Redis` 管理采集任务队列，降低 API 服务器负担，支持重试与调度。

---

## 六、 采集数据合规与存储管理策略

1.  **临时保存与 Git 过滤**：
    *   POC 抓取的第三方网站原始正文大段文本只允许在本地开发阶段临时保存（如放入由 `.gitignore` 规则屏蔽的 `raw/` 临时目录中）。
    *   Git 仓库只允许提交抓取统计报告和最精简的结构化字段信息，严禁把第三方官网的完整网页正文或 HTML 源码当成项目文档长期提交与保存。
2.  **正式系统的受控存储与清理**：
    *   在后续的正式业务中，抓取内容必须直接存入项目数据库的独立受控表（如 `crawled_pages` 临时表）或受控的对象存储中。
    *   必须对抓取正文建立严格的访问权限控制、最大长度截断（如限制在 200,000 字符以内）。
    *   抓取到的临时网页文本在经 AI 结构化提取完毕后，必须按照约定的保留周期（如 7 天）进行物理删除，避免数据无限制膨胀。

