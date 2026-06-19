# Post-Publish Impact Map

本文档列出 Tool 发布后的所有影响面，标注当前覆盖状态、实现位置、风险和后续建议。

---

## 影响面总表

| 影响面 | 当前是否覆盖 | 当前实现位置 | 风险 | 后续建议 |
|--------|-------------|-------------|------|---------|
| 前台可见性 | ✅ 已覆盖 | API 层 `findPublishedTools` / `findPublishedToolBySlug` 强制 `status: published` | 低 — 无缓存，发布后立即可见 | 无需做 |
| 工具详情 | ✅ 已覆盖 | API 层 `findPublishedToolBySlug` 强制 `status: published` | 低 — 非 published 返回 404 | 无需做 |
| Typesense 搜索索引 | ✅ 已覆盖 | `syncSearchIndex()` 在发布事务后自动调用，`syncTool()` 按 status upsert/remove | 中 — 同步失败仅 warn，不阻断发布但索引可能不一致 | Phase 9B7: 增加同步失败可观测性 |
| Sitemap | ✅ 被动覆盖 | `apps/web/app/sitemap-tools.xml/route.ts`，`force-dynamic` 每次请求重新生成 | 低 — 无缓存，始终反映最新数据 | 无需做（但高流量下有性能风险，见下文） |
| llms.txt | ✅ 被动覆盖 | `apps/web/app/llms.txt/route.ts`，`force-dynamic` | 低 — 不含工具列表 | 无需做 |
| llms-full.txt | ✅ 被动覆盖 | `apps/web/app/llms-full.txt/route.ts`，`force-dynamic`，含精选已发布工具 | 低 — 始终反映最新数据 | 无需做（但高流量下有性能风险） |
| Redis / 页面缓存 | ✅ 不适用 | 全站 `force-dynamic` + `cache: "no-store"`，无任何缓存层 | 低 — 无缓存无需清理 | 未来引入缓存时需设计失效策略 |
| 首页 | ✅ 已覆盖 | `app/page.tsx` 通过 API 获取最新/推荐工具，API 强制 published | 低 — 无缓存 | 无需做 |
| 分类页 | ✅ 已覆盖 | `app/categories/[slug]/page.tsx` 通过 API 获取，API 强制 published | 低 — 无缓存 | 无需做 |
| 标签页 | ✅ 已覆盖 | `app/tags/[slug]/page.tsx` 通过 API 获取，API 强制 published | 低 — 无缓存 | 无需做 |
| GEO 页面 | ⚠️ 间接 | GEO 页面有独立 `status` 字段，Tool 发布不直接影响 GEO 页面状态 | 低 — GEO 页面与 Tool 是 M:N 关联，各自独立发布 | 无需做（GEO 页面有独立发布流程） |
| AdminLog | ✅ 已覆盖 | 发布事务内写入 `action: 'publish_tool'` | 低 — 有索引可查 | 无需做 |
| 下架 / 回滚 | ❌ 未覆盖 | 无下架 API，无 draft 回滚 API | 中 — 已发布工具无法通过 API 下架 | Phase 9B7: 设计最小下架 / 回到 draft 机制 |
| 失败补偿 | ❌ 未覆盖 | 搜索同步失败仅 warn，无重试，无后台可见 | 中 — 索引可能不一致且管理员不知情 | Phase 9B7: 增加同步失败后台可见 + 手动 reindex 入口（已有 admin/search/reindex-tools） |
| 运维可观测性 | ⚠️ 部分 | `AdminSearchController` 提供 status/reindex 入口，但发布同步失败无后台通知 | 中 — 同步失败静默 | Phase 9B7: 发布响应中附带 syncStatus 或在 AdminLog 中记录同步结果 |

---

## 详细说明

### 1. 前台可见性

**当前状态**：已覆盖。

前台所有页面（首页、工具列表、工具详情、分类页、标签页）通过公开 API 获取数据，API 层强制 `status: ToolStatus.published` 过滤。全站 `force-dynamic` + `cache: "no-store"`，无任何缓存层，发布后立即可见。

**风险**：低。无缓存延迟。

**后续建议**：无需做。未来如引入 ISR 或 CDN 缓存，需设计缓存失效策略。

### 2. Typesense 搜索索引

**当前状态**：已覆盖。

`syncSearchIndex()` 在发布事务后自动调用。`syncTool()` 检查 `tool.status`：published → upsert，非 published → remove。查询侧有三重 published 过滤。

**风险**：中。同步失败仅 `logger.warn`，不阻断发布流程，但索引可能与数据库不一致。管理员需主动检查 `GET /admin/search/status` 或手动 `POST /admin/search/reindex-tools`。

**后续建议**：Phase 9B7 增加同步失败可观测性（如在发布响应中附带 `syncStatus` 或在 AdminLog metadata 中记录同步结果）。

### 3. Sitemap

**当前状态**：被动覆盖。

Sitemap 由 Next.js 路由处理器动态生成（`force-dynamic`），每次请求重新生成，通过 API 获取已发布工具。不由发布事件触发，但被请求时始终反映最新数据。

**风险**：低。无缓存延迟。但高流量下每次请求都全量查询 API（`getAllPublishedTools` 分页拉取所有工具），有性能风险。

**后续建议**：无需立即做。未来如遇性能问题，可考虑引入 sitemap 缓存（如 `revalidate: 3600`）或构建时生成。

### 4. llms.txt / llms-full.txt

**当前状态**：被动覆盖。

与 sitemap 类似，`force-dynamic` 每次请求重新生成。`llms-full.txt` 包含精选已发布工具（featured 优先，fallback 取前 12 个）。

**风险**：低。与 sitemap 相同的性能风险。

**后续建议**：无需立即做。

### 5. Redis / 页面缓存

**当前状态**：不适用。

全站 `force-dynamic` + `cache: "no-store"`，无任何缓存层。Schema 中无缓存相关模型。

**风险**：低。无缓存无需清理。但这也意味着每次请求都回源 API，高流量下有性能风险。

**后续建议**：未来引入缓存时需设计失效策略。当前阶段不做。

### 6. GEO 页面

**当前状态**：间接。

GEO 页面有独立 `status` 字段（`GeoPageStatus: draft / published / archived`），与 Tool 是 M:N 关联。Tool 发布不直接影响 GEO 页面状态。GEO 页面有独立发布流程。

**风险**：低。

**后续建议**：无需做。

### 7. AdminLog

**当前状态**：已覆盖。

发布事务内写入 `AdminLog(action: 'publish_tool')`，含完整 metadata。有 `@@index([entityType, entityId])` 和 `@@index([adminId, createdAt])` 索引。

**风险**：低。

**后续建议**：无需做。

### 8. 下架 / 回滚

**当前状态**：未覆盖。

当前无下架 API（published → archived/draft），无回滚 API。已发布工具只能通过普通 PATCH 修改内容（允许 `status=published` 编辑），但不能改回 draft 或 archived（因为 `updateAdminTool` 对非 published → published 的转换会拒绝，但 published → archived 的转换是允许的——实际上 `updateAdminTool` 只阻止 `dto.status === published && existing.status !== published`，其他状态转换不阻止）。

**风险**：中。已发布工具如需下架，需直接操作数据库或通过 PATCH 改为 archived。

**后续建议**：Phase 9B7 设计最小下架机制（专用 `POST /api/admin/tools/:id/unpublish` 或类似），写入 AdminLog，同步搜索索引。

### 9. 失败补偿

**当前状态**：未覆盖。

搜索同步失败仅 `logger.warn`，无重试机制，无后台通知。管理员需主动检查搜索状态。

**风险**：中。索引可能不一致且管理员不知情。

**后续建议**：Phase 9B7 增加同步失败后台可见性。已有 `POST /admin/search/reindex-tools` 可手动全量重建，但需管理员主动操作。

### 10. 运维可观测性

**当前状态**：部分覆盖。

`AdminSearchController` 提供 `GET /admin/search/status`（Typesense 健康与文档数）和 `POST /admin/search/reindex-tools`（全量重建）。但发布时的同步失败无后台通知，发布响应中不包含同步结果。

**风险**：中。同步失败静默。

**后续建议**：Phase 9B7 在发布响应中附带 `syncStatus` 或在 AdminLog metadata 中记录同步结果。
