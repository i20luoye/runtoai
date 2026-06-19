# Regression Checklist — 回归测试清单

本清单用于后续开发阶段，当修改以下模块时必须运行的回归测试。

## 触发条件

当修改以下任一模块时，必须完整运行本回归清单：

```text
Tool create/update
publish API
unpublish API
publish QC
AdminLog
SearchSyncService
Typesense index
admin Tool edit page
manual publish panel
manual unpublish panel
```

---

## 一、自动化测试

### 命令

```bash
# Windows
pnpm.cmd lint
pnpm.cmd build
pnpm.cmd --filter api test
pnpm.cmd --filter api test:e2e

# Linux / macOS
pnpm lint
pnpm build
pnpm --filter api test
pnpm --filter api test:e2e
```

### 期望结果

| 命令 | 期望 |
|------|------|
| `pnpm lint` | 0 errors |
| `pnpm build` | 成功 |
| `pnpm --filter api test` | 84 passed（或更多，不应减少） |
| `pnpm --filter api test:e2e` | 90 passed（或更多，不应减少） |

---

## 二、真实 DB 发布验证

### 前置条件

- Docker 容器运行中（PostgreSQL + Redis + Typesense）
- 至少一个 `draft` 状态的 Tool
- `super_admin` 账号可用

### 步骤

1. 调用 `POST /api/admin/tools/:id/publish`（confirm=true，如有 warning 则填 reviewNotes）
2. 验证 response `newStatus=published`
3. 验证 response `searchSyncStatus=synced`
4. 调用 `GET /api/tools/:slug` 验证前台可见
5. 调用 `GET /api/search?q=<tool-name>` 验证搜索可见
6. 查询 AdminLog 验证 `action=publish_tool`，metadata `searchSyncStatus=synced`

### 期望

- [ ] publish response `newStatus=published`
- [ ] publish response `searchSyncStatus=synced`
- [ ] 前台详情页可见
- [ ] 搜索结果包含该 Tool
- [ ] AdminLog `publish_tool` metadata `searchSyncStatus=synced`

---

## 三、真实 DB 下架验证

### 前置条件

- 至少一个 `published` 状态的 Tool

### 步骤

1. 调用 `POST /api/admin/tools/:id/unpublish`（confirm=true，reviewNotes="测试下架"）
2. 验证 response `newStatus=archived`
3. 验证 response `searchSyncStatus=synced`
4. 调用 `GET /api/tools/:slug` 验证前台 404
5. 调用 `GET /api/search?q=<tool-name>` 验证搜索不可见
6. 查询 AdminLog 验证 `action=unpublish_tool`，metadata `searchSyncStatus=synced`

### 期望

- [ ] unpublish response `newStatus=archived`
- [ ] unpublish response `searchSyncStatus=synced`
- [ ] 前台详情页 404
- [ ] 搜索结果不包含该 Tool
- [ ] AdminLog `unpublish_tool` metadata `searchSyncStatus=synced`

---

## 四、Typesense 正常路径验证

### 步骤

1. 确保 Typesense 运行中（`GET /api/admin/search/status` 返回 healthy）
2. 发布一个 draft Tool
3. 验证 `searchSyncStatus=synced`
4. 搜索验证该 Tool 可搜到
5. 下架该 Tool
6. 验证 `searchSyncStatus=synced`
7. 搜索验证该 Tool 搜不到

### 期望

- [ ] 发布后搜索可见
- [ ] 下架后搜索不可见
- [ ] 两次操作 `searchSyncStatus=synced`

---

## 五、Typesense 失败路径验证

### 步骤

1. 停止 Typesense 容器（`docker stop runtoai-typesense`）
2. 发布一个 draft Tool
3. 验证 `searchSyncStatus=failed`，`searchSyncError` 非空
4. 验证 Tool 状态仍为 `published`（不回滚）
5. 查询 AdminLog 验证 `searchSyncStatus=failed`，`searchSyncError` 非空
6. 下架一个 published Tool
7. 验证 `searchSyncStatus=failed`，`searchSyncError` 非空
8. 验证 Tool 状态仍为 `archived`（不回滚）
9. 查询 AdminLog 验证 `searchSyncStatus=failed`，`searchSyncError` 非空
10. 启动 Typesense 容器（`docker start runtoai-typesense`）
11. 调用 `POST /api/admin/search/reindex-tools` 全量重建索引

### 期望

- [ ] Typesense 不可用时 publish `searchSyncStatus=failed`
- [ ] Typesense 不可用时 unpublish `searchSyncStatus=failed`
- [ ] 搜索失败时 Tool 状态不回滚
- [ ] AdminLog 记录 `failed` 和 `searchSyncError`
- [ ] Typesense 恢复后 reindex 可修复索引

---

## 六、AdminLog metadata 检查

### 步骤

1. 执行一次 publish
2. 查询 `AdminLog` where `action=publish_tool` orderBy `createdAt desc` first
3. 验证 metadata 包含 `searchSyncStatus`、`oldStatus`、`newStatus`、`publishedAt`
4. 执行一次 unpublish
5. 查询 `AdminLog` where `action=unpublish_tool` orderBy `createdAt desc` first
6. 验证 metadata 包含 `searchSyncStatus`、`oldStatus`、`newStatus`、`oldPublishedAt`、`unpublishedAt`、`reviewNotes`

### 期望

- [ ] `publish_tool` AdminLog metadata 有 `searchSyncStatus`
- [ ] `unpublish_tool` AdminLog metadata 有 `searchSyncStatus`
- [ ] `searchSyncStatus` 为 `synced` 或 `failed`（不是 `pending`）

---

## 七、前台可见 / 不可见检查

### 步骤

1. 发布一个 draft Tool
2. 访问 `/tools/:slug` 验证详情页可见
3. 访问 `/tools` 验证列表页包含该 Tool
4. 访问 `/categories/:slug` 验证分类页包含该 Tool
5. 访问 `/tags/:slug` 验证标签页包含该 Tool
6. 下架该 Tool
7. 访问 `/tools/:slug` 验证返回 404
8. 访问 `/tools` 验证列表页不包含该 Tool

### 期望

- [ ] 发布后前台各页面可见
- [ ] 下架后前台各页面不可见

---

## 八、搜索可见 / 不可见检查

### 步骤

1. 发布一个 draft Tool
2. 调用 `GET /api/search?q=<tool-name>` 验证搜索结果包含该 Tool
3. 下架该 Tool
4. 调用 `GET /api/search?q=<tool-name>` 验证搜索结果不包含该 Tool

### 期望

- [ ] 发布后搜索可见
- [ ] 下架后搜索不可见

---

## 九、Bypass 封堵回归

### 步骤

1. 尝试 `POST /api/admin/tools` with `status=published` → 验证 400
2. 尝试 `PATCH /api/admin/tools/:id` with `status=published`（Tool 当前为 draft）→ 验证 400
3. 尝试 `PATCH /api/admin/tools/:id` with `status=archived`（Tool 当前为 published）→ 验证 400
4. 尝试 `PATCH /api/admin/tools/:id` with `status=draft`（Tool 当前为 published）→ 验证 400

### 期望

- [ ] create 不能创建 published Tool
- [ ] PATCH 不能从非 published 改成 published
- [ ] PATCH 不能从 published 改成 archived/draft/rejected/pending_review
