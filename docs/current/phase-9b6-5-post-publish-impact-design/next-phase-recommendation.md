# Next Phase Recommendation

本文档给出 Phase 9B6.5 之后的下一阶段推荐。

---

## 推荐顺序

### Phase 9B7：最小下架 / 回滚 + 同步可观测性

**推荐优先级**：最高

**理由**：
1. 当前已发布工具无法通过专用 API 下架，是最大的功能 gap；
2. 搜索同步失败无后台可见性，索引不一致风险需要可观测性补丁；
3. 这两项都可以用同步方式小步实现，不需要 Worker / BullMQ；
4. 下架机制与发布机制对称，复用现有架构（专用 API + AdminLog + 搜索索引同步）。

**建议内容**：
- `POST /api/admin/tools/:id/unpublish`（或 `archive`）— super_admin only，confirm=true，写 AdminLog(action=unpublish_tool)，同步搜索索引（remove）。
- 发布响应中附带 `syncStatus: 'synced' | 'failed'`，或在 AdminLog metadata 中记录搜索同步结果。
- Admin 列表页或详情页显示搜索同步状态。

**不做**：
- 不做自动下架；
- 不做批量下架；
- 不做 Worker / BullMQ；
- 不做定时 reindex。

---

### Phase 9B8：已发布工具编辑后再审核

**推荐优先级**：中

**理由**：
1. 当前已 published 工具可通过 PATCH 编辑内容，不触发 QC；
2. 编辑后可能引入 QC 不合规内容（如清空 overview、删除 FAQ）；
3. 但当前编辑频率低，风险可控。

**建议内容**：
- 已 published 工具编辑后，可选触发 QC 检查（不阻断，仅提示）；
- 或设计 "编辑后需重新审核" 机制（published → pending_review → publish）。

**不做**：
- 不做自动审核；
- 不做 AI 审核；
- 不做 Worker / BullMQ。

---

### Phase 9C：最小 Sync 设计（未来）

**推荐优先级**：低（等 Worker / BullMQ）

**理由**：
1. 当前同步方式（发布事务后直接调用 `syncSearchIndex`）在工具数量少时性能足够；
2. 大规模异步同步应等 Worker / BullMQ 引入后再做；
3. 当前搜索同步失败仅 warn，已有手动 reindex 入口补偿。

**建议内容**：
- 引入 BullMQ 队列，将 `syncSearchIndex` 改为异步任务；
- 定时全量 reindex 任务；
- 发布后异步通知。

**前置条件**：
- Worker / BullMQ 基础设施就绪；
- Redis 已配置（当前已有 Redis 容器，但未在 API 中使用 BullMQ）。

---

## 不推荐的候选

| 候选 | 不推荐原因 |
|------|-----------|
| 暂停发布链路，回到前台展示质量检查 | 当前发布链路已验证 10/10 通过，无需暂停 |
| Phase 9B7: Sitemap / llms 发布后手动刷新设计 | Sitemap / llms 已通过 `force-dynamic` 被动覆盖，无需主动刷新 |
| Phase 9B7: 发布后搜索同步可观测性 | 已纳入 Phase 9B7 推荐（与下架机制一起做） |

---

## 总结

推荐下一阶段为 **Phase 9B7：最小下架 / 回滚 + 同步可观测性**。

理由：
1. 下架是当前最大的功能 gap，与发布机制对称，复用现有架构；
2. 同步可观测性是当前最大的运维风险，可用同步方式小步实现；
3. 两项都不需要 Worker / BullMQ，符合当前阶段边界；
4. 完成后发布链路将形成完整闭环（发布 → 编辑 → 下架），可考虑进入 Phase 9C（Worker / BullMQ）。
