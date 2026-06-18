# Publish Gate 规则

## 必须阻断发布

以下任一情况必须返回错误并阻断发布：

- Tool 不存在。
- Tool.status 不是 `draft`。
- 当前管理员不是 `super_admin`。
- 请求体 `confirm !== true`。
- Phase 9B4 publish QC report 中 `blockerCount > 0`。
- name / slug / websiteUrl 缺失。
- slug 与其他 Tool 冲突。
- category 未关联。
- pricingType 缺失或非法。
- ToolContent 缺失。
- ToolContent.overview 缺失。
- SeoMeta 缺失。
- SeoMeta.title 或 SeoMeta.description 缺失。
- FAQ 存在但 question 或 answer 缺失。
- 来源 AI Draft 为 `rejected` 或 `blocked_risk`。
- riskFlags / uncertainFields 存在但缺少人工处理说明。
- duplicate 风险未排除。

## Warning 处理

以下情况不一定阻断发布，但必须要求二次确认和 `reviewNotes`：

- tag 未关联。
- FAQ 数量为 0。
- features / useCases / pros / cons 为空。
- pricingSummary 为空或过短。
- SEO title / description 长度不理想。
- 来自 AI Draft 的 Tool 缺少充分人工备注。

## Gate 返回建议

如果阻断：

```ts
{
  code: "PUBLISH_QC_BLOCKED";
  message: "Tool has publish QC blockers";
  blockerCount: number;
  blockers: PublishQcItem[];
}
```

如果需要补充备注：

```ts
{
  code: "PUBLISH_REVIEW_NOTES_REQUIRED";
  message: "Warnings require manual review notes";
  warningCount: number;
  warnings: PublishQcItem[];
}
```

## Gate 原则

- blocker 永远不能被覆盖。
- warning 可以由 `super_admin` 在二次确认中覆盖，但必须写明理由。
- `canPublish` 只是 QC 计算结果，不等于发布权限。
- 发布 API 必须自己重新计算 QC，不接受前端传入的 `canPublish`。

