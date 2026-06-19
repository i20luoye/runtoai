现在进入 RunToAI 第 5 阶段：Typesense 搜索索引、Sitemap / robots、角色权限细化与首页导航体验优化。

前提：
第 5 阶段前置修复包已经完成并验证通过：

* PostgreSQL 本地端口已统一为 localhost:5433
* docs/current/README.md 已创建
* packages/types 已整理基础共享类型
* apps/web/lib/api 已增强基础容错
* pnpm db:generate 通过
* pnpm db:migrate 通过
* pnpm lint 通过
* pnpm build 通过
* pnpm --filter api test:e2e 通过
* /api/health/db、/api/health/redis、/api/health/typesense 全部正常
* 后台登录和已有页面正常

本阶段目标：

1. 接入 Typesense，让工具搜索进入搜索索引；
2. 生成 sitemap.xml 和 robots.txt，为 SEO 收录做准备；
3. 完成基础角色权限细化；
4. 优化首页导航体验；
5. 不做采集系统、不做 AI 提取、不做完整投稿、不做支付。

---

## 一、先提交前置修复包

请先执行：

```bash
pnpm lint
pnpm build
pnpm --filter api test:e2e
git add .
git commit -m "chore: stabilize config docs types and api client"
```

如果当前环境不能 git commit，请说明原因，但继续第 5 阶段开发。

---

## 二、处理 Next.js middleware 命名提示

当前 build 仍提示 Next 建议把 `middleware` 改为 `proxy`。

请做一次评估：

1. 如果当前 Next.js 版本仍支持 middleware，且迁移风险较高，可以保持不变；
2. 如果当前版本官方推荐改为 proxy，且可以安全迁移，请迁移；
3. 无论是否迁移，都必须保证：

   * 未登录访问 `/admin/tools` 仍跳转 `/admin/login`
   * 登录后访问 `/admin/tools` 正常
   * 后台 API 401 处理不被破坏
4. 迁移或保留后，执行 `pnpm build` 验证。

不要因为这个提示破坏后台登录逻辑。

---

## 三、Typesense 搜索索引

请实现 RunToAI 工具搜索基础能力。

### 1. 后端新增 SearchModule

新增或整理以下模块：

* SearchModule
* TypesenseToolIndexService
* SearchSyncService
* SearchController
* AdminSearchController

### 2. Typesense tools collection

创建 `tools` collection。

字段建议包括：

```text
id
name
slug
website
logoUrl
shortDescription
pricingType
status
categorySlugs
categoryNames
tagSlugs
tagNames
isFeatured
publishedAt
updatedAt
createdAt
```

要求：

1. 只索引 `published` 工具；
2. `draft / pending_review / rejected / archived` 不进入索引；
3. 工具更新后可以重新同步；
4. 工具下架后要从索引删除，或确保搜索结果不可见；
5. Typesense 连接失败时有明确错误；
6. Typesense 失败不能影响 API 服务启动；
7. 搜索索引字段和现有 Prisma 数据结构保持一致。

### 3. 新增后端接口

新增公开搜索接口：

```text
GET /api/search/tools
```

支持 query：

```text
q
category
tag
pricingType
page
limit
```

返回：

```text
items
total
page
limit
totalPages
```

新增后台搜索管理接口：

```text
GET /api/admin/search/status
POST /api/admin/search/reindex-tools
POST /api/admin/search/sync-tool/:id
DELETE /api/admin/search/tools/:id
```

要求：

* `GET /api/admin/search/status` 返回 Typesense 连接状态、tools collection 是否存在、文档数量；
* `POST /api/admin/search/reindex-tools` 清空并重建工具索引；
* `POST /api/admin/search/sync-tool/:id` 同步单个工具；
* `DELETE /api/admin/search/tools/:id` 从索引删除单个工具；
* 后台搜索管理接口必须受 Admin Guard 和角色权限保护。

### 4. 工具发布 / 更新联动

在后台工具创建 / 更新接口中加入搜索同步逻辑：

1. 如果工具状态为 `published`，调用 `SearchSyncService.syncTool(toolId)`；
2. 如果工具从 `published` 改为 `draft / rejected / archived`，从 Typesense 删除；
3. 如果同步失败，不要导致工具保存失败；
4. 同步失败要记录日志，至少使用 Nest Logger；
5. 后续可扩展 search_sync_logs，本阶段不强制建表。

---

## 四、前台搜索体验

### 1. 首页搜索框

优化首页 Hero 区搜索框：

* placeholder：`搜索 AI 工具、场景或关键词`
* 输入关键词后跳转 `/tools?q=关键词`
* 空关键词时跳转 `/tools`
* 搜索框下方展示热门分类入口

### 2. /tools 页面使用搜索接口

让 `/tools` 页面优先调用：

```text
GET /api/search/tools
```

支持：

* q 搜索；
* category 筛选；
* tag 筛选；
* pricingType 筛选；
* page 分页；
* 清空筛选；
* loading 状态；
* empty 状态；
* error 状态。

如果 Typesense 搜索失败，可以 fallback 到原来的 `/api/tools` 数据库筛选接口，避免页面白屏。

### 3. 搜索结果卡片

工具卡片展示：

* 工具名称；
* 简介；
* Logo；
* 分类；
* 标签；
* pricingType；
* 官网按钮；
* 查看详情按钮。

---

## 五、Sitemap / robots.txt

实现 SEO 收录基础。

建议在 Next.js web 侧实现以下路由：

```text
/sitemap.xml
/sitemap-tools.xml
/sitemap-categories.xml
/sitemap-tags.xml
/robots.txt
```

### 1. sitemap.xml

作为 sitemap index，包含：

```text
/sitemap-tools.xml
/sitemap-categories.xml
/sitemap-tags.xml
```

### 2. sitemap-tools.xml

规则：

* 只包含 `published` 工具；
* URL 格式：`/tools/[slug]`；
* `lastmod` 使用工具 `updatedAt`；
* 不包含 draft、pending_review、rejected、archived 工具。

### 3. sitemap-categories.xml

规则：

* 包含所有启用分类；
* URL 格式：`/categories/[slug]`；
* `lastmod` 可使用 updatedAt。

### 4. sitemap-tags.xml

规则：

* 包含所有标签；
* URL 格式：`/tags/[slug]`；
* `lastmod` 可使用 updatedAt。

### 5. robots.txt

从环境变量读取站点地址：

```text
NEXT_PUBLIC_SITE_URL
```

开发环境输出：

```text
User-agent: *
Allow: /
Sitemap: http://localhost:3000/sitemap.xml
```

生产环境应能输出：

```text
User-agent: *
Allow: /
Sitemap: https://runtoai.cn/sitemap.xml
```

---

## 六、基础角色权限细化

当前已有 Admin Guard，请新增或完善 RolesGuard。

### 1. 支持角色

```text
super_admin
admin
editor
reviewer
```

### 2. 新增 Decorator

```ts
@Roles('admin', 'super_admin')
```

### 3. 权限规则

请按以下规则实现：

| 接口                                   | 允许角色                         |
| ------------------------------------ | ---------------------------- |
| GET /api/admin/tools                 | editor / admin / super_admin |
| POST /api/admin/tools                | editor / admin / super_admin |
| PATCH /api/admin/tools/:id           | editor / admin / super_admin |
| POST /api/admin/categories           | admin / super_admin          |
| PATCH /api/admin/categories/:id      | admin / super_admin          |
| POST /api/admin/tags                 | admin / super_admin          |
| PATCH /api/admin/tags/:id            | admin / super_admin          |
| GET /api/admin/search/status         | admin / super_admin          |
| POST /api/admin/search/reindex-tools | admin / super_admin          |
| POST /api/admin/search/sync-tool/:id | admin / super_admin          |
| DELETE /api/admin/search/tools/:id   | admin / super_admin          |

未登录返回 401。
角色不足返回 403。

### 4. 测试账号

Seed 中如果只有 super_admin，可以保持不变。
如方便，可新增一个 editor 测试账号和 admin 测试账号，用于 e2e 权限测试。

---

## 七、首页导航体验优化

优化首页 `/`，让它更像 RunToAI AI 工具导航平台。

首页结构建议：

### 1. Hero 区

标题：

```text
快速找到适合你的 AI 工具
```

副标题：

```text
RunToAI 收录 AI 写作、AI 绘画、AI 视频、AI 编程、AI 搜索、AI Agent 等实用工具，帮你按场景快速发现值得使用的 AI 应用。
```

包含：

* 主搜索框；
* 主按钮：浏览 AI 工具；
* 次按钮：提交 AI 工具。

### 2. 热门分类

展示 10 个核心分类：

```text
AI 聊天助手
AI 写作文本
AI 图像绘画
AI 视频动画
AI 编程开发
AI 搜索研究
AI 办公效率
AI PPT 演示
AI 自动化 Agent
AI 营销 SEO
```

点击进入 `/categories/[slug]`。

### 3. 推荐工具

展示 `isFeatured = true` 且 `published` 的工具。
如果没有足够推荐工具，展示最新 published 工具。

### 4. 最新工具

展示最新 published 工具。

### 5. 热门标签

展示常用标签，点击进入 `/tags/[slug]`。

### 6. 提交工具入口

展示一个“提交 AI 工具”入口，跳转 `/submit`。
本阶段 `/submit` 可以仍是占位页，但入口要存在。

UI 要求：

* 背景：`#f7f3ef`
* 卡片背景：`#fffdf9`
* 使用项目绿色主色
* 保持极简、现代、科技感
* 使用 shadcn/ui
* loading / error / empty 状态完整

---

## 八、后台搜索管理入口

在后台 Sidebar 增加：

```text
搜索索引
```

路径：

```text
/admin/search
```

页面功能：

1. 显示 Typesense 连接状态；
2. 显示 tools collection 状态；
3. 显示索引文档数量；
4. 按钮：重建工具索引；
5. 重建时有 loading；
6. 成功 / 失败有提示；
7. 仅 admin / super_admin 可访问。

---

## 九、测试与验证

完成后执行：

```bash
pnpm db:generate
pnpm db:migrate
pnpm lint
pnpm build
pnpm --filter api test:e2e
```

请补充或更新 e2e 测试，至少覆盖：

1. 未登录访问 `/api/admin/search/status` 返回 401；
2. 角色不足访问搜索重建接口返回 403；
3. super_admin 可以访问搜索状态；
4. super_admin 可以触发 reindex；
5. `/api/search/tools?q=chatgpt` 返回正常结构；
6. draft 工具不出现在搜索结果中。

手动验证：

1. 登录后台；
2. 访问 `/admin/search` 正常；
3. 点击“重建工具索引”成功；
4. 访问 `/api/admin/search/status` 返回 Typesense 状态；
5. 访问 `/api/search/tools?q=chatgpt` 有结果；
6. 访问 `/tools?q=chatgpt` 正常；
7. 访问 `/tools?category=ai-chatbots` 正常；
8. 首页搜索框跳转正常；
9. `/sitemap.xml` 可访问；
10. `/sitemap-tools.xml` 可访问；
11. `/sitemap-categories.xml` 可访问；
12. `/sitemap-tags.xml` 可访问；
13. `/robots.txt` 可访问；
14. sitemap 中不包含 draft 工具；
15. 工具发布后能进入搜索索引；
16. 工具下架后不在搜索结果中。

---

## 十、本阶段不要做

不要做：

* Worker
* BullMQ
* 单个 URL 采集
* AI 提取
* 入库审核
* 用户投稿完整流程
* 支付
* 商业化
* GEO 页面
* llms.txt
* 自动采集
* 普通用户登录注册

这些放后续阶段。

---

## 十一、完成后输出

完成后请输出：

1. 修改文件列表；
2. 新增接口列表；
3. 新增页面列表；
4. Typesense collection 字段；
5. Sitemap 生成规则；
6. robots.txt 生成规则；
7. 角色权限说明；
8. 后台搜索管理页面说明；
9. 本地验证结果；
10. 是否有未完成项；
11. 是否可以进入第 6 阶段。
