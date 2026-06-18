# 发布前 QC API 草案

本文件只描述后续可能实现的 API，不在 Phase 9B3 开发。

## GET /admin/tools/:id/publish-qc

用途：返回 Tool 草稿的发布前 QC 结果。

建议返回：

```json
{
  "toolId": "tool-id",
  "status": "draft",
  "overallStatus": "block",
  "checks": [
    {
      "key": "pricing.confirmed",
      "status": "block",
      "message": "pricingType 尚未人工确认"
    }
  ],
  "canMarkReady": false,
  "canPublish": false
}
```

## POST /admin/tools/:id/mark-ready-to-publish

用途：admin 将通过 QC 的草稿标记为待最终发布。

设计约束：

- 仅 admin / super_admin 可调用。
- Tool 必须是 draft。
- QC 不能存在 block 项。
- warning 项存在时必须填写备注。
- 必须写 AdminLog。

## POST /admin/tools/:id/publish

用途：super_admin 最终发布草稿。

设计约束：

- 仅 super_admin 可调用。
- Tool 必须处于 ready_to_publish 逻辑状态。
- 必须重新运行 publish QC，避免发布前数据被修改。
- 有 block 项时默认拒绝。
- super_admin 覆盖阻断时必须填写理由。
- 成功后才允许将 `Tool.status` 改为 `published`。
- 必须写 AdminLog。

## POST /admin/tools/:id/block-publish

用途：admin / super_admin 阻断发布并记录原因。

设计约束：

- 必须填写阻断原因。
- 可选填写建议修复项。
- 必须写 AdminLog。
- 不修改为 published。

## 错误码建议

- `400`: 当前状态不允许该操作，或缺少必填审核备注。
- `401`: 未登录。
- `403`: 权限不足。
- `404`: Tool 不存在。
- `409`: slug 冲突、重复工具未排除、数据在 QC 后发生变化。
