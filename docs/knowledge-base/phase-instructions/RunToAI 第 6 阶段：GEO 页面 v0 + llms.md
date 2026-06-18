现在进入 RunToAI 第 6 阶段：GEO 页面 v0 + llms.txt。

前提：
第 5 阶段已经完成并验证通过：

* Typesense tools collection 已创建；
* `/api/search/tools` 可用；
* `/admin/search` 可用；
* 工具发布 / 下架可以同步搜索索引；
* `/sitemap.xml`、`/sitemap-tools.xml`、`/sitemap-categories.xml`、`/sitemap-tags.xml`、`/robots.txt` 可访问；
* 首页搜索和热门分类已优化；
* RolesGuard 已实现；
* pnpm lint / build / e2e 均通过。

本阶段目标：

1. 建立 RunToAI 的 GEO/AEO 内容页面基础；
2. 支持场景页、最佳工具页、替代品页、对比页、指南页；
3. 让 GEO 页面可以绑定工具、FAQ、SEO；
4. 生成 `/llms.txt` 和 `/llms-full.txt`；
5. 将 GEO 页面加入 sitemap；
6. 不做 AI 自动生成、不做采集、不做投稿、不做支付。

---

## 一、先提交第 5 阶段

请先执行：

```bash
pnpm db:generate
pnpm db:migrate
pnpm lint
pnpm build
pnpm --filter api test:e2e
git add .
git commit -m "feat: add typesense search sitemap robots and homepage search"
```

如果当前环境不能 git commit，请说明原因，但继续第 6 阶段开发。

---

## 二、数据库模型：GEO 页面基础

请在 Prisma 中新增以下模型和枚举。

### 1. GeoPageType 枚举

支持：

```text
scenario
best_tools
alternatives
comparison
guide
faq
```

含义：

* scenario：场景页，例如“做小红书需要哪些 AI 工具？”
* best_tools：最佳工具页，例如“最好用的 AI 编程工具有哪些？”
* alternatives：替代品页，例如“ChatGPT 替代品有哪些？”
* comparison：对比页，例如“ChatGPT vs Claude”
* guide：指南页，例如“AI 工具怎么选？”
* faq：问答页

### 2. GeoPageStatus 枚举

支持：

```text
draft
published
archived
```

### 3. GeoPage 模型

字段建议：

```text
id
title
slug
type
summary
answerSnippet
content
status
seoTitle
seoDescription
canonicalUrl
sortOrder
publishedAt
createdAt
updatedAt
```

要求：

* slug 唯一；
* 只有 published 页面前台可访问；
* answerSnippet 用于页面顶部一句话答案；
* summary 用于列表摘要；
* content 可以先用 markdown/text 存储；
* seoTitle / seoDescription 可为空，前台有 fallback。

### 4. GeoPageTool 模型

用于 GEO 页面绑定工具。

字段建议：

```text
id
geoPageId
toolId
reason
sortOrder
isRecommended
createdAt
updatedAt
```

要求：

* 一个 GEO 页面可绑定多个工具；
* 一个工具可出现在多个 GEO 页面；
* reason 用于说明为什么推荐这个工具；
* isRecommended 标记是否重点推荐。

### 5. GeoPageFaq 模型

字段建议：

```text
id
geoPageId
question
answer
sortOrder
createdAt
updatedAt
```

### 6. 可选 GeoQuestion 模型

如果实现成本不高，可以新增：

```text
id
question
slug
intent
status
geoPageId
createdAt
updatedAt
```

如果觉得本阶段太大，可以先不做 GeoQuestion，保留到后续。

---

## 三、Seed：新增 GEO 测试数据

请在 seed 中新增 8-12 个 published GEO 页面，覆盖不同类型。

建议示例：

1. 做小红书需要哪些 AI 工具？

   * slug: ai-tools-for-xiaohongshu
   * type: scenario

2. 做短视频需要哪些 AI 工具？

   * slug: ai-tools-for-short-video
   * type: scenario

3. 最好用的 AI 编程工具有哪些？

   * slug: best-ai-coding-tools
   * type: best_tools

4. 最好用的 AI 写作工具有哪些？

   * slug: best-ai-writing-tools
   * type: best_tools

5. ChatGPT 替代品有哪些？

   * slug: chatgpt-alternatives
   * type: alternatives

6. Cursor 替代品有哪些？

   * slug: cursor-alternatives
   * type: alternatives

7. ChatGPT 和 Claude 哪个更好用？

   * slug: chatgpt-vs-claude
   * type: comparison

8. 新手如何选择 AI 工具？

   * slug: how-to-choose-ai-tools
   * type: guide

每个 GEO 页面至少包含：

* title；
* slug；
* type；
* summary；
* answerSnippet；
* content；
* seoTitle；
* seoDescription；
* 2-5 个 FAQ；
* 关联 2-5 个已存在 published 工具。

如果 seed 里找不到足够相关工具，可以优雅跳过关联，但页面本身仍要创建。

---

## 四、后端 API

请新增 GeoModule。

### 公开接口

```text
GET /api/geo-pages
GET /api/geo-pages/:slug
```

`GET /api/geo-pages` 支持：

```text
type
page
limit
```

只返回 published 页面。

`GET /api/geo-pages/:slug`：

* 只返回 published；
* 返回页面详情；
* 返回绑定工具；
* 返回 FAQ；
* 如果不存在返回 404。

### 后台接口

```text
GET /api/admin/geo-pages
GET /api/admin/geo-pages/:id
POST /api/admin/geo-pages
PATCH /api/admin/geo-pages/:id
DELETE /api/admin/geo-pages/:id
```

要求：

* 受 Admin Guard 保护；
* editor / admin / super_admin 可查看和编辑；
* 只有 admin / super_admin 可删除或归档；
* 删除建议软删除为 archived；
* DTO 和 Swagger 注解完整。

本阶段后台接口可以先支持基础字段和 FAQ，工具绑定如果复杂，可以支持 toolIds + reason 的简单结构。

---

## 五、前台页面

新增前台页面：

```text
/geo
/geo/[slug]
```

### 1. /geo 页面

展示 GEO 页面列表。

包含：

* 页面标题：AI 工具使用场景与选型指南
* 页面描述：围绕写作、绘画、视频、编程、办公、营销等场景，帮你快速找到合适的 AI 工具。
* 类型筛选：

  * 场景
  * 最佳工具
  * 替代品
  * 对比
  * 指南
  * FAQ
* GEO 页面卡片列表；
* loading / empty / error 状态。

### 2. /geo/[slug] 页面

页面结构：

1. Breadcrumb；
2. H1；
3. 一句话答案 answerSnippet；
4. 页面摘要 summary；
5. 推荐工具列表；
6. 正文 content；
7. FAQ；
8. 相关工具；
9. 相关分类 / 标签入口；
10. JSON-LD。

工具卡片复用已有 ToolCard。

---

## 六、SEO Metadata 与 JSON-LD

### 1. Metadata

为以下页面实现 generateMetadata：

```text
/geo
/geo/[slug]
```

`/geo/[slug]`：

* 优先使用 seoTitle / seoDescription；
* fallback：

  * title: `{geoPage.title} - RunToAI`
  * description: `RunToAI 为你整理 ${geoPage.title}，推荐相关 AI 工具、使用场景和常见问题。`

### 2. JSON-LD

`/geo/[slug]` 根据页面内容输出：

* BreadcrumbList；
* FAQPage，如果有 FAQ；
* ItemList，如果绑定了工具；
* Article 或 WebPage。

要求：

* JSON-LD 必须合法；
* 不输出 undefined；
* FAQ 为空时不输出 FAQPage；
* 工具为空时不输出 ItemList。

---

## 七、Sitemap 增强

请新增：

```text
/sitemap-geo.xml
```

并更新 `/sitemap.xml`，加入：

```text
/sitemap-geo.xml
```

规则：

* 只包含 published GEO 页面；
* URL 格式：`/geo/[slug]`；
* lastmod 使用 updatedAt；
* archived / draft 不进入 sitemap。

---

## 八、llms.txt 与 llms-full.txt

请实现：

```text
/llms.txt
/llms-full.txt
```

### 1. /llms.txt

面向 AI 搜索引擎的简洁索引文件。

内容应包含：

* 站点名称：RunToAI；
* 站点定位：快速找到适合你的 AI 工具；
* 首页；
* 工具大全；
* 分类入口；
* 重点分类；
* GEO 页面入口；
* 重点 GEO 页面；
* sitemap 地址；
* 更新时间。

格式使用纯文本 / Markdown 风格均可，但要清晰简洁。

示例结构：

```text
# RunToAI

RunToAI is an AI tools directory and discovery platform for finding useful AI tools by category, use case, pricing, and scenario.

## Core Pages
- Home: https://runtoai.cn/
- AI Tools: https://runtoai.cn/tools
- Categories: https://runtoai.cn/categories
- GEO Guides: https://runtoai.cn/geo

## Featured Categories
- AI Chatbots
- AI Writing
- AI Image Generation
- AI Video
- AI Coding
- AI Search
- AI Productivity
- AI Agents

## Featured GEO Pages
- ...
```

开发环境请使用 `NEXT_PUBLIC_SITE_URL`，不要写死生产域名。

### 2. /llms-full.txt

比 llms.txt 更完整。

应包含：

* 站点说明；
* 核心页面；
* 所有一级分类；
* 重点标签；
* published GEO 页面列表；
* featured tools 或最新 published tools；
* sitemap 地址；
* robots 地址。

要求：

* 不要太长；
* 只包含 published 内容；
* 不包含 draft / archived；
* 从数据库动态读取。

---

## 九、后台 GEO 管理页面

请新增后台入口：

```text
/admin/geo-pages
/admin/geo-pages/new
/admin/geo-pages/[id]/edit
```

Sidebar 增加：

```text
GEO 页面
```

### 1. /admin/geo-pages

展示：

* title；
* slug；
* type；
* status；
* 绑定工具数量；
* FAQ 数量；
* updatedAt；
* 操作。

支持：

* type 筛选；
* status 筛选；
* keyword 搜索。

### 2. /admin/geo-pages/new

表单字段：

* title；
* slug；
* type；
* status；
* summary；
* answerSnippet；
* content；
* seoTitle；
* seoDescription；
* FAQ 列表；
* 绑定工具选择；
* 每个绑定工具的推荐理由 reason；
* sortOrder。

### 3. /admin/geo-pages/[id]/edit

支持编辑以上字段。

要求：

* 使用 shadcn/ui；
* 保持后台风格统一；
* 保存成功后提示；
* 失败时显示错误。

---

## 十、首页增加 GEO 入口

在首页增加一个区域：

标题：

```text
按场景找到 AI 工具
```

展示 4-6 个 published GEO 页面卡片。

例如：

* 做小红书需要哪些 AI 工具？
* 做短视频需要哪些 AI 工具？
* ChatGPT 替代品有哪些？
* 最好用的 AI 编程工具有哪些？

点击进入 `/geo/[slug]`。

---

## 十一、测试与验证

完成后执行：

```bash
pnpm db:generate
pnpm db:migrate
pnpm db:seed
pnpm lint
pnpm build
pnpm --filter api test:e2e
```

请补充或更新 e2e 测试，至少覆盖：

1. `GET /api/geo-pages` 返回 published GEO 页面；
2. `GET /api/geo-pages/:slug` 返回详情；
3. draft GEO 页面前台不可见；
4. 未登录访问 `/api/admin/geo-pages` 返回 401；
5. editor 可以创建 GEO 页面；
6. 角色不足删除 GEO 页面返回 403；
7. `/sitemap-geo.xml` 不包含 draft 页面；
8. `/llms.txt` 可访问；
9. `/llms-full.txt` 可访问。

手动验证：

1. `/geo` 可访问；
2. `/geo/chatgpt-alternatives` 可访问；
3. `/admin/geo-pages` 可访问；
4. 新增 GEO 页面成功；
5. 编辑 GEO 页面成功；
6. `/sitemap.xml` 包含 `/sitemap-geo.xml`；
7. `/sitemap-geo.xml` 可访问；
8. `/llms.txt` 可访问；
9. `/llms-full.txt` 可访问；
10. 首页出现 GEO 入口区域。

---

## 十二、本阶段不要做

不要做：

* Worker
* BullMQ
* 单个 URL 采集
* AI 提取
* 入库审核
* 用户投稿完整流程
* 支付
* 商业化
* 自动采集
* 普通用户登录注册
* AI 自动生成 GEO 页面

这些放后续阶段。

---

## 十三、完成后输出

完成后请输出：

1. 修改文件列表；
2. 新增 Prisma models / enums；
3. 新增接口列表；
4. 新增页面列表；
5. GEO 页面类型说明；
6. llms.txt / llms-full.txt 生成规则；
7. sitemap-geo.xml 生成规则；
8. 后台 GEO 页面管理说明；
9. 本地验证结果；
10. 是否有未完成项；
11. 是否可以进入第 7 阶段。
