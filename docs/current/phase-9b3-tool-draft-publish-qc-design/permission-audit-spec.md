# 权限与审计设计

## 角色边界

### editor

- 可以编辑 Tool 草稿。
- 可以查看 publish QC 结果。
- 可以修复普通字段。
- 不能标记 ready_to_publish。
- 不能最终发布。
- 不能覆盖阻断项。

### admin

- 可以编辑 Tool 草稿。
- 可以运行 publish QC。
- 可以处理 warning 项。
- 可以在无 block 项时提交 ready_to_publish。
- 可以阻断发布并填写原因。
- 不能最终发布。
- 不能覆盖关键阻断项。

### super_admin

- 可以执行 admin 的所有动作。
- 可以最终发布。
- 可以在强理由下覆盖阻断项。
- 覆盖阻断项必须填写备注，并写入 AdminLog。

## AdminLog 建议

所有发布相关动作都应写入 `AdminLog`：

- `tool.publish_qc.run`
- `tool.publish_ready.mark`
- `tool.publish.block`
- `tool.publish.final`
- `tool.publish.override_block`

建议记录：

- `adminId`
- `targetType=tool`
- `targetId`
- 操作前状态
- 操作后状态
- QC overallStatus
- block / warning 项摘要
- 审核备注
- 覆盖理由
- 时间戳

## 审计原则

- 审计记录不能包含 API Key、prompt 原文、raw AI response、raw input text 或第三方官网长篇正文。
- 审计记录应记录“判断结果”和“处理理由”，不记录大段来源内容。
- 发布失败、阻断、覆盖阻断都应可回溯。
- 最终发布动作必须能定位到具体 super_admin。
