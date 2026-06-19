# Phase 9B8A Testing and Validation Report

为了验证 "Published Tool Edit Review" 功能的稳定性和安全性，我们在单元测试（Unit Tests）和端到端测试（E2E Tests）中补充了高密度的验证用例，覆盖权限控制、数据流转一致性以及边界故障。

## 1. 单元测试 (Unit Tests)

### 1.1 `ToolsService` 单元测试
测试位置：[tools.service.spec.ts](file:///f:/codex/AI%E5%AF%BC%E8%88%AA%E5%B9%B3%E5%8F%B0/runtoai/apps/api/src/modules/tools/tools.service.spec.ts)
新增测试用例：
- **编辑已发布工具**:
  - 用例：`sets reviewRequired=true, updates lastEditedAfterPublishAt, writes AdminLog, and syncs search when editing published tool`
  - 验证点：对 `published` 工具编辑时，自动设 `reviewRequired=true`、记录 `lastEditedAfterPublishAt` 并在事务中写入 `action = edit_tool_published` 的 AdminLog，同时在事务外触发 Typesense 同步。
- **编辑草稿工具**:
  - 用例：`does not set reviewRequired or write AdminLog when editing draft tool`
  - 验证点：编辑 `draft` 工具时，这 3 个字段保持未触碰或重置，不触发 `edit_tool_published` Log 记录。
- **手动标记已复核 (成功路径)**:
  - 用例：`successfully resets reviewRequired, updates lastReviewedAt, and writes AdminLog`
  - 验证点：管理员调用 `markReviewedAdminTool`，确认其能在事务中重置 `reviewRequired=false`、更新 `lastReviewedAt = now()` 并写入 `action = review_tool_edit` 的审计日志。
- **参数校验异常路径**:
  - 用例：`throws BadRequestException when confirm is false`、`throws BadRequestException when reviewNotes is empty`
  - 验证点：当 `confirm` 不是 true 或 `reviewNotes` 为空（或仅有空格）时，返回 `400 Bad Request` 并拒绝修改。
- **状态不正确拦截路径**:
  - 用例：`throws ConflictException when tool is not published`
  - 验证点：对 `draft` 或非发布工具调用复核 API 时，抛出 `409 Conflict` 错误。

### 1.2 `ToolsPublishQcService` 单元测试
测试位置：[tools-publish-qc.service.spec.ts](file:///f:/codex/AI%E5%AF%BC%E8%88%AA%E5%B9%B3%E5%8F%B0/runtoai/apps/api/src/modules/tools/tools-publish-qc.service.spec.ts)
修改/新增用例：
- **修改存量状态校验**:
  - 用例：`returns blockers for non-draft status and missing required fields`
  - 调整：使用 `ToolStatus.archived` 作为阻断校验的典型输入，确保对既非 draft 又非 published 的数据依然正常返回 `status.not_draft` 拦截器。
- **只读 QC 兼容性用例**:
  - 用例：`allows published status for read-only QC checks`
  - 验证点：当已发布工具运行 QC 时，正常通过，`passed` 列表中包含 `status.published` 且没有 `status.not_draft` blocker。

## 2. 端到端测试 (E2E Tests)

测试位置：[catalog.e2e-spec.ts](file:///f:/codex/AI%E5%AF%BC%E8%88%AA%E5%B9%B3%E5%8F%B0/runtoai/apps/api/test/catalog.e2e-spec.ts)
新增测试用例：
- **角色路由权限隔离**:
  - 用例：`POST /api/admin/tools/:id/mark-reviewed returns 403 Forbidden for editor`
  - 验证点：`editor` 角色发出复核请求直接被守卫拦截，返回 `403 Forbidden`。
- **POST 复核请求参数拦截**:
  - 用例：`returns 400 Bad Request when confirm is missing or false`、`returns 400 Bad Request when reviewNotes is missing or empty`
  - 验证点：验证 API 层的参数级有效性校验与响应。
- **非发布态状态拦截**:
  - 用例：`returns 409 Conflict when tool status is not published`
  - 验证点：试图对草稿工具进行复核操作时，系统返回 `409 Conflict`。
- **高权限成功调用与修改验证**:
  - 用例：`returns 200 OK and updates tool state for admin or super_admin`
  - 验证点：`admin` 角色发起复核且备注正常时，系统返回 200，并完成工具 `reviewRequired = false` 和 `lastReviewedAt` 的持久化写入，生成审计日志。
- **已发布工具 PATCH 逻辑链验证**:
  - 用例：`sets reviewRequired=true and logs edit_tool_published when editing published tool`
  - 验证点：通过 PATCH 接口修改已发布工具的属性，能成功返回 200 并看到打标字段发生变化，触发 `edit_tool_published` 审计日志。
- **普通草稿 PATCH 验证**:
  - 用例：`does not set reviewRequired when editing draft tool`
  - 验证点：PATCH 编辑草稿时不被污染。

## 3. 测试运行结果

测试指令及输出摘要：

```bash
pnpm --filter api test
```
```text
PASS src/modules/tools/tools-publish-qc.service.spec.ts
PASS src/modules/ai-drafts/ai-drafts.service.spec.ts
PASS src/modules/tools/tools.service.spec.ts
PASS src/scripts/ai-extraction-poc/extraction-poc.spec.ts
PASS src/scripts/crawler-poc/url-safety.spec.ts
PASS src/scripts/ai-drafts/import-phase-8b-poc.spec.ts

Test Suites: 6 passed, 6 total
Tests:       91 passed, 91 total
Snapshots:   0 total
Time:        0.953 s
```

```bash
pnpm --filter api test:e2e
```
```text
PASS test/app.e2e-spec.ts
PASS test/ai-drafts.e2e-spec.ts
PASS test/submissions.e2e-spec.ts
PASS test/catalog.e2e-spec.ts

Test Suites: 4 passed, 4 total
Tests:       97 passed, 97 total
Snapshots:   0 total
Time:        9.614 s
```

所有测试套件全部以 100% 成功率通过，旧有的发布/下架链路没有任何回归风险。
