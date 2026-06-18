# Manual Publish Guide

## 适用范围

本指南仅适用于 Phase 9B6 的最小人工发布动作。

## 操作步骤

1. 使用 `super_admin` 登录后台。
2. 打开 Tool 编辑页。
3. 检查发布前 QC 面板。
4. 确认 blocker 数量为 `0`。
5. 如果存在 warning，填写人工审核备注。
6. 确认价格、分类、标签、FAQ、SEO 已人工审核。
7. 点击“确认人工发布”。
8. 在二次确认弹窗中确认发布。
9. 发布成功后，Tool 状态变为 `published`，前台可见。

## 阻断情况

以下情况不能发布：

- 当前用户不是 `super_admin`
- Tool 不存在
- Tool 当前状态不是 `draft`
- 未传入 `confirm: true`
- QC 存在 blocker
- QC 存在 warning 但未填写 `reviewNotes`

## 边界

Phase 9B6 不支持：

- 批量发布
- 自动发布
- 定时发布
- Worker / BullMQ 触发发布
- AI 自动判断发布
- 发布时自动创建分类或标签
- 发布时自动改写 FAQ、SEO 或内容字段

