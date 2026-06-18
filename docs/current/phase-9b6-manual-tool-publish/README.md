# Phase 9B6: 最小人工 Tool 发布 API 实现

Phase 9B6 实现最小人工发布闭环：当 Tool 草稿通过发布前 QC 后，由 `super_admin` 二次确认并手动发布到前台。

本阶段只实现：

- `POST /api/admin/tools/:id/publish`
- `super_admin` 权限限制
- `{ confirm: true }` 二次确认
- 复用 Phase 9B4 publish QC
- blocker 阻断发布
- warning 必须填写 `reviewNotes`
- 事务内更新 `Tool.status=published` 与 `Tool.publishedAt`
- 事务内写入 `AdminLog`
- 后台 Tool 编辑页的最小人工发布面板

本阶段不实现：

- 自动发布
- 批量发布
- 定时发布
- `ready_to_publish` 新状态
- Worker / BullMQ / QueueModule
- 自动采集
- AI 调用
- 重新抓取网页
- 新增数据库表或 migration
- 发布时修改 ToolContent / ToolFaq / SeoMeta
- 发布时自动创建 Category / Tag

## API

```text
POST /api/admin/tools/:id/publish
```

Request:

```json
{
  "confirm": true,
  "reviewNotes": "Warnings have been manually reviewed."
}
```

Response:

```json
{
  "toolId": "tool-id",
  "oldStatus": "draft",
  "newStatus": "published",
  "publishedAt": "2026-06-19T00:00:00.000Z"
}
```

## Publish Gate

发布前后端会重新检查：

- 当前管理员必须是 `super_admin`
- `confirm` 必须为 `true`
- Tool 必须存在
- Tool 当前状态必须为 `draft`
- publish QC 的 `blockerCount` 必须为 `0`
- publish QC 有 warnings 时必须填写 `reviewNotes`

通过后，事务只写入：

- `Tool.status`
- `Tool.publishedAt`
- `AdminLog`

