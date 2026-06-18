# 前端 UI 设计

## 入口位置

后台工具编辑页：

```text
apps/web/app/admin/(protected)/tools/[id]/edit/page.tsx
```

继续复用 Phase 9B4 的 QC 面板：

```text
apps/web/components/catalog/publish-qc-panel.tsx
```

## 展示规则

- 始终展示 publish QC report。
- `blockerCount > 0` 时显示“不可以发布”，发布按钮不可见或 disabled。
- `blockerCount = 0 && warningCount > 0` 时显示 warning 列表和“需要二次确认”。
- `blockerCount = 0 && warningCount = 0` 时显示“可进入最终发布确认”。

## 发布按钮规则

- editor：不显示发布按钮。
- admin：不显示最终发布按钮，可显示“请 super_admin 复核发布”的提示。
- super_admin：仅在 `Tool.status=draft` 且 `blockerCount=0` 时显示发布按钮。
- 不设计批量发布按钮。
- 不设计自动发布按钮。

## 二次确认弹窗

弹窗文案必须包含：

```text
发布后该工具将在前台可见。
请确认价格、分类、标签、FAQ、SEO 均已人工审核。
请确认所有 warning 均已有处理说明。
该操作会写入 AdminLog。
```

当 `warningCount > 0`：

- 必须显示 reviewNotes 输入框。
- 必须要求填写至少一段人工确认说明。

## 成功和失败状态

发布成功：

- 显示状态从 `draft` 改为 `published`。
- 显示 `publishedAt`。
- 提供前台详情页链接。

发布失败：

- 显示 blocker 或权限错误。
- 不隐藏 QC report。
- 不自动重试。

