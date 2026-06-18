# 权限与审计规范

## 角色边界

### editor

- 可以编辑 Tool 草稿。
- 可以查看 publish QC report。
- 不能看到可点击的发布按钮。
- 不能调用发布 API。

### admin

- 可以编辑 Tool 草稿。
- 可以查看 publish QC report。
- 可以整理发布备注和提醒 super_admin 复核。
- 最小实现中不直接发布。
- 后续如允许 admin 发布低风险草稿，必须额外设计更严格 gate，不在 Phase 9B5 范围内。

### super_admin

- 可以查看 publish QC report。
- 可以在 `blockerCount = 0` 时执行最终发布。
- 可以在 warning 存在时填写 `reviewNotes` 并继续发布。
- 不能覆盖 blocker。

## AdminLog 设计

成功发布时写入：

```ts
{
  action: "tool.publish.final";
  entityType: "tool";
  entityId: toolId;
  adminId: currentAdmin.id;
  metadata: {
    oldStatus: "draft";
    newStatus: "published";
    publishedAt: string;
    qc: {
      blockerCount: 0;
      warningCount: number;
      passCount: number;
      warningKeys: string[];
    };
    reviewNotes?: string;
  };
}
```

发布被阻断时也建议写入审计日志：

```ts
{
  action: "tool.publish.blocked";
  entityType: "tool";
  entityId: toolId;
  adminId: currentAdmin.id;
  metadata: {
    reason: "qc_blockers" | "not_draft" | "permission_denied" | "confirm_missing";
    blockerKeys?: string[];
    warningKeys?: string[];
  };
}
```

## 审计安全边界

- AdminLog 只记录 QC key、计数、状态和人工备注。
- 不记录 prompt 原文。
- 不记录 raw AI response。
- 不记录 raw input text。
- 不记录第三方官网长篇正文。
- 不记录 API Key 或环境变量。

