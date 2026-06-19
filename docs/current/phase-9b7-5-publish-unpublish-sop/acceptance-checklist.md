# Acceptance Checklist — 发布 / 下架验收清单

本清单用于验收 Phase 9B6 + Phase 9B7A 的发布 / 下架闭环是否完整实现。

---

## 一、发布验收

### 角色与权限

- [ ] `draft` Tool 可以通过 `POST /api/admin/tools/:id/publish` 发布
- [ ] 非 `draft` Tool（published/archived/rejected/pending_review）不能发布，返回 409
- [ ] `editor` 角色不能发布，返回 403
- [ ] `admin` 角色不能发布，返回 403
- [ ] `super_admin` 角色可以发布
- [ ] 未登录（无 admin token）不能发布，返回 401

### 确认与备注

- [ ] `confirm=false` 不能发布，返回 400
- [ ] `confirm` 缺失不能发布，返回 400
- [ ] QC `blockerCount > 0` 不能发布，返回 400
- [ ] QC `warningCount > 0` 且无 `reviewNotes` 不能发布，返回 400
- [ ] QC `warningCount > 0` 且有 `reviewNotes` 可以发布

### 发布成功后

- [ ] Tool `status` 变为 `published`
- [ ] Tool `publishedAt` 非空（设置为当前时间）
- [ ] AdminLog `action='publish_tool'` 记录存在
- [ ] AdminLog metadata 包含 `oldStatus`、`newStatus`、`publishedAt`、`blockerCount`、`warningCount`、`reviewNotes`
- [ ] Response 包含 `searchSyncStatus`（`synced` 或 `failed`）
- [ ] Typesense 正常时 `searchSyncStatus=synced`
- [ ] Typesense 不可用时 `searchSyncStatus=failed`，且 `searchSyncError` 非空
- [ ] 搜索同步失败时 Tool 状态不回滚（仍为 `published`）
- [ ] AdminLog metadata 最终 `searchSyncStatus` 从 `pending` 更新为 `synced` 或 `failed`

### Bypass 封堵

- [ ] `POST /api/admin/tools`（create）不能创建 `status=published` 的 Tool，返回 400
- [ ] `PATCH /api/admin/tools/:id` 不能把非 `published` Tool 改成 `published`，返回 400
- [ ] `PATCH /api/admin/tools/:id` 不能把 `published` Tool 改成 `archived`，返回 400
- [ ] `PATCH /api/admin/tools/:id` 不能把 `published` Tool 改成 `draft`，返回 400
- [ ] `PATCH /api/admin/tools/:id` 不能把 `published` Tool 改成 `rejected`，返回 400
- [ ] `PATCH /api/admin/tools/:id` 不能把 `published` Tool 改成 `pending_review`，返回 400
- [ ] 普通 PATCH 不写 `publishedAt`
- [ ] 普通 PATCH 不写 `publish_tool` / `unpublish_tool` AdminLog

---

## 二、下架验收

### 角色与权限

- [ ] `published` Tool 可以通过 `POST /api/admin/tools/:id/unpublish` 下架
- [ ] 非 `published` Tool（draft/archived/rejected/pending_review）不能下架，返回 409
- [ ] `editor` 角色不能下架，返回 403
- [ ] `admin` 角色不能下架，返回 403
- [ ] `super_admin` 角色可以下架
- [ ] 未登录（无 admin token）不能下架，返回 401

### 确认与备注

- [ ] `confirm=false` 不能下架，返回 400
- [ ] `confirm` 缺失不能下架，返回 400
- [ ] `reviewNotes` 为空字符串不能下架，返回 400
- [ ] `reviewNotes` 为纯空白不能下架，返回 400
- [ ] `reviewNotes` 缺失不能下架，返回 400

### 下架成功后

- [ ] Tool `status` 变为 `archived`
- [ ] Tool `publishedAt` 变为 `null`
- [ ] AdminLog `action='unpublish_tool'` 记录存在
- [ ] AdminLog metadata 包含 `oldStatus`、`newStatus`、`oldPublishedAt`、`unpublishedAt`、`reviewNotes`
- [ ] Response 包含 `searchSyncStatus`（`synced` 或 `failed`）
- [ ] Typesense 正常时 `searchSyncStatus=synced`
- [ ] Typesense 不可用时 `searchSyncStatus=failed`，且 `searchSyncError` 非空
- [ ] 搜索同步失败时 Tool 状态不回滚（仍为 `archived`）
- [ ] AdminLog metadata 最终 `searchSyncStatus` 从 `pending` 更新为 `synced` 或 `failed`

### Bypass 封堵

- [ ] `PATCH /api/admin/tools/:id` 不能把 `published` Tool 改成 `archived`，返回 400
- [ ] `PATCH /api/admin/tools/:id` 不能把 `published` Tool 改成 `draft`，返回 400
- [ ] `PATCH /api/admin/tools/:id` 不能把 `published` Tool 改成 `rejected`，返回 400
- [ ] `PATCH /api/admin/tools/:id` 不能把 `published` Tool 改成 `pending_review`，返回 400

---

## 三、状态流验收

- [ ] `draft → published`：通过 publish API
- [ ] `published → archived`：通过 unpublish API
- [ ] `archived → draft`：通过普通 PATCH（允许）
- [ ] `draft → published`（再次发布）：通过 publish API
- [ ] `published → published`：通过普通 PATCH 编辑内容（状态不变，允许）

---

## 四、搜索索引验收

### Typesense 正常

- [ ] 发布后 Typesense 中可搜到该 Tool
- [ ] 下架后 Typesense 中搜不到该 Tool
- [ ] `searchSyncStatus=synced`

### Typesense 不可用

- [ ] 发布后 `searchSyncStatus=failed`，Tool 状态仍为 `published`
- [ ] 下架后 `searchSyncStatus=failed`，Tool 状态仍为 `archived`
- [ ] AdminLog metadata 记录 `searchSyncStatus=failed` 和 `searchSyncError`
- [ ] Typesense 恢复后，手动 reindex 可修复索引

---

## 五、AdminLog 验收

- [ ] `publish_tool` AdminLog metadata 包含 `searchSyncStatus`
- [ ] `unpublish_tool` AdminLog metadata 包含 `searchSyncStatus`
- [ ] `searchSyncStatus` 初始为 `pending`，最终更新为 `synced` 或 `failed`
- [ ] `searchSyncStatus=failed` 时 metadata 包含 `searchSyncError`
- [ ] 普通 PATCH 不产生 `publish_tool` / `unpublish_tool` AdminLog
