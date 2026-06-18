# 最小人工发布流程

## 主流程

```text
Tool.status=draft
-> admin / super_admin 打开 Tool 编辑页
-> 查看 Phase 9B4 publish QC report
-> blockerCount 必须为 0
-> warningCount > 0 时必须填写人工审核备注
-> super_admin 点击“发布”
-> 二次确认弹窗
-> 后端重新运行 publish QC
-> Tool.status=published
-> publishedAt=now
-> AdminLog 写入发布动作
-> 前台工具列表、详情、搜索索引和 sitemap 在后续同步逻辑中可见
```

## 为什么必须重新运行 QC

前端展示的 QC report 可能已经过期。例如管理员打开页面后，另一个人修改了 slug、分类、FAQ 或 SEO。发布 API 不能信任前端传回的 QC 结果，必须在服务端发布前重新运行 Phase 9B4 的只读 QC。

## 二次确认要求

二次确认弹窗必须明确说明：

- 发布后该工具将在前台可见。
- 请确认价格、分类、标签、FAQ、SEO 均已人工审核。
- 请确认没有未处理的 riskFlags / uncertainFields。
- 本操作会写入 AdminLog。

`warningCount > 0` 时，必须填写 `reviewNotes`，说明为什么仍然可以发布。

## 不允许的流程

- editor 直接发布。
- admin 绕过 super_admin 最终审核发布。
- 前端仅凭旧 QC report 发布。
- blocker 未清零时发布。
- 批量发布。
- AI 自动发布。
- Worker / BullMQ 自动发布。

