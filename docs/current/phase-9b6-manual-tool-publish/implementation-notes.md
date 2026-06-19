# Phase 9B6 Implementation Notes

## Backend

新增 `PublishToolDto` 与 `PublishToolResponseDto`，并在 `AdminToolsController` 中新增：

```text
POST /api/admin/tools/:id/publish
```

该路由使用现有 `AdminAuthGuard`、`RolesGuard`，并额外限定 `@Roles('super_admin')`。

核心逻辑集中在 `ToolsService.publishAdminTool`：

1. 校验当前管理员角色。
2. 校验 `confirm === true`。
3. 读取 Tool 并确认存在。
4. 确认 Tool 当前状态为 `draft`。
5. 重新调用 `ToolsPublishQcService.getPublishQcReport(toolId)`。
6. blocker 阻断发布。
7. warnings 要求 `reviewNotes`。
8. 在事务中更新 Tool 状态与发布时间，并写入 AdminLog。
9. 发布后复用现有搜索同步逻辑。

## Publish Bypass Prevention（补修复）

封堵普通 create/update Tool 接口绕过专用 publish API 直接发布 Tool 的路径。

### `createAdminTool`

- 入口处检查 `dto.status === ToolStatus.published`，命中则抛 `BadRequestException`，提示使用 `POST /api/admin/tools/:id/publish`。
- 移除原先通过 create 设置 `publishedAt` 的死代码路径。
- 省略 `status` 时仍默认 `draft`。

### `updateAdminTool`

- 入口处检查 `dto.status === ToolStatus.published`：
  - 先 `findUnique` 读取当前 Tool 的 `status`。
  - Tool 不存在时抛 `NotFoundException`。
  - 当前状态非 `published` 时抛 `BadRequestException`，提示使用专用 publish API。
  - 当前状态已是 `published` 时允许通过（用于已发布工具的内容编辑）。
- 移除原先通过普通 PATCH 操控 `publishedAt` 的逻辑，普通 PATCH 不再触碰 `publishedAt`。
- 普通 PATCH 不写 `publish_tool` AdminLog。

### 专用 publish API 不变

`publishAdminTool` 保持原有安全逻辑：super_admin only、confirm、QC gate、AdminLog、事务。补修复不修改该方法的任何行为。

## AdminLog

写入内容包括：

- `action: publish_tool`
- `entityType: tool`
- `entityId: tool.id`
- `adminId`
- `metadata.oldStatus`
- `metadata.newStatus`
- `metadata.publishedAt`
- `metadata.blockerCount`
- `metadata.warningCount`
- `metadata.reviewNotes`

普通 create/update Tool 不写 `publish_tool` AdminLog。

## Data Safety

发布事务不会写入：

- ToolContent
- ToolFaq
- SeoMeta
- Category
- Tag

也不会创建新的 Tool 或 Tool 草稿。

普通 PATCH 对已 published Tool 做内容编辑时，不会重置 `publishedAt`，不会写 `publish_tool` AdminLog，不会重新执行发布动作。

## Frontend

后台 Tool 编辑页新增最小人工发布面板：

- 非 `super_admin` 不显示发布按钮。
- 非 `draft` 状态不能发布。
- blocker 存在时不能发布。
- warning 存在时要求填写人工审核备注。
- 点击发布前弹出二次确认文案。

### ToolForm 状态下拉修复

- 普通创建/编辑表单的状态下拉移除 `published` 选项，仅保留 `draft` / `pending_review` / `rejected` / `archived`。
- 当编辑的是已 published Tool 时，下拉显示只读 `published (已发布，使用发布面板管理)` 选项，防止用户通过普通表单发布或误操作。
- 发布动作只能通过专用发布面板（`ManualPublishPanel`）触发，该面板已正确实现 super_admin / draft / blocker / warning 门控。

