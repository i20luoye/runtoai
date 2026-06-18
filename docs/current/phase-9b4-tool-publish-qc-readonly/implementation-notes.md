# Phase 9B4 实现说明

## API

新增后台只读 API：

```text
GET /api/admin/tools/:id/publish-qc
```

实际访问路径：

```text
GET /api/admin/tools/:id/publish-qc
```

权限沿用后台工具管理权限：

```text
editor / admin / super_admin
```

## Service

新增：

```text
apps/api/src/modules/tools/tools-publish-qc.service.ts
```

核心方法：

```ts
getPublishQcReport(toolId: string): Promise<PublishQcReportDto>
```

该方法只读取：

- Tool
- ToolContent
- ToolFaq
- ToolCategory
- ToolTag
- SeoMeta
- 关联来源 AiExtractionDraft 的 riskFlags / uncertainFields / reviewNotes

## 前端 UI

后台工具编辑页新增只读 QC 面板：

```text
apps/web/app/admin/(protected)/tools/[id]/edit/page.tsx
apps/web/components/catalog/publish-qc-panel.tsx
```

展示内容：

- `canPublish`
- blocker / warning / pass 数量
- blockers 列表
- warnings 列表
- passed checks 折叠列表
- 明确提示本阶段只做 QC，不发布 Tool

## 为什么不直接发布

AI Draft 转换出的 Tool 草稿仍可能存在定价、分类、标签、FAQ、SEO、重复工具和风险项未完全确认的问题。Phase 9B4 只把这些风险显性化，避免后台误以为 draft 可以直接上线。

发布动作需要独立的人工 final review、权限控制、审计日志和阻断覆盖规则，应放在后续阶段单独实现。

