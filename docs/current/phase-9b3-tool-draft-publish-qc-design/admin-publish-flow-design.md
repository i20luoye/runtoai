# 后台人工发布流程设计

## 流程概览

```text
Tool.status=draft
-> 编辑草稿
-> 运行 publish QC
-> 修正阻断项
-> 标记 ready_to_publish
-> admin / super_admin final review
-> published
```

本流程只是设计，不在 Phase 9B3 实现。

## 页面设计建议

### Tool 编辑页

- 显示草稿来源：人工创建、用户投稿、AI Draft 转换。
- 显示发布前 QC 入口。
- 对 pricing、category、tag、FAQ、SEO、riskFlags 显示确认状态。
- 有阻断项时隐藏或禁用发布按钮。

### Publish QC 面板

- 分组展示基础信息、定价、分类标签、内容、FAQ、SEO、风险、重复工具。
- 每一项显示 `pass / warning / block`。
- block 项必须给出原因和修复建议。
- warning 项允许继续，但需要审核备注。

### Final Review 面板

- 显示最后一次 QC 结果。
- 显示最近编辑人、提交发布人、最终审核人。
- 显示高风险字段修改历史。
- super_admin 可以覆盖阻断，但必须填写覆盖理由。

## 操作流程

1. editor 编辑 Tool 草稿。
2. editor 或 admin 运行 publish QC。
3. 如果存在 block 项，回到编辑状态。
4. admin 修复或确认风险后标记 ready_to_publish。
5. super_admin 执行最终发布。
6. 系统写入 AdminLog。

## 不允许的流程

- AI Draft 直接发布。
- Tool 草稿绕过 QC 发布。
- editor 最终发布。
- 未处理 riskFlags 时发布。
- 未确认 FAQ 时发布 FAQ。
- 系统自动把 draft 改为 published。
