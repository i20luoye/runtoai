# Phase 9B4 测试报告

## Targeted RED/GREEN 验证

RED 阶段：

- `pnpm.cmd --filter api test -- tools-publish-qc.service.spec.ts` 初次失败，原因是 `ToolsPublishQcService` 尚不存在。
- `pnpm.cmd --filter api test:e2e -- catalog.e2e-spec.ts` 初次失败，原因是 `/api/admin/tools/:id/publish-qc` 路由尚不存在，返回 404。

GREEN 阶段：

- `pnpm.cmd --filter api test -- tools-publish-qc.service.spec.ts` 通过。
- `pnpm.cmd --filter api test:e2e -- catalog.e2e-spec.ts` 通过。
- `pnpm.cmd build` 通过。

## 全量验证

- `pnpm.cmd lint` 通过。
- `pnpm.cmd build` 通过。
- `pnpm.cmd --filter api test` 通过，5 suites / 45 tests。
- `pnpm.cmd --filter api test:e2e` 通过，4 suites / 58 tests。

## 测试覆盖

- 完整 draft Tool 返回无 blocker，且不写数据库。
- 非 draft Tool 返回 blocker。
- 缺 name / slug / websiteUrl / category / ToolContent / SEO 返回 blocker。
- FAQ question / answer 缺失返回 blocker。
- tag / FAQ / features / useCases / pros / cons / pricingSummary 等质量缺口返回 warning。
- slug 与其他 Tool 冲突返回 blocker。
- 未登录访问 QC API 返回 401。
- 无权限角色访问 QC API 返回 403。
- editor 有权访问 QC API。
- 调用 QC API 后不修改 Tool.status，不调用 Tool update。
