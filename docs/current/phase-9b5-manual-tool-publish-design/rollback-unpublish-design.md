# 回滚 / 下架设计

本文件只做设计，不实现。

## 当前状态基础

当前 `ToolStatus` 已有：

```text
draft
pending_review
published
rejected
archived
```

当前没有 `hidden`。Phase 9B5 不建议立即新增 `hidden` 或写 migration。

## 误发布后的处理策略

### 优先策略：published -> archived

用于已经上线但需要从前台移除的工具。

设计效果：

- 前台 `/tools` 和 `/tools/:slug` 不再展示该 Tool。
- sitemap 不应继续包含该 Tool。
- 搜索索引应移除该 Tool。
- `publishedAt` 建议保留，作为首次发布时间历史。
- AdminLog 必须记录下架原因。

### 编辑回滚：published -> draft

用于误发布后仍需继续编辑并准备重新发布的工具。

设计效果：

- 前台不可见。
- `publishedAt` 建议保留原值或另行记录历史，不建议简单清空，避免丢失发布时间审计。
- 重新发布时应再次运行 publish QC。
- AdminLog 必须记录从 published 回到 draft 的原因。

## 不建议的策略

- 不建议删除 Tool。
- 不建议直接清空 SEO / FAQ / ToolContent。
- 不建议自动恢复到发布前快照，除非未来实现版本历史。
- 不建议新增 `hidden` 状态，除非后续明确需要“前台不可见但保留发布态”的独立语义。

## 搜索和 SEO 影响

下架或回到 draft 后：

- Typesense 中应删除或更新该 Tool。
- sitemap 应不再包含该 Tool。
- 工具详情页应返回 404 或不对前台公开。
- 如已被搜索引擎收录，后续可考虑 noindex 或 404 策略，但不在 Phase 9B5 实现。

