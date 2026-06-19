# ADR: Phase 9B8A published edit review storage decision

## Status

Proposed

---

## Context

在完成对已发布（`published`）工具日常编辑后的 QC / 再审核机制的设计（Phase 9B8）后，我们面临一个核心的技术选型问题：**如何持久化存储和推导已发布工具的「待复核（reviewRequired）」状态？**

目前系统已实现的首次发布 API 和下架 API 均具有严格的 `AdminLog` 日志保护。然而，管理员对已发布工具的日常 PATCH 编辑，目前直接覆盖物理库且无日志、无状态打标。我们需要在启动 Phase 9B8A 具体编码落地前，确定好状态数据存储的设计，以避免在业务代码和测试逻辑中遗留隐藏的技术债。

---

## Options Considered

### Option A: 不加任何数据库字段，使用 AdminLog 日志动态聚合查询状态
*   **设计**：状态完全通过在 `AdminLog` 表中聚合查询 `edit_tool_published`（修改）与 `review_tool_edit`（复核）的创建时间先后顺序来推导。
*   **优点**：无需修改 Prisma Schema，不需要运行数据库迁移，保持物理表洁净。
*   **缺点**：每次查询后台列表都需要执行子查询关联，随着日志表膨胀，会导致严重的慢 SQL 瓶颈；单测和 E2E 测试需要模拟庞大且含有精确时序的日志链，极易出错。

### Option B: 在 Tool 实体表上增加 3 个最小功能字段
*   **设计**：在 `Tool` 模型中增加 `reviewRequired` (Boolean)、`lastEditedAfterPublishAt` (DateTime?) 和 `lastReviewedAt` (DateTime?) 字段。
*   **优点**：状态实体化，后台查询和列表过滤速度极快且简单；可测试性强，接口判定逻辑清晰，与未来的 Revision/草稿多版本方案自然兼容。
*   **缺点**：改变了数据库核心表结构，需要运行并管理一次 Prisma Migration。

---

## Decision

我们选择 **Option B: 在 Tool 实体表上增加 3 个最小功能字段**。

我们认为，用一次平滑且成本极低的数据库迁移（仅在 `Tool` 主表上增加 3 个简单属性，无表关联修改）来换取 $O(1)$ 的列表查询性能、极简的代码逻辑以及高可靠的自动化测试保障，是非常划算且正确的架构决定。

---

## Consequences

1.  **数据库迁移**：Prisma 会产生一个新的 Migration 迁移脚本。该脚本会自动为存量数据赋予 `reviewRequired = false`，对存量业务数据无任何破坏性影响。
2.  **API 接口表现**：`PATCH /api/admin/tools/:id` 在更新已发布工具内容时，将在数据库写事务内连带将 `reviewRequired` 设为 `true`，并更新修改时间。
3.  **列表页查询性能**：列表查询可直接通过字段过滤，避免了 Join 日志表带来的慢 SQL 风险。
4.  **测试可靠度**：单元测试和 E2E 可以直接检查 Tool 实体属性。

---

## Non-goals

1.  **不引入版本草稿控制（Revision Drafts）**：本次字段设计只用于记录最新一次编辑后的“复核状态”，物理数据依然直接覆盖主表，不分离草稿版本，不记录字段级的 Diff 历史。
2.  **不引入任何队列与自动逻辑**：不使用 Worker、不引入 BullMQ，复核通过动作完全依赖管理员手动点击确认，不进行 AI 自动判定或定时自动发布/下线。
