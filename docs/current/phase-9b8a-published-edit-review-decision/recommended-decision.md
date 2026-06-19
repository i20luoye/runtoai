# 最终决策推荐

基于 RunToAI 系统性能、代码可维护性、测试可靠度及未来可扩展性的考量，本篇给出了明确的技术推荐，并划定了下一步开发的严格范围。

---

## 一、推荐结论

### 推荐：方案 B（最小字段方案）

---

## 二、推荐理由

1.  **查询性能表现卓越（零慢 SQL 隐患）**：
    *   方案 A 的日志表动态聚合查询会随着 `AdminLog` 表累积变大而出现性能滑坡。使用方案 B，后台只需要执行一次简单的单表布尔过滤 `Tool.reviewRequired = true`，查询复杂度为 $O(1)$，对分页和复合检索友好，彻底封堵了慢查询的技术债务。
2.  **数据一致性与业务逻辑更稳健**：
    *   已发布工具的“复核状态”属于该工具实体的核心业务状态，将这一状态以字段形式持久化于 `Tool` 表内，使得系统逻辑高度自洽。避免了由于操作日志清理、乱序或时钟微秒级时序错乱所引起的状态误判。
3.  **开发与单测编写极度简化**：
    *   在 NestJS 单测与 E2E 测试中，判断操作是否成功仅需直接断言 `reviewRequired === true/false` 和对应的时间戳字段，开发和验证成本低，测试通过率更稳定。
4.  **改动成本低，避开过度设计**：
    *   方案 B 仅仅是向现有 `Tool` 表追加了 3 个基本字段，**不涉及新关联表，也不引入任何复杂的版本历史隔离**，依然保持了最小 MVP 交付的敏捷度。

---

## 三、下一阶段（Phase 9B8A）开发约束与严格边界

> [!IMPORTANT]
> **若实施方案 B，后续进入 Phase 9B8A 开发时必须严格锁定以下范围，坚决不进行无节制的扩展：**
> 
> 1. **仅允许新增以下 3 个字段**：
>    * `reviewRequired: Boolean` (默认 `false`)
>    * `lastEditedAfterPublishAt: DateTime?`
>    * `lastReviewedAt: DateTime?`
> 2. **常规 PATCH 逻辑改造**：管理员在 PATCH 已发布工具时，在更新数据库事务内自动将 `reviewRequired` 置为 `true` 并更新 `lastEditedAfterPublishAt` 时间。
> 3. **新增 mark-reviewed API**：实现 `POST /api/admin/tools/:id/mark-reviewed` 接口，仅允许 `admin` 或 `super_admin` 角色调用，调用后将 `reviewRequired` 设为 `false` 并更新 `lastReviewedAt`。
> 4. **日志留痕**：PATCH 和复核通过后，在事务内自动写入 `AdminLog`（`edit_tool_published` / `review_tool_edit`）。
> 5. **搜索同步沿用当前逻辑**：修改后直接调用现有的 `syncSearchIndex` 服务同步，不做搜索隔离，不修改 Typesense 架构。
> 6. **后台 UI 简单展示**：在编辑页面显示待复核黄色标记，提供手动“标记已复核”按钮。
> 
> **🚫 下一阶段禁止实现以下内容：**
> *   **不做 revision draft**：不创建新修改草稿表，编辑直接覆盖主数据库。
> *   **不做 versioning**：不记录历史版本修改差异，不提供一键回滚功能。
> *   **不做自动审核**：不引入大模型 AI 判定编辑内容是否合格。
> *   **不做自动发布 / 自动下线**：不使用定时任务自动操作工具状态。
> *   **不引入 Worker 和 BullMQ**。
