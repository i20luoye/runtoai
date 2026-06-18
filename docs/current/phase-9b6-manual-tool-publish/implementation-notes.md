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

## Data Safety

发布事务不会写入：

- ToolContent
- ToolFaq
- SeoMeta
- Category
- Tag

也不会创建新的 Tool 或 Tool 草稿。

## Frontend

后台 Tool 编辑页新增最小人工发布面板：

- 非 `super_admin` 不显示发布按钮。
- 非 `draft` 状态不能发布。
- blocker 存在时不能发布。
- warning 存在时要求填写人工审核备注。
- 点击发布前弹出二次确认文案。

