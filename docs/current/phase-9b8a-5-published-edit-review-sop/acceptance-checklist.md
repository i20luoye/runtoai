# Acceptance Checklist — 系统验收清单

本清单用于验收 Phase 9B8A 所实现的“已发布工具编辑后待复核功能”。验收分为**白盒审计**、**后端 API 验证**与**前端交互验证**三个维度。

---

## 一、白盒与数据库结构验证 (Database & Code Review)

- [ ] **迁移脚本与模型字段校验**
  - 确认在 `apps/api/prisma/schema.prisma` 的 `Tool` 模型中只增加了 `reviewRequired`、`lastEditedAfterPublishAt` 和 `lastReviewedAt` 3 个字段。
  - 确认存在 Prisma 迁移脚本 `apps/api/prisma/migrations/20260619165131_add_published_edit_review_fields/migration.sql`。
  - `reviewRequired` 字段默认值应为 `false`，两处时间戳字段类型为可空 (`DateTime?`)。
- [ ] **DTO 与 API 响应结构校验**
  - 确认 `apps/api/src/modules/tools/dto/tool-response.dto.ts` 中的 `ToolListItemDto` 和 `ToolDetailDto` 正确暴露了 `reviewRequired` (boolean)、`lastEditedAfterPublishAt` (date | null)、`lastReviewedAt` (date | null) 3 个字段。
  - 确认 `apps/api/src/modules/tools/mappers/tool.mapper.ts` 中的 mapper 正确对这 3 个字段进行了值拷贝和映射。

---

## 二、后端业务逻辑与 API 验收 (Backend API Verification)

- [ ] **首次手动发布流转校验**
  - 调用 `POST /api/admin/tools/:id/publish` 发布一个 `draft` 工具。
  - 验证响应中该工具的 `reviewRequired` 为 `false`，`lastReviewedAt` 等于发布时间，且 `lastEditedAfterPublishAt` 为 `null`。
- [ ] **已发布工具编辑自动打标校验**
  - 对已发布状态的工具执行普通编辑修改（`PATCH /api/admin/tools/:id`）。
  - 验证响应及数据库记录中，该工具的 `reviewRequired` 被自动设置为 `true`，且 `lastEditedAfterPublishAt` 被记录为当前编辑时间。
  - 确认同一事务中写入了一条 action 为 `edit_tool_published` 的 `AdminLog`，其 metadata 内包含 `reviewRequired: true` 及同步状态 `searchSyncStatus`。
  - *非已发布工具不受影响*：编辑 `draft` 或 `archived` 工具时，验证 `reviewRequired` 仍保持 `false`。
- [ ] **编辑后只读 QC 绕过校验**
  - 对被编辑的已发布工具调用 QC 检查接口 `GET /api/admin/tools/:id/publish-qc`。
  - 验证 QC 报告中，关于 `status.not_draft` 校验规则判定为 `pass` 或自动豁免，表明 QC 系统支持对已发布工具运行日常 QC。
- [ ] **复核权限拦截校验 (Role Authorization)**
  - 使用 `editor` 角色的 Token 调用 `POST /api/admin/tools/:id/mark-reviewed` 接口。
  - 确认接口返回 `403 Forbidden` 错误。
- [ ] **复核参数与状态机校验 (Validation & Conflicts)**
  - 传入 `confirm: false` 或 `reviewNotes` 为空/纯空格调用复核接口，验证返回 `400 Bad Request` 错误。
  - 对处于 `draft` 或 `archived` 状态的工具调用复核接口，验证返回 `409 Conflict` 错误（复核只能对 `published` 工具进行）。
- [ ] **成功复核清除标记校验**
  - 使用 `admin` 或 `super_admin` 角色，传入有效参数（`{"confirm": true, "reviewNotes": "人工复核无误"}`）调用复核接口。
  - 确认接口返回 `200 OK`，且该工具的 `reviewRequired` 恢复为 `false`，`lastReviewedAt` 更新为复核确认时间。
  - 确认在事务中生成了 action 为 `review_tool_edit` 的 `AdminLog`，metadata 完整记录了复核备注和操作人 ID。
- [ ] **下架状态重置校验**
  - 调用 `POST /api/admin/tools/:id/unpublish` 下架一个待复核的已发布工具。
  - 确认下架成功后，该工具的 `reviewRequired` 自动被重置为 `false`，状态变更为 `archived`。
- [ ] **搜索同步解耦校验**
  - 在 Typesense 模拟不可用状态下执行已发布工具编辑或复核操作。
  - 确认操作响应中 `searchSyncStatus` 返回 `failed` 且包含具体报错，但数据库中的事务全部提交，数据未发生回滚。

---

## 三、前端管理界面验收 (Frontend UI Verification)

- [ ] **警示条展示校验**
  - 以任意管理员身份登录，进入一个被编辑过但尚未复核的已发布工具编辑页。
  - 确认表单上方展示黄色警示横幅：`⚠️ 该已发布工具有发布后编辑，尚未人工复核。`
  - 确认该横幅在 `draft` 状态、未编辑的已发布状态、或已复核的已发布状态工具页面下均不显示。
- [ ] **角色交互权限校验**
  - 以 `editor` 登录，编辑页顶部的“确认已复核”面板被渲染，但“标记为已复核”按钮呈置灰禁用状态，且伴随“无权限，请联系主管审核”的明确文字提示。
  - 以 `admin` 或 `super_admin` 登录，上述面板中的多行备注输入框可用，点击“标记为已复核”按钮会触发二次确认对话框。
- [ ] **操作联动刷新校验**
  - 在二次确认框中点击“确定”，接口请求成功后，编辑页面自动执行刷新或局部重载，黄色警示横幅及复核面板立刻消失。

---

## 四、历史流转回归校验 (Regression Safety Check)

- [ ] **旧发布通道拦截校验**
  - 确认无法通过普通 `PATCH /api/admin/tools/:id` 把一个 `draft` 或 `archived` 工具状态直接改为 `published`。
  - 确认无法通过普通 `PATCH /api/admin/tools/:id` 把一个 `published` 工具修改为 `archived`、`draft`、`rejected` 或 `pending_review` 状态。
- [ ] **前端表单状态选择回归**
  - 确认在编辑已发布工具时，状态选择下拉菜单中不存在 `published` 或 `archived` 选项，依然保持只读状态提示，防止误操作。
