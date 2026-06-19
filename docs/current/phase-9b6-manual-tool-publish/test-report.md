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

如本地数据库可用，应使用安全测试 Tool 验证：

- 发布前状态为 `draft`。
- QC blocker 数量为 `0`。
- `super_admin` 发布成功。
- 发布后状态为 `published`。
- `publishedAt` 非空。
- `AdminLog` 已写入。
- 第二次发布失败。
- 未创建 Category / Tag。
- 未修改 ToolContent / ToolFaq / SeoMeta。

补修复还需验证：

- `POST /api/admin/tools` 传 `status=published` 返回 400，不创建 Tool。
- `PATCH /api/admin/tools/:id` 对 draft Tool 传 `status=published` 返回 400，不修改 Tool。
- `PATCH /api/admin/tools/:id` 对已 published Tool 传 `status=published` 可编辑内容，`publishedAt` 不变。
- 专用 `POST /api/admin/tools/:id/publish` 仍可正常发布。

不得提交本地数据库数据。

当前环境检查结果：`localhost:5433` 不可连接，Docker API 不可用（`dockerDesktopLinuxEngine` 管道未找到），因此未执行真实本地数据库发布验证。该项需要在本地 PostgreSQL / Docker Desktop 可用后补跑。
