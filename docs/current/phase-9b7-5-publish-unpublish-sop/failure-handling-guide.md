# Failure Handling Guide — 异常处理手册

本手册说明发布 / 下架过程中可能出现的异常情况及处理方式。

---

## 一、searchSyncStatus 含义

### searchSyncStatus=synced

```text
Tool 状态变化成功，搜索索引同步成功。
```

**管理员操作**：无需额外操作。Tool 已在前台可见（发布）或不可见（下架），搜索索引已同步。

### searchSyncStatus=failed

```text
Tool 状态变化已经成功，但搜索索引同步失败。
不要重复点击发布 / 下架。
需要后续通过手动 reindex 或管理员排查修复搜索索引。
```

**关键规则**：

- 搜索失败**不会回滚** Tool 状态。
- 如果是发布失败：Tool 仍是 `published`，前台可见，但搜索可能搜不到。
- 如果是下架失败：Tool 仍是 `archived`，前台不可见，但搜索可能仍能搜到。
- AdminLog metadata 会记录 `searchSyncStatus=failed` 和 `searchSyncError`。
- 当前阶段**不做自动重试**。
- 当前阶段**不做 Worker/BullMQ**。
- 当前阶段**不做定时 reindex**。

**处理步骤**：

1. 检查 `searchSyncError` 字段，确认失败原因（如 `ECONNREFUSED` 表示 Typesense 未连接）。
2. 如果 Typesense 不可用，先修复 Typesense 服务。
3. Typesense 恢复后，执行手动 reindex：
   - 单工具同步：`POST /api/admin/search/sync-tool/:id`
   - 全量重建：`POST /api/admin/search/reindex-tools`
4. 验证搜索结果是否正确。
5. 在 AdminLog 中确认该记录的 `searchSyncStatus=failed`，作为问题追踪依据。

---

## 二、错误码处理

### 401 Unauthorized

**原因**：未提供 admin token，或 token 已过期。

**处理**：重新登录管理后台，获取新的 admin token。

### 403 Forbidden

**原因**：当前管理员角色不是 `super_admin`。`editor` 和 `admin` 角色无法发布或下架 Tool。

**处理**：联系 `super_admin` 管理员执行操作，或升级当前账号角色。

### 400 Bad Request — confirm 缺失

**原因**：请求体中 `confirm` 不为 `true` 或缺失。

**处理**：确保请求体包含 `"confirm": true`。这是二次确认机制，防止误操作。

### 400 Bad Request — reviewNotes 缺失

**原因**：
- 发布时：QC 存在 warnings 但未填写 `reviewNotes`。
- 下架时：`reviewNotes` 为空或纯空白。

**处理**：
- 发布时：填写人工审核备注，说明 warnings 已人工确认。
- 下架时：填写下架原因（如：产品已停止运营 / 严重内容错误 / 收到投诉 / 重新审核等）。

### 400 Bad Request — QC blocker 未解决

**原因**：发布时 Publish QC 报告中 `blockerCount > 0`。

**处理**：
1. 查看 Publish QC 报告（`GET /api/admin/tools/:id/publish-qc`）。
2. 逐项解决 blocker（如：补充 pricing、设置 category、添加 tag 等）。
3. 重新检查 QC 报告确认 `blockerCount=0`。
4. 重新执行发布。

### 400 Bad Request — bypass 封堵

**原因**：尝试通过普通 `PATCH /api/admin/tools/:id` 或 `POST /api/admin/tools` 改变 published 状态。

**处理**：
- 要发布 Tool：使用 `POST /api/admin/tools/:id/publish`。
- 要下架 Tool：使用 `POST /api/admin/tools/:id/unpublish`。
- 普通 PATCH 只能用于编辑 Tool 内容，不能改变 published 状态。

### 409 Conflict

**原因**：Tool 当前状态不允许该操作。
- 发布时：Tool 不是 `draft` 状态（可能是已发布、已下架等）。
- 下架时：Tool 不是 `published` 状态（可能是草稿、已下架等）。

**处理**：
- 发布时：确认 Tool 处于 `draft` 状态。如已下架（`archived`），先通过 PATCH 改为 `draft`，再发布。
- 下架时：确认 Tool 处于 `published` 状态。如已下架，无需重复操作。

### 404 Not Found

**原因**：Tool 不存在，或前台访问已下架的 Tool。

**处理**：
- API 调用时：检查 Tool ID 是否正确。
- 前台访问时：该 Tool 可能已下架，返回 404 是预期行为。

---

## 三、Typesense 故障处理

### 症状

- 发布 / 下架 response 中 `searchSyncStatus=failed`
- `searchSyncError` 包含 `ECONNREFUSED` 或其他连接错误

### 排查步骤

1. 检查 Typesense 容器状态：`docker ps | findstr typesense`
2. 检查 Typesense 健康：`GET /api/admin/search/status`
3. 如果 Typesense 未运行：`docker start runtoai-typesense`
4. 等待 Typesense 启动完成
5. 执行全量 reindex：`POST /api/admin/search/reindex-tools`
6. 验证搜索结果

### 注意事项

- Typesense 故障期间，Tool 状态变更（publish/unpublish）仍会成功，不会回滚。
- 前台可见性不受 Typesense 影响（由数据库 `status` 字段决定）。
- 搜索结果可能不一致（Typesense 中数据过期），需 reindex 修复。
- 管理员应在 Typesense 故障期间避免大量发布 / 下架操作，减少 reindex 工作量。

---

## 四、数据一致性修复

### 场景：Tool 已发布但 Typesense 中无数据

**原因**：发布时 Typesense 不可用，`searchSyncStatus=failed`。

**修复**：
```bash
curl -X POST https://your-domain/api/admin/search/sync-tool/:id \
  -H "Authorization: Bearer <admin-token>"
```

### 场景：Tool 已下架但 Typesense 中仍有数据

**原因**：下架时 Typesense 不可用，`searchSyncStatus=failed`。

**修复**：
```bash
curl -X POST https://your-domain/api/admin/search/sync-tool/:id \
  -H "Authorization: Bearer <admin-token>"
```

`syncToolById` 会根据 Tool 当前状态自动 upsert（published）或 remove（非 published）。

### 场景：Typesense 数据大面积不一致

**修复**：
```bash
curl -X POST https://your-domain/api/admin/search/reindex-tools \
  -H "Authorization: Bearer <admin-token>"
```

全量 reindex 会重建 Typesense 集合，只导入 `published` 状态的 Tool。

---

## 五、当前阶段不做的事

以下能力在当前阶段**不实现**，如遇到相关需求请手动处理：

| 能力 | 当前处理方式 |
|------|------------|
| 搜索同步自动重试 | 手动 reindex |
| 搜索同步异步化（Worker/BullMQ） | 同步调用，Typesense 不可用时等待超时 |
| 定时全量 reindex | 手动调用 reindex API |
| 发布 / 下架自动通知 | 手动检查 AdminLog |
| 批量发布 / 下架 | 逐个操作 |
| 自动采集 / 自动发布 | 人工操作 |
| 已发布工具编辑后再审核 | 当前 published Tool 可通过 PATCH 编辑内容，不触发 QC（Phase 9B8 设计中） |
