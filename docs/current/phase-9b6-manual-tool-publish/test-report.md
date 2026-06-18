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

## Commands

本阶段已运行：

```bash
pnpm lint
pnpm build
pnpm --filter api test
pnpm --filter api test:e2e
```

结果：全部通过。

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

不得提交本地数据库数据。

当前环境检查结果：`localhost:5433` 不可连接，Docker API 不可用，因此未执行真实本地数据库发布验证。该项需要在本地 PostgreSQL / Docker Desktop 可用后补跑。
