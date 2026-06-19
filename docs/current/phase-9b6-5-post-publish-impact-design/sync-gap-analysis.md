# Sync Gap Analysis

本文档分析 Tool 发布后同步链路的 gap，分为已完成、未完成、不确定、不建议当前做、未来 Worker/BullMQ 可承接五类。

---

## A. 已完成同步（无需做）

| 同步项 | 实现位置 | 说明 |
|--------|---------|------|
| Tool.status → published | `tools.service.ts:266-273` 事务内 | 发布事务内写入 |
| Tool.publishedAt | `tools.service.ts:270` 事务内 | 发布事务内写入 |
| AdminLog(action=publish_tool) | `tools.service.ts:275-290` 事务内 | 发布事务内写入，含完整 metadata |
| Typesense 搜索索引 upsert | `tools.service.ts:295` → `syncSearchIndex()` → `syncTool()` → `upsertTool()` | 发布事务后自动调用，published → upsert |
| Typesense 搜索索引 remove（非 published） | `syncTool()` → `removeTool()` | create/update 时非 published → remove |
| 前台可见性 | API 层 `findPublishedTools` / `findPublishedToolBySlug` 强制 `status: published` | 全站无缓存，发布后立即可见 |
| Sitemap 被动更新 | `apps/web/app/sitemap-tools.xml/route.ts` `force-dynamic` | 每次请求重新生成，始终反映最新数据 |
| llms.txt 被动更新 | `apps/web/app/llms.txt/route.ts` `force-dynamic` | 每次请求重新生成 |
| llms-full.txt 被动更新 | `apps/web/app/llms-full.txt/route.ts` `force-dynamic` | 每次请求重新生成，含精选已发布工具 |
| create bypass prevention | `tools.service.ts:122-126` | `createAdminTool` 拒绝 `status=published` |
| update bypass prevention | `tools.service.ts:160-175` | `updateAdminTool` 拒绝非 published → published |
| 前端 ToolForm bypass prevention | `tool-form.tsx:31-36, 249` | `editableStatuses` 不含 published |
| 搜索查询三重 published 过滤 | `typesense-tool-index.service.ts` | filter_by + Prisma 回查 + 导入过滤 |
| 管理员手动 reindex 入口 | `AdminSearchController` `POST /admin/search/reindex-tools` | 已存在，可手动全量重建 |
| 管理员搜索状态检查入口 | `AdminSearchController` `GET /admin/search/status` | 已存在，可查看 Typesense 健康与文档数 |

---

## B. 未完成同步（Phase 9B7/9B8 可小步实现）

| 同步项 | 当前状态 | 风险 | 建议 |
|--------|---------|------|------|
| 搜索同步失败可观测性 | 失败仅 `logger.warn`，无后台可见 | 中 — 索引不一致时管理员不知情 | Phase 9B7: 发布响应附带 `syncStatus` 或 AdminLog metadata 记录同步结果 |
| 下架 / 回到 draft / archived | 无专用下架 API | 中 — 已发布工具无法通过专用 API 下架 | Phase 9B7: 设计最小下架机制，专用 API + AdminLog + 搜索索引同步 |
| 已发布工具编辑后再审核 | 已 published 工具可通过 PATCH 编辑内容，不触发 QC | 中 — 编辑后可能引入 QC 不合规内容 | Phase 9B7/9B8: 设计已发布工具编辑后的 QC 检查或再审核机制 |

---

## C. 不确定项

| 同步项 | 说明 | 需要确认 |
|--------|------|---------|
| published → archived 转换 | `updateAdminTool` 只阻止 `dto.status === published && existing.status !== published`，其他状态转换（如 published → archived）不阻止 | 是否需要专用下架 API，还是允许通过 PATCH 改 archived？建议专用 API 以写 AdminLog |
| 搜索索引同步失败后的数据一致性 | 同步失败后索引与数据库不一致，但无自动补偿 | 是否需要定时全量 reindex 任务？建议 Phase 9B7 先做手动入口可见性，定时任务等 Worker |

---

## D. 不建议当前实现的项

| 同步项 | 原因 |
|--------|------|
| 自动定时 reindex | 需要 Worker / BullMQ / 定时任务，当前阶段不引入 |
| 发布后自动通知（邮件/Slack） | 需要 Worker / 外部集成，当前阶段不引入 |
| 发布后自动推送搜索引擎 | 需要 Worker / 外部 API 调用，当前阶段不引入 |
| CDN 缓存失效 | 当前无 CDN 缓存，无需做 |
| ISR / 静态再生 | 当前全站 `force-dynamic`，引入 ISR 需大规模改动，不在当前阶段 |
| 发布后自动推送 sitemap 到搜索引擎 | 需要 Worker / 外部 API 调用，当前阶段不引入 |

---

## E. 未来 Worker / BullMQ 可承接的项

| 同步项 | 说明 | 前置条件 |
|--------|------|---------|
| 搜索索引异步同步 | 将 `syncSearchIndex()` 从同步改为异步队列，减少发布响应时间 | Worker / BullMQ |
| 定时全量 reindex | 定时（如每小时）全量重建搜索索引，补偿同步失败 | Worker / BullMQ |
| 发布后异步通知 | 发布后异步通知管理员（邮件/Slack） | Worker / BullMQ + 外部集成 |
| 发布后自动推送 sitemap | 发布后异步推送 sitemap 到 Google/Bing | Worker / BullMQ + 外部 API |
| 发布后自动采集补充信息 | 发布后异步爬取工具官网补充信息 | Worker / BullMQ + 爬虫 |
| 批量发布 | 批量发布多个 Tool | Worker / BullMQ |
| 自动发布 | 基于 QC 结果自动发布 | Worker / BullMQ + AI |

---

## 总结

当前 Phase 9B6 的发布同步链路已覆盖核心路径（Tool 状态、publishedAt、AdminLog、Typesense 搜索索引、前台可见性）。Sitemap 和 llms.txt 通过 `force-dynamic` 被动覆盖，无需主动同步。

主要 gap 在于：
1. 搜索同步失败无后台可观测性（中风险）；
2. 无下架 / 回滚机制（中风险）；
3. 已发布工具编辑后无再审核（中风险）。

这些 gap 可在 Phase 9B7/9B8 用同步方式小步实现，不需要 Worker / BullMQ。

大规模异步同步（定时 reindex、自动通知、自动推送）应等 Worker / BullMQ 引入后再做。
