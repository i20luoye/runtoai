# Admin Operation Guide — 发布 / 下架操作手册

本手册面向后台管理员，说明如何使用专用 API 发布和下架 Tool。

## 前置条件

- 管理员账号角色必须为 `super_admin`。
- `editor` 和 `admin` 角色无法发布或下架 Tool。
- 所有发布 / 下架操作必须通过专用 API，普通编辑保存（PATCH）不能改变 published 状态。

---

## 一、发布 Tool

### 1. 前提条件

1. Tool 必须处于 `draft` 状态。
2. 必须通过专用发布按钮 / 面板（`ManualPublishPanel`）或 `POST /api/admin/tools/:id/publish` API 发布。
3. 普通编辑保存（`PATCH /api/admin/tools/:id`）不能发布 Tool。
4. 只有 `super_admin` 可以发布 Tool。
5. 必须二次确认（`confirm: true`）。
6. Publish QC blockers 必须为 0。
7. 如果存在 warnings，必须填写 `reviewNotes` 说明人工审核结论。

### 2. 操作步骤（前端）

1. 进入 `/admin/tools/:id/edit` 页面。
2. 确认 Tool 状态为 `draft`。
3. 查看 Publish QC 面板，确认无 blocker。
4. 如有 warning，在发布面板的"人工审核备注"文本框中填写说明。
5. 点击"确认人工发布"按钮。
6. 在浏览器弹出的二次确认对话框中点击"确定"。
7. 等待响应，成功后页面会刷新并显示发布时间。

### 3. 操作步骤（API）

```bash
curl -X POST https://your-domain/api/admin/tools/:id/publish \
  -H "Authorization: Bearer <admin-token>" \
  -H "Content-Type: application/json" \
  -d '{"confirm": true, "reviewNotes": "Warnings have been manually reviewed."}'
```

### 4. 成功后的结果

1. Tool 状态变为 `published`。
2. `publishedAt` 设置为当前时间。
3. Tool 在前台可见（详情页、列表页、分类页、标签页）。
4. 搜索索引同步到 Typesense（upsert）。
5. Response 返回 `searchSyncStatus`（`synced` 或 `failed`）。
6. AdminLog 记录 `action: 'publish_tool'`，metadata 包含 `oldStatus`、`newStatus`、`publishedAt`、`blockerCount`、`warningCount`、`reviewNotes`、`searchSyncStatus`。

### 5. 失败处理

- 如果 `searchSyncStatus=failed`：Tool 状态仍为 `published`（不回滚），但搜索索引未同步。参见 [failure-handling-guide.md](./failure-handling-guide.md)。
- 如果返回 400/403/404/409：参见 [failure-handling-guide.md](./failure-handling-guide.md) 错误码表。

---

## 二、下架 Tool

### 1. 前提条件

1. Tool 必须处于 `published` 状态。
2. 必须通过专用下架面板（`ManualUnpublishPanel`）或 `POST /api/admin/tools/:id/unpublish` API 下架。
3. 普通编辑保存（`PATCH /api/admin/tools/:id`）不能下架 Tool（published → archived/draft/rejected/pending_review 均被拒绝）。
4. 只有 `super_admin` 可以下架 Tool。
5. 必须二次确认（`confirm: true`）。
6. 必须填写 `reviewNotes` 说明下架原因（不能为空或纯空白）。

### 2. 操作步骤（前端）

1. 进入 `/admin/tools/:id/edit` 页面。
2. 确认 Tool 状态为 `published`。
3. 在下架面板的"下架原因"文本框中填写说明（例如：产品已停止运营 / 严重内容错误 / 收到投诉 / 重新审核等）。
4. 点击"确认人工下架"按钮。
5. 在浏览器弹出的二次确认对话框中点击"确定"。
6. 等待响应，成功后页面会刷新并显示下架时间和搜索同步状态。

### 3. 操作步骤（API）

```bash
curl -X POST https://your-domain/api/admin/tools/:id/unpublish \
  -H "Authorization: Bearer <admin-token>" \
  -H "Content-Type: application/json" \
  -d '{"confirm": true, "reviewNotes": "产品已停止运营，需要下架。"}'
```

### 4. 成功后的结果

1. Tool 状态变为 `archived`。
2. `publishedAt` 设置为 `null`。
3. Tool 在前台详情页不可见（返回 404）。
4. 搜索结果中应移除该 Tool（Typesense delete）。
5. Response 返回 `searchSyncStatus`（`synced` 或 `failed`）。
6. AdminLog 记录 `action: 'unpublish_tool'`，metadata 包含 `oldStatus`、`newStatus`、`oldPublishedAt`、`unpublishedAt`、`reviewNotes`、`searchSyncStatus`。

### 5. 失败处理

- 如果 `searchSyncStatus=failed`：Tool 状态仍为 `archived`（不回滚），但搜索索引未删除。参见 [failure-handling-guide.md](./failure-handling-guide.md)。
- 如果返回 400/403/404/409：参见 [failure-handling-guide.md](./failure-handling-guide.md) 错误码表。

---

## 三、下架后恢复

下架后的 Tool 处于 `archived` 状态。如需恢复发布：

1. 通过普通 `PATCH /api/admin/tools/:id` 将状态从 `archived` 改为 `draft`（archived 不是 published，允许此变更）。
2. 确认 Tool 内容无误。
3. 重新走发布流程：`POST /api/admin/tools/:id/publish`（需 super_admin、confirm=true、QC 无 blocker）。

注意：恢复发布后 `publishedAt` 会重新设置为当前时间，不会保留原始发布时间。

---

## 四、注意事项

1. **普通 PATCH 不能发布或下架**：`PATCH /api/admin/tools/:id` 封堵了 `非published → published` 和 `published → 非published` 两条路径。必须使用专用 API。
2. **普通 PATCH 不写 AdminLog**：`createAdminTool` 和 `updateAdminTool` 不写 `publish_tool` / `unpublish_tool` AdminLog，不触碰 `publishedAt`。
3. **搜索同步是同步调用**：Typesense 不可用时 API 响应会延迟（约 3 秒连接超时）。当前阶段不引入队列异步化。
4. **搜索失败不回滚**：即使搜索同步失败，Tool 状态变更不会回滚。管理员需手动检查并修复搜索索引。
5. **前端 searchSyncStatus 显示不对称**：`ManualUnpublishPanel` 会显示 `searchSyncStatus` 信息，`ManualPublishPanel` 当前未显示。管理员发布后如需确认搜索同步状态，请检查 API response 或 AdminLog。
