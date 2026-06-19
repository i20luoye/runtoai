# Phase 9B7A Manual Unpublish Guide

## 概述

Phase 9B7A 新增了专用下架 API `POST /api/admin/tools/:id/unpublish`，用于将已发布的 Tool 下架（archived）。下架后 Tool 不再在前台可见，搜索索引同步移除。

## 谁可以下架

- 仅 `super_admin` 角色可以执行下架操作。
- `editor`、`admin`、`viewer` 角色无法下架（返回 403）。

## 下架前提

- Tool 当前状态必须为 `published`。
- 非 published 状态（draft / pending_review / rejected / archived）无法下架（返回 409）。

## 下架流程

### 通过后台 UI

1. 进入 `/admin/tools` 列表页。
2. 点击已发布 Tool 进入编辑页 `/admin/tools/:id/edit`。
3. 页面底部出现「人工下架」面板（仅 published Tool 显示）。
4. 在「下架原因（必填）」文本框中填写下架原因。
5. 点击「确认人工下架」按钮。
6. 浏览器弹出二次确认对话框，点击「确认」。
7. 后端执行下架，返回结果。
8. 页面显示下架结果，包含 `searchSyncStatus` 信息。
9. 页面自动刷新，Tool 状态变为 archived。

### 通过 API

```bash
curl -X POST https://api.runtoai.cn/api/admin/tools/{toolId}/unpublish \
  -H "Authorization: Bearer {super_admin_jwt}" \
  -H "Content-Type: application/json" \
  -d '{"confirm": true, "reviewNotes": "Product discontinued by vendor."}'
```

### 成功响应

```json
{
  "success": true,
  "data": {
    "toolId": "tool-1",
    "oldStatus": "published",
    "newStatus": "archived",
    "unpublishedAt": "2026-06-19T10:30:00.000Z",
    "searchSyncStatus": "synced"
  }
}
```

### 搜索同步失败响应

当搜索同步失败时（仅 publish 路径的 upsertTool 失败时会触发），下架动作仍成功，response 包含 `searchSyncStatus: "failed"` 和 `searchSyncError`：

```json
{
  "success": true,
  "data": {
    "toolId": "tool-1",
    "oldStatus": "published",
    "newStatus": "archived",
    "unpublishedAt": "2026-06-19T10:30:00.000Z",
    "searchSyncStatus": "failed",
    "searchSyncError": "Typesense connection refused"
  }
}
```

> 注意：对于 unpublish 路径，`SearchSyncService.removeTool` 内部会吞没 `deleteTool` 的错误并记录 warn 日志。因此 unpublish 的 `searchSyncStatus` 通常为 `"synced"`，即使 Typesense deleteDocument 失败。这是现有设计，Phase 9B7A 不改变此行为。

## 下架后状态

- `Tool.status` = `archived`
- `Tool.publishedAt` = `null`
- `AdminLog` 记录 `action=unpublish_tool`，metadata 包含 oldStatus、newStatus、oldPublishedAt、unpublishedAt、reviewNotes。
- 搜索索引中的该 Tool 文档被删除（或删除失败时记录 warn 日志，下次 reindex 修正）。

## 下架后恢复

下架后 Tool 状态为 archived，无法直接恢复为 published。如需重新发布：

1. 通过普通 PATCH 将状态从 archived 改为 draft（archived → draft 允许，因为 archived 不是 published）。
2. 通过专用 `POST /api/admin/tools/:id/publish` API 重新发布（需 super_admin、confirm=true、publish QC 无 blocker）。

## 不能通过普通 PATCH 下架

Phase 9B7A 封堵了普通 PATCH 把 published Tool 改成 archived/draft/rejected/pending_review 的路径：

```bash
# 以下请求会返回 400
curl -X PATCH https://api.runtoai.cn/api/admin/tools/{toolId} \
  -H "Authorization: Bearer {jwt}" \
  -H "Content-Type: application/json" \
  -d '{"status": "archived"}'
```

返回：

```json
{
  "success": false,
  "error": {
    "message": "Published tools cannot change status through the update API. Use POST /api/admin/tools/:id/unpublish instead.",
    "status": 400
  }
}
```

## 错误码

| HTTP | 场景 |
|------|------|
| 401 | 未提供 admin token |
| 403 | 非 super_admin 角色 |
| 400 | `confirm` 不为 true |
| 400 | `reviewNotes` 为空或纯空白 |
| 404 | Tool 不存在 |
| 409 | Tool 当前状态不是 published |
