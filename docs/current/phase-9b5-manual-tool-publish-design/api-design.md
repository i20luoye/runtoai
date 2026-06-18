# 发布 API 草案

本文件只做设计，不实现。

## POST /api/admin/tools/:id/publish

用途：由 `super_admin` 对已通过 publish QC 的 Tool 草稿执行最小人工发布。

### 请求体

```ts
{
  confirm: true;
  reviewNotes?: string;
}
```

### 成功响应

```ts
{
  toolId: string;
  oldStatus: "draft";
  newStatus: "published";
  publishedAt: string;
}
```

### 服务端处理顺序

1. 校验 Admin JWT。
2. 校验角色必须为 `super_admin`。
3. 校验请求体 `confirm === true`。
4. 查询 Tool，确认存在。
5. 确认 `Tool.status === draft`。
6. 运行 Phase 9B4 `getPublishQcReport(toolId)`。
7. 如果 `blockerCount > 0`，返回 400。
8. 如果 `warningCount > 0` 且 `reviewNotes` 为空，返回 400。
9. 在事务中更新：
   - `Tool.status = published`
   - `Tool.publishedAt = now`
   - `AdminLog.action = tool.publish.final`
10. 返回发布结果。
11. 后续实现可以在事务后触发搜索索引同步。

### 错误码建议

- `400`: `confirm` 缺失、QC blocker 存在、warning 缺少备注。
- `401`: 未登录。
- `403`: 当前管理员不是 `super_admin`。
- `404`: Tool 不存在。
- `409`: Tool 当前不是 `draft`，或发布前状态已被其他操作改变。

### 明确禁止

- 不支持批量发布。
- 不支持定时发布。
- 不支持 AI 自动发布。
- 不允许前端传入 QC report 作为发布依据。
- 不允许 blocker 覆盖。

