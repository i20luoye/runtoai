# 下一阶段（Phase 9B8A）最小开发范围定义

为了确保下一阶段的具体实现代码严格收敛，本篇明确规定了 Phase 9B8A 的允许实现范围、禁止行为、以及具体的功能开发与验证计划。

---

## 一、开发红线与范围划分

### 1. 允许做什么 (Scope)
*   **字段扩展**：在 `Tool` 模型中追加 `reviewRequired` (Boolean, 默认 `false`)、`lastEditedAfterPublishAt` (DateTime?)、`lastReviewedAt` (DateTime?)。
*   **PATCH 接口更新**：改造 `PATCH /api/admin/tools/:id`。当修改对象是已发布的工具时，在 Prisma 事务内同时更新 `reviewRequired = true` 及 `lastEditedAfterPublishAt`，且在事务内增加一条 `AdminLog (action=edit_tool_published)`。
*   **新增 mark-reviewed API**：实现 `POST /api/admin/tools/:id/mark-reviewed`。仅限管理员交叉复核通过时调用，在事务内重置 `reviewRequired = false`，更新 `lastReviewedAt`，并添加一条 `AdminLog (action=review_tool_edit)`。
*   **QC 脚本兼容**：在 `getPublishQcReport` 中放开对已发布工具的 status blocker 校验，保证能正确运行只读字段检查。
*   **前端 UI 展示**：在编辑页面显示“待复核”黄色警示横幅，并为 `admin` / `super_admin` 角色提供手动“标记已复核”按钮。

### 2. 禁止做什么 (Non-goals)
*   **🚫 禁止引入新关联表**：不引入 revision 表或 history 表，修改依然采用覆盖方式。
*   **🚫 禁止实现 Diff 比对与回滚**：不记录每次修改的差异，不提供版本回退功能。
*   **🚫 禁止状态自动下线/重新发布**：编辑后状态必须保持 `published`，不允许下线为 `draft`，复核后也不触发重新发布流程。
*   **🚫 禁止 Worker / BullMQ**。
*   **🚫 禁止 AI 自动复核**。

---

## 二、功能细化设计

### 1. 需要的新增与修改 API
*   **修改** `PATCH /api/admin/tools/:id`
*   **修改** `GET /api/admin/tools/:id/publish-qc`
*   **新增** `POST /api/admin/tools/:id/mark-reviewed`

### 2. 数据库修改与 Migration
*   文件：[schema.prisma](file:///f:/codex/AI导航平台/runtoai/apps/api/prisma/schema.prisma) 中 `Tool` 模型追加字段：
    ```prisma
    reviewRequired           Boolean   @default(false)
    lastEditedAfterPublishAt DateTime?
    lastReviewedAt           DateTime?
    ```
*   迁移命令：`pnpm --filter api prisma migrate dev --name add_published_edit_review_fields`

### 3. 需要记录的 AdminLog Actions
*   `edit_tool_published`：日常修改事件日志。
*   `review_tool_edit`：人工复核事件日志。

---

## 三、测试与验证保障

### 1. 自动化测试计划
*   **Unit Tests (`tools.service.spec.ts`)**：
    *   测试编辑已发布工具后，`reviewRequired` 自动转为 `true`，且 `lastEditedAfterPublishAt` 更新。
    *   测试编辑未发布（Draft）工具时，这三个字段保持不变。
    *   测试 `mark-reviewed` 接口能正确重置 `reviewRequired = false`，写入复核备注并写入 `AdminLog`。
*   **E2E Tests (`tools.e2e-spec.ts`)**：
    *   测试 `/mark-reviewed` 的权限守卫，验证 `editor` 调用返回 403，`admin` 调用成功通过。

### 2. 本地回归验证
每次提交前，必须通过以下构建与测试集回归：
```bash
pnpm lint
pnpm build
pnpm --filter api test
pnpm --filter api test:e2e
```

### 3. 真实 DB 验证建议
在本地开发环境执行以下手动验证链路：
1.  新增测试工具并以 `super_admin` 角色手动发布（状态变为 `published`）。
2.  以 `editor` 角色登录后台，修改该工具的 description 描述内容并保存。
3.  查询数据库，确认工具的 `reviewRequired === true`，且 `lastEditedAfterPublishAt` 记录了正确的时间。
4.  以前端 `editor` 角色尝试点击编辑页的“标记已复核”按钮，确认前端提示无权限，接口返回 403。
5.  以 `admin` 角色登录后台，在编辑页面点击“确认已复核”并输入备注。
6.  确认页面状态清除“待复核”警告，数据库中 `reviewRequired === false`，且 `AdminLog` 表新增了复核记录。
