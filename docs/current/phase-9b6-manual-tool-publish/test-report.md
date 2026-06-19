# Phase 9B6 Test Report

## Automated Coverage

新增或更新测试覆盖：

- 成功发布 draft Tool。
- 发布后 `Tool.status = published`。
- 发布后 `publishedAt` 非空。
- 发布时写入 `AdminLog`。
- 非 draft Tool 不能发布。
- `confirm` 缺失或为 `false` 不能发布。
- publish QC 存在 blocker 时不能发布。
- publish QC 存在 warning 且没有 `reviewNotes` 时不能发布。
- publish QC 存在 warning 且有 `reviewNotes` 时可以发布。
- 非 `super_admin` 不能发布。
- 发布动作不修改 ToolContent / ToolFaq / SeoMeta。
- 发布动作不创建 Category / Tag。
- 未登录请求返回 401。
- editor 请求返回 403。
- 重复发布返回 409。

### Publish Bypass Prevention（补修复新增）

封堵普通 create/update Tool 接口绕过专用 publish API 直接发布 Tool 的路径：

Unit tests（`tools.service.spec.ts` 新增 11 项）：

- `createAdminTool` 拒绝 `status=published`，抛 `BadRequestException`。
- `createAdminTool` 允许 `status=draft`，且不写 `publishedAt`。
- `createAdminTool` 省略 `status` 时默认 `draft`。
- `updateAdminTool` 对 draft Tool 传 `status=published` 抛 `BadRequestException`。
- `updateAdminTool` 对 pending_review Tool 传 `status=published` 抛 `BadRequestException`。
- `updateAdminTool` 对 rejected Tool 传 `status=published` 抛 `BadRequestException`。
- `updateAdminTool` 对 archived Tool 传 `status=published` 抛 `BadRequestException`。
- `updateAdminTool` 允许已 published Tool 传 `status=published` 做内容编辑，且不写 `publishedAt`。
- `updateAdminTool` 普通 PATCH 不写 `publish_tool` AdminLog。
- `updateAdminTool` 允许非 published 状态变更（如 archived），不触碰 `publishedAt`。
- `updateAdminTool` 当 Tool 不存在且 `status=published` 时抛 `NotFoundException`。

E2E tests（`catalog.e2e-spec.ts` 新增 10 项）：

- `POST /api/admin/tools` 传 `status=published` 返回 400。
- `PATCH /api/admin/tools/:id` super_admin 对 draft Tool 传 `status=published` 返回 400。
- `PATCH /api/admin/tools/:id` editor 对 draft Tool 传 `status=published` 返回 400。
- `PATCH /api/admin/tools/:id` admin role 对 draft Tool 传 `status=published` 返回 400。
- `PATCH /api/admin/tools/:id` 对 pending_review Tool 传 `status=published` 返回 400。
- `PATCH /api/admin/tools/:id` 对 rejected Tool 传 `status=published` 返回 400。
- `PATCH /api/admin/tools/:id` 对 archived Tool 传 `status=published` 返回 400。
- `PATCH /api/admin/tools/:id` 对已 published Tool 传 `status=published` 允许内容编辑，不写 `publishedAt`，不写 AdminLog。
- `POST /api/admin/tools/:id/publish` 专用发布 API 仍可成功发布合规 draft Tool（回归验证）。
- `POST /api/admin/tools/:id/publish` 重复发布返回 409（回归验证）。

## Commands

本阶段已运行：

```bash
pnpm lint
pnpm build
pnpm --filter api test
pnpm --filter api test:e2e
```

结果：

- `pnpm lint`：通过（apps/api + apps/web 均无错误）。
- `pnpm build`：通过（apps/web 全部路由预渲染成功）。
- `pnpm --filter api test`：6 suites / 64 tests 全部通过。
- `pnpm --filter api test:e2e`：4 suites / 73 tests 全部通过。

## Manual DB Verification

### 环境

- Docker Desktop 已恢复可用（`dockerDesktopLinuxEngine` 管道已连接）。
- PostgreSQL `localhost:5433` 可连接（容器 `runtoai-postgres`，healthy）。
- Redis `localhost:6379` 可连接（容器 `runtoai-redis`，healthy）。
- Typesense `localhost:8108` 可连接（容器 `runtoai-typesense`，healthy）。
- `prisma migrate status`：8 migrations 全部已应用，Database schema is up to date。
- `prisma generate`：Prisma Client v7.8.0 生成成功。
- `prisma seed`：已执行，数据库含 19 个 categories、52 个 tags、super_admin 账号。

### 真实 DB 发布验证结果（10/10 通过）

使用临时验证脚本（已删除，未提交）直接调用 `ToolsService` 和 `ToolsPublishQcService`，连接真实 PostgreSQL 数据库，验证以下 10 项：

1. **PASS** — 普通 `POST /api/admin/tools` 创建 `status=published` 失败：抛 `BadRequestException: Tools cannot be created as published. Use POST /api/admin/tools/:id/publish instead.`，未创建 Tool。
2. **PASS** — 普通 `PATCH /api/admin/tools/:id` 把 draft 改成 published 失败：抛 `BadRequestException: Tools cannot be published through the update API. Use POST /api/admin/tools/:id/publish instead.`，Tool 状态仍为 `draft`。
3. **PASS** — 专用 `POST /api/admin/tools/:id/publish` 发布合格 draft 成功：QC 报告 `canPublish=true, blockers=0, warnings=2 (tags.missing, seo.description_length), passes=12`，提供 `reviewNotes` 后发布成功，`newStatus=published, oldStatus=draft`。
4. **PASS** — 发布后 `Tool.status = published`：数据库查询确认 `status=published`。
5. **PASS** — 发布后 `publishedAt != null`：`publishedAt=2026-06-19T00:31:47.356Z`。
6. **PASS** — 发布后 `AdminLog.action = publish_tool` 存在：`adminLogId=bafb501c-e744-4fe3-9512-30b40184a351`，`adminId=13a0ec09-...`（真实 super_admin）。
7. **PASS** — 再次 publish 失败：抛 `ConflictException: Only draft tools can be published`。
8. **PASS** — 没有自动创建 Category / Tag：categories `19 -> 19`，tags `52 -> 52`。
9. **PASS** — 没有修改 ToolContent / ToolFaq / SeoMeta：`content.overview="A useful AI tool for verification."`，`faqs=1`（question="Is it free?"），`seo.title="Verify Phase 9B6 Tool"` 均未变。
10. **PASS** — 没有 Worker / BullMQ / 自动采集 / AI 调用：`publish_tool` AdminLog `0 -> 1`，该 Tool 无其他 AdminLog 记录。

### 结论

真实 DB 发布验证已完成，Phase 9B6 的发布链路、绕行封堵、AdminLog 与幂等保护均通过本地数据库验证。验证脚本为临时脚本，已删除，未提交。测试数据已清理。

### 是否发现 bug

否。真实 DB 验证未发现任何 bug。所有 10 项验证全部通过，业务逻辑行为符合预期。

### 是否有额外代码修复

否。真实 DB 验证未暴露任何 bug，无需额外代码修复。本次仅更新文档。

### PR #12 状态

PR #12 仍保持 Draft。真实 DB 发布验证已完成，但 PR #12 是否 Ready / 合并由团队确认后决定。