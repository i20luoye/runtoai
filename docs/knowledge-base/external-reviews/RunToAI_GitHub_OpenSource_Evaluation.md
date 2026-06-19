**RunToAI GitHub 开源项目评估与局部复用建议**

Codex 执行版 | v1.0 | 2026-06-17

# 一、用途

本文档用于发给 Codex，作为 RunToAI 开发过程中筛选、验证、参考或局部复用 GitHub 开源项目的执行依据。

核心策略：不改变 RunToAI 已确定的技术栈，不套完整项目，只局部复用宽松许可证项目中的后台 UI、目录站信息架构、AI 调用层、数据采集与内容提取工具。

# 二、强制原则

1. 不改变 RunToAI 已确定的技术栈。任何模板使用 Supabase、Turso、Convex、Clerk、Exa、Anthropic 等，不代表 RunToAI 要跟随替换。

2. 只允许直接引入 MIT / Apache-2.0 / BSD 等宽松许可证项目代码。

3. GPL / AGPL 项目不要引入代码，只能参考产品思路、交互逻辑、信息架构或 API 设计。

4. 引入任何代码前，Codex 必须重新核验仓库 LICENSE、NOTICE、package license、子目录 license 与依赖 license。

5. 开源 AI 工具列表不能直接作为生产数据源。上线数据必须经过去重、链接校验、分类校验、Logo/截图处理、中文描述重写和人工审核。

6. 所有可复用内容优先“复制思路 + 重新实现”，只有 UI 组件、工具库、确定性脚本可考虑局部引入。

# 三、推荐优先级

**第一批：可以优先采用或局部复用：**shadcn/ui、Vercel AI SDK、Vercel AI Elements、Crawlee + Cheerio + Readability + Playwright 兜底 + unpdf。

**第二批：重点参考，不要整体迁移：**Kiranism / next-shadcn-dashboard-starter、AlbertYang666 / ainav、9d8dev / directory、firekinger / ai-nav-site。

**第三批：只作为数据/分类/灵感来源：**AI-tools-database、awesome-ai-coding-tools、nextjs-directory-site-starter。

**暂不建议早期引入：**LiteLLM / Portkey Gateway。适合二期多模型、多 Key、成本统计、fallback 成熟后再接入。

**禁止直接引入代码：**cult-directory-template 免费版 GPL-2.0；Firecrawl AGPL-3.0。二者最多参考思路。

# 四、项目评估总表

| **项目名称** | **GitHub 地址** | **License** | **技术栈** | **可复用部分** | **不适合部分** | **风险** | **最终建议** |
| --- | --- | --- | --- | --- | --- | --- | --- |
| shadcn/ui | [github.com/shadcn-ui/ui](https://github.com/shadcn-ui/ui) | MIT | React, Tailwind CSS, Radix UI, Next.js ecosystem | UI 组件、表单、弹窗、表格、主题、布局组件，可作为前后台统一组件基础。 | 不是完整后台；没有 RunToAI 所需的业务逻辑、权限、审核、数据模型。 | 组件是拷贝进项目维护，后续升级需要人工同步；需统一设计规范。 | 必须采用：作为 RunToAI 前后台 UI 基础组件库。 |
| Kiranism / next-shadcn-dashboard-starter | [github.com/Kiranism/next-shadcn-dashboard-starter](https://github.com/Kiranism/next-shadcn-dashboard-starter) | MIT | Next.js 16, TypeScript, Tailwind v4, shadcn/ui, Clerk, Sentry, TanStack, Zustand, Recharts | 后台布局、侧边栏、数据表、图表、RBAC 页面结构、项目分层、管理后台页面组织方式。 | Clerk、Billing、Organization 等不一定符合现有方案；不要整体替换技术栈。 | Next.js 16/React 新特性可能比当前项目激进；认证和组织模块耦合较重。 | 优先参考：提取后台 UI 与目录结构，不直接整体迁移。 |
| arhamkhnz / next-shadcn-admin-dashboard | [github.com/arhamkhnz/next-shadcn-admin-dashboard](https://github.com/arhamkhnz/next-shadcn-admin-dashboard) | MIT | Next.js 16, TypeScript, Tailwind v4, shadcn/ui, Zod, React Hook Form, Zustand, TanStack | 仪表盘、主题切换、登录注册页、角色权限 UI、数据表样式。 | 业务完整度较弱，RBAC 仍偏模板化。 | 更偏视觉模板，不适合作为核心架构。 | 作为后台视觉参考：可借鉴页面样式，不作为主模板。 |
| Vercel AI Elements | [github.com/vercel/ai-elements](https://github.com/vercel/ai-elements) | Apache-2.0 | React, shadcn/ui, Vercel AI SDK | 聊天窗口、消息流、代码块、Reasoning、Prompt 输入框、模型选择器、AI 交互组件。 | 不是完整业务后台，也不提供工具目录、审核和数据管理能力。 | 与 Vercel AI SDK 生态绑定较深；需要跟随 AI SDK 版本变化。 | 推荐采用：用于 RunToAI 的 AI 助手、工具对比问答、AI 体验页。 |
| AlbertYang666 / ainav | [github.com/AlbertYang666/ainav](https://github.com/AlbertYang666/ainav) | MIT | Next.js 16, TypeScript, Tailwind v4, React 19, NextAuth v5, Supabase | AI 导航分类、搜索、多语言、工具提交审核、评分评论、后台、工具对比、SEO 页面思路。 | Supabase / NextAuth 不一定匹配当前技术栈；不要直接替换现有架构。 | 数据质量、代码成熟度、业务安全性需要本地验证。 | 强烈建议参考：重点看 AI 导航信息架构、分类、提交审核和 SEO 页面。 |
| 9d8dev / directory | [github.com/9d8dev/directory](https://github.com/9d8dev/directory) | MIT | Next.js 14+, shadcn/ui, Tailwind, Turso, Drizzle, Anthropic, Exa | 目录站资源模型、管理后台、AI 自动补全元数据、批量导入、搜索/筛选。 | Turso、Exa、Anthropic 不应因为模板而强行引入。 | 外部 API 成本；架构可能和 RunToAI 既定技术栈不一致。 | 推荐参考：尤其学习“目录站 + AI 增强元数据”的产品设计。 |
| firekinger / ai-nav-site | [github.com/firekinger/ai-nav-site](https://github.com/firekinger/ai-nav-site) | MIT | Next.js 15, React 19, Tailwind v4, TypeScript | AI 工具列表结构、分类页、详情页、提交页、sitemap、SEO 结构。 | 项目规模较小，生产级可靠性未知。 | 工具数据来源和更新质量需要谨慎验证。 | 可参考数据结构和 SEO 路由，不建议直接复用核心代码。 |
| AbdulBasit313 / nextjs-directory-site-starter | [github.com/AbdulBasit313/nextjs-directory-site-starter](https://github.com/AbdulBasit313/nextjs-directory-site-starter) | MIT | Next.js 15, Tailwind v4, shadcn-compatible UI, JSON data | 极简目录站结构、JSON 数据驱动、首页区块。 | 功能太基础，没有后台、审核、AI 相关能力。 | 适合小站，不适合 RunToAI 完整平台。 | 只作为轻量目录结构参考。 |
| Durgesh-Vaigandla / AI-tools-database | [github.com/Durgesh-Vaigandla/AI-tools-database](https://github.com/Durgesh-Vaigandla/AI-tools-database) | MIT | JSON, scripts, static data, simple web display | AI 工具数据 Schema、分类 Schema、校验脚本、数据质量规则。 | 数据量较小，不足以作为 RunToAI 主数据源。 | 覆盖不足；工具信息可能过期；必须人工二次清洗。 | 适合作为数据字段设计参考，不直接当主库。 |
| ai-for-developers / awesome-ai-coding-tools | [github.com/ai-for-developers/awesome-ai-coding-tools](https://github.com/ai-for-developers/awesome-ai-coding-tools) | MIT | Markdown Awesome List | AI 编程工具分类、开发者工具标签体系、竞品补充。 | 只覆盖 AI Coding，不覆盖全品类 AI 工具。 | 外链有效性、商业推广混杂、信息过期。 | 可作为“AI 编程工具”垂类数据源参考。 |
| Vercel AI SDK | [github.com/vercel/ai](https://github.com/vercel/ai) | Apache-2.0 | TypeScript, Next.js, React, Node, provider-agnostic AI SDK | 流式输出、多模型 Provider 抽象、工具调用、前端 hooks、Agent/Chat 体验。 | 不负责复杂模型成本管理、用户额度、统一网关治理。 | API 版本变化较快，需要锁版本并写适配层。 | 推荐作为 RunToAI 的首选 AI 调用 SDK。 |
| BerriAI / LiteLLM | [github.com/BerriAI/litellm](https://github.com/BerriAI/litellm) | MIT；enterprise 目录除外 | Python, Proxy Server, OpenAI-compatible API, multi-model gateway | 多模型统一接口、成本统计、Key 管理、Fallback、负载均衡、OpenAI 格式兼容。 | 会增加独立服务，不是纯 Next.js 内部库。 | enterprise 目录许可证不同；部署和运维复杂度上升。 | 二期考虑：模型供应商很多时再引入，不要一开始增加复杂度。 |
| Portkey-AI / gateway | [github.com/portkey-ai/gateway](https://github.com/portkey-ai/gateway) | MIT | AI Gateway, multi-model routing, guardrails, fallback, observability | 模型路由、重试、Fallback、Guardrails、调用观测。 | 如果早期只用 AI SDK + 少量 Provider，会过度设计。 | 网关层复杂度、生态绑定、额外部署维护。 | 和 LiteLLM 二选一，不建议两个都上。 |
| Apify / Crawlee | [github.com/apify/crawlee](https://github.com/apify/crawlee) | Apache-2.0 | Node.js, TypeScript, Playwright, Puppeteer, Cheerio, JSDOM | AI 工具官网抓取、批量采集、队列、反爬处理、HTML/PDF/图片下载。 | 不应直接用于违反网站条款或高频爬取。 | 合规、反爬、代理成本、站点封禁。 | 推荐作为 RunToAI 数据采集管线核心工具。 |
| mozilla / readability | [github.com/mozilla/readability](https://github.com/mozilla/readability) | Apache-2.0 | JavaScript, HTML main-content extraction | 从工具官网、博客、文档页抽取正文、标题、作者、日期。 | 对复杂落地页、导航页、价格页结构化能力有限。 | 抽取结果不稳定，需要人工或 LLM 校验。 | 推荐搭配 Crawlee 使用，负责正文提取。 |
| cheeriojs / cheerio | [github.com/cheeriojs/cheerio](https://github.com/cheeriojs/cheerio) | MIT | Node.js, HTML/XML parser, jQuery-like API | 抽取 title、meta、canonical、logo、价格文本、FAQ、结构化数据。 | 不能执行 JavaScript，动态页面不适合。 | 选择器规则容易失效，需要配置化与回归检查。 | 推荐采用：用于确定性网页字段抽取。 |
| microsoft / playwright | [github.com/microsoft/playwright](https://github.com/microsoft/playwright) | Apache-2.0 | Browser automation, Chromium, Firefox, WebKit | 动态网页渲染、截图、登录态验证、复杂页面抓取。 | 不适合所有采集都用，成本高。 | 占资源、容易遇到验证码和反爬。 | 作为 Crawlee / Cheerio 的兜底方案，不要默认全站使用。 |
| unjs / unpdf | [github.com/unjs/unpdf](https://github.com/unjs/unpdf) | MIT | JavaScript, PDF.js, Node/Deno/Bun/Browser | PDF 文档解析、AI 工具白皮书/文档/报告抽取。 | 不适合扫描件 OCR。 | PDF 格式复杂时抽取质量不稳定。 | 推荐加入内容提取工具箱。 |
| nolly-studio / cult-directory-template | [github.com/nolly-studio/cult-directory-template](https://github.com/nolly-studio/cult-directory-template) | 免费版 GPL-2.0；付费商业授权 | Next.js, shadcn/ui, Supabase, Vercel AI SDK | 目录站筛选、提交、AI enrichment、后台 gating 思路。 | GPL 版不能引入代码；商业版需要购买授权。 | GPL 代码污染风险；商业授权条款需确认。 | 只参考思路；除非购买商业授权，否则不要复用代码。 |
| Firecrawl | [github.com/mendableai/firecrawl](https://github.com/mendableai/firecrawl) | AGPL-3.0 | Crawling API, Markdown, structured extraction, LLM-ready scraping | 网页转 Markdown、搜索/抓取 API 设计、结构化抽取思路。 | AGPL 代码不要引入 RunToAI 项目。 | AGPL 服务端开源义务、商业合规、内容版权风险。 | 只参考产品/API 思路；如要用，优先评估托管 API 和商业条款。 |

# 五、给 Codex 的执行任务建议

1. 为每个“推荐采用/参考”的项目建立一个 docs/opensource-evaluation/ 记录文件。

2. 对每个仓库执行：查看 LICENSE、README、package.json、目录结构、最近提交、issues、核心模块。

3. 输出三类结论：Adopt、Reference only、Reject。

4. 对 Adopt 项目，只提取最小必要模块，不整体迁移。

5. 对 Reference only 项目，写一份 RunToAI 自研实现方案，不复制其代码。

6. 对 GPL/AGPL 项目，在代码评审中加入拦截规则，避免误复制。

7. 建议先落地四个方向：后台模板、AI 导航数据模型、AI SDK 调用层、网页内容提取 pipeline。

# 六、最终建议

* 用 shadcn/ui 建立统一前后台组件规范。
* 参考 Next.js + shadcn 后台模板搭建管理后台，但不迁移它们的认证、支付、数据库方案。
* 参考 ainav、directory、ai-nav-site 的 AI 导航信息架构，自研 RunToAI 的工具分类、详情页、提交审核、评分评论、SEO 页面。
* 用 Vercel AI SDK 做早期 AI 调用；暂不引入复杂模型网关。
* 用 Crawlee、Cheerio、Readability、Playwright、unpdf 建立内容采集和抽取 pipeline。
* GPL / AGPL 项目仅参考思路，禁止复制代码。