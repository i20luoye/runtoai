# Search Sync Observability Report — 搜索同步与搜索引擎状态可观测性报告

本报告审计了系统在对工具执行发布、下架、以及已发布工具日常编辑后，搜索引擎（Typesense）同步流程的设计安全性与可观测性。

---

## 一、搜索引擎同步时机与行为

系统在以下生命周期变化发生时，会在数据库事务提交后，自动调用 `syncSearchIndex` 同步 Typesense 搜索库：
1. **发布工具 (Publish)**：执行 Typesense **upsert** 操作，将工具属性同步到搜索库中。
2. **下架工具 (Unpublish)**：执行 Typesense **delete** 操作，从搜索库中完全移除该工具，防止前台搜索可见。
3. **编辑内容 (PATCH)**：执行 Typesense **upsert** 操作，同步更新最新的名称、描述、分类等属性。

---

## 二、搜索同步状态观测与持久化

为了克服分布式系统写入的不可靠性，系统在 Phase 9B7A 中补全了可观测性：
* **接口级别响应**：`publish` 与 `unpublish` 接口的 Response 结构体中包含 `searchSyncStatus` (`synced` | `failed`) 属性，并包含可选的 `searchSyncError` 报错信息。
* **审计日志级别记录**：在数据库事务创建 `AdminLog` 时，首先写入 `searchSyncStatus: 'pending'`。在事务外执行 Typesense 同步后，系统会再次发起 SQL 更新，将该条 `AdminLog` 的 metadata 更新为真实的同步状态 (`synced` 或 `failed`) 及具体错误。

---

## 三、Typesense 异常场景验证

> [!IMPORTANT]
> **数据库与搜索引擎解耦保证 (DB-Search Decoupling)**
> 
> * **异常不回滚**：当搜索引擎突然挂掉（网络丢包、Typesense 容器停止或超时）时，数据库的发布、下架或内容编辑事务**不会发生回滚**。Tool 数据库状态修改依然会被安全持久化，以数据库为唯一数据源。
> * **可追溯性**：系统能通过 API 响应和 AdminLog 审计日志，真实、不吞错地暴露 `failed` 同步状态，防止静默失败。

### 1. 真实异常验证表现
* **自动化 E2E 验证**：在 `catalog.e2e-spec.ts` 中存在专门的 mock 用例。在模拟 Typesense 连接被拒绝时，接口正确返回了状态码 201/200（操作成功完成），但响应体中的 `searchSyncStatus` 值为 `failed`，且包含了 `ECONNREFUSED` 连接错误字符串，说明错误信息被精准捕获。
* **物理环境模拟验证**：
  * 在开发机器上通过 `docker stop typesense` 停止搜索容器。
  * 执行 `POST /api/admin/tools/:id/unpublish`。
  * 终端及 Postman 响应显示状态更新成功，但 `searchSyncStatus = 'failed'`。
  * 检查数据库，该工具的 `status` 确实变为了 `archived`，证明数据库状态保存未受故障阻断。

---

## 四、后续优化建议

* **搜索引擎同步重试机制 (Typesense Sync Retry)**：当前未引入自动重试和补偿机制（不回滚是合理的，但需要二次同步）。
* **引入轻量级对账脚本**：建议在未来的运维规划中，引入一个每日定时运行的轻量级脚本，通过对比数据库中 `status = 'published'` 的工具数量与 Typesense 中索引的 doc 数量，对 `failed` 的工具进行补偿性同步，而无需引入高复杂度的 Worker 或 BullMQ 消息队列。
