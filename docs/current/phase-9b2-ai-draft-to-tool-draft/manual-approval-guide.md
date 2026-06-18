# Phase 9B2 人工审核操作指南

## 前置条件

1. 本地数据库已运行（`pnpm docker:up`）
2. 已执行 migration（`pnpm db:migrate`）
3. 已导入 AI Draft 样本数据

如果本地数据库没有 AI Draft，运行：

```bash
pnpm --filter api ai-drafts:import-poc -- --apply
```

## 操作流程

### 1. 登录后台

访问 `/admin/login`，使用 super_admin 账号登录。

测试账号：

```text
Email: superadmin@runtoai.cn
Password: change_me_super_admin_password
```

### 2. 进入 AI Draft 队列

访问 `/admin/ai-drafts`，查看待审核的 AI Draft 列表。

### 3. 进入 AI Draft 详情

点击任意一条 AI Draft，进入详情页。

详情页展示：

- AI Draft 元信息（状态、置信度、AI 编辑量、来源、模型等）
- AI 结构化结果（`aiResult` JSON）
- 字段审核记录、riskFlags、uncertainFields
- "人工确认并保存为 Tool 草稿"操作区

### 4. 人工确认分类

在"主分类选择"下拉框中，选择一个已有的分类。

- 下拉框只包含系统中已存在的分类
- 不支持新建分类
- 如果 AI 提取了 `categorySuggestions`，会显示在下方作为参考
- 系统会自动预选与 AI 建议匹配的分类（按名称模糊匹配）

### 5. 人工确认标签

在"标签选择"复选框区域，勾选合适的标签。

- 复选框只包含系统中已存在的标签
- 不支持新建标签
- 如果 AI 提取了 `tagSuggestions`，会显示在下方作为参考
- 系统会自动预选与 AI 建议匹配的标签（按名称或 slug 模糊匹配）
- 可以不选任何标签

### 6. 人工确认定价

在"定价模式确认"下拉框中，选择定价类型：

- `unknown`（未知）— 默认值
- `free`（免费）
- `freemium`（免费加值）
- `paid`（纯付费）

如果 AI 提取了 `pricingSummary`，会显示在下方作为参考。

**重要**：不确认定价时默认使用 `unknown`，不会使用 AI 提取的 `pricingType` 直接发布。

### 7. 人工确认 FAQ

在"常见问题 FAQ 勾选确认"区域：

- **默认全部不勾选**
- 只有手动勾选的 FAQ 才会写入 Tool 草稿
- 可以全部跳过（不勾选任何 FAQ）
- 如果 AI 没有提取到 FAQ，会显示"未提取到常见问题，安全跳过"

### 8. 保存为 Tool 草稿

点击"确认并保存为 Tool 草稿"按钮。

按钮启用条件：

- 当前 AI Draft 状态不是 `rejected` / `duplicate` / `blocked_risk`
- 没有 `approvedToolId`（未批准过）
- 已选择主分类

### 9. 验证结果

成功后：

- 页面显示绿色成功提示
- 显示创建的 Tool 名称和 Tool ID
- 提供"去后台编辑/发布此工具"链接，跳转到 `/admin/tools/[id]/edit`
- 按钮消失，禁止重复创建

### 10. 后续操作

创建的 Tool 草稿状态为 `draft`，需要：

1. 在后台工具编辑页完善信息
2. 人工复核 pricingSummary / pros / cons 等内容
3. 确认无误后手动发布（本阶段不涉及发布流程）

## 状态流转说明

AI Draft 状态机：

```text
pending_review → in_review → approved_as_tool_draft
pending_review → approved_as_tool_draft
in_review → needs_rewrite → approved_as_tool_draft
```

终态：

- `rejected` — 不可批准
- `duplicate` — 不可批准
- `blocked_risk` — 不可批准
- `approved_as_tool_draft` — 已批准，不可重复操作

## 幂等保护

同一个 AI Draft 不能重复创建多个 Tool：

- 如果 `approvedToolId` 已存在，再次调用 API 返回 409 Conflict
- 前端按钮在批准成功后消失

## 常见问题

### Q: 为什么 categoryId 是必填的？

A: Phase 9B2 要求分类必须人工确认，不允许 AI 自动分配。每个 Tool 草稿必须关联至少一个分类。

### Q: 为什么 FAQ 默认不写入？

A: AI 提取的 FAQ 质量参差不齐，直接写入可能产生误导性内容。只有人工勾选确认的 FAQ 才会写入草稿。

### Q: 创建的 Tool 草稿可以直接发布吗？

A: 不可以。Phase 9B2 只创建 `status = draft` 的 Tool。发布需要后续在工具编辑页手动操作，不在本阶段范围内。

### Q: 批准后可以撤销吗？

A: 不可以。`approved_as_tool_draft` 是终态。如果需要修改，请到后台工具编辑页修改创建的 Tool 草稿。
