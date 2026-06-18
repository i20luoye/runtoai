# 草稿可发布规则与阻断条件

## 目标状态设计

后续实现可以在不自动发布的前提下引入逻辑状态：

```text
Tool.status=draft
-> publish QC
-> ready_to_publish
-> admin/super_admin final review
-> published
```

`ready_to_publish` 在本阶段只是设计状态，不要求新增数据库字段。最小实现时可以先通过 QC 结果、AdminLog 或现有状态组合表达，等流程稳定后再考虑数据模型调整。

## 必须满足的可发布条件

- Tool 必须仍是 `draft`。
- name、slug、website、shortDescription 必须存在且通过人工确认。
- slug 必须唯一。
- website 必须可访问或已有明确人工豁免理由。
- pricingType 必须人工确认。
- category 至少有一个人工确认项。
- tag 必须人工确认或明确允许为空。
- ToolContent 必须完整。
- SEO title / description 必须自然且不误导。
- riskFlags 必须全部处理。
- uncertainFields 必须全部确认、删除或保守化。
- duplicate 检查必须完成。
- 有风险项时审核备注不能为空。

## 必须阻断发布的情况

- pricing 未确认。
- category 未确认。
- website 缺失。
- name 或 slug 与已有工具冲突。
- riskFlags 未处理。
- FAQ 未审核但准备展示到前台。
- confidenceScore 低于阈值且没有二次审核备注。
- ToolContent 缺失或明显模板化。
- duplicate 未排除。
- 审核备注为空但风险项存在。
- 存在敏感、违规或明显不适合收录的内容。
- AI 输出中出现不可验证的价格、功能、地区可用性或官方关系。

## 阈值建议

- `confidenceScore >= 80`: 可进入普通人工 QC。
- `60 <= confidenceScore < 80`: 必须二次审核关键字段。
- `confidenceScore < 60`: 默认阻断发布，除非 super_admin 记录明确覆盖理由。

阈值仅用于风险提示，不应替代人工判断。
