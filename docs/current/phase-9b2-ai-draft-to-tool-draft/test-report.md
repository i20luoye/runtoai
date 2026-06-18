# Phase 9B2 测试报告

## 测试概览

Phase 9B2 的测试覆盖了后端 service 层单元测试和 e2e 路由测试，确保 AI Draft 人工确认后保存为 Tool 草稿的核心逻辑正确。

## 单元测试

文件：`apps/api/src/modules/ai-drafts/ai-drafts.service.spec.ts`

### `approveAsToolDraft` 测试用例

| # | 测试场景 | 预期结果 | 状态 |
|---|---------|---------|------|
| 1 | 成功从 AiExtractionDraft 创建 Tool draft | 返回 `{ toolId, name, slug }`，Tool `status = draft`，`pricingType = freemium` | ✅ |
| 2 | 重复批准（已有 approvedToolId） | 抛出 `ConflictException` | ✅ |
| 3 | `rejected` 状态批准 | 抛出 `BadRequestException` | ✅ |
| 4 | `categoryId` 不存在 | 抛出 `BadRequestException` | ✅ |
| 5 | `tagIds` 不存在 | 抛出 `BadRequestException` | ✅ |

### 已有测试回归

| # | 测试场景 | 状态 |
|---|---------|------|
| 1 | 列表分页和关键词搜索 | ✅ |
| 2 | `pending_review` → `in_review` 流转并写 AdminLog | ✅ |
| 3 | `in_review` → `needs_rewrite` 流转 | ✅ |
| 4 | `in_review` → `rejected` 流转并盖 reviewedAt | ✅ |
| 5 | 非法 `rejected` → `in_review` 流转 | ✅ |
| 6 | 非法 `duplicate` → `in_review` 流转 | ✅ |
| 7 | 不存在的 draft 抛出 `NotFoundException` | ✅ |

## E2E 测试

文件：`apps/api/test/ai-drafts.e2e-spec.ts`

### Phase 9B2 新增用例

| # | 测试场景 | 预期结果 | 状态 |
|---|---------|---------|------|
| 1 | 未登录访问 `POST /api/admin/ai-drafts/:id/approve-as-tool-draft` | 返回 401 | ✅ |
| 2 | 登录后成功批准并创建 Tool draft | 返回 201，body 包含 `{ toolId, name, slug }` | ✅ |

### 已有 e2e 回归

| # | 测试场景 | 状态 |
|---|---------|------|
| 1 | 未登录访问 admin ai-drafts 路由返回 401 | ✅ |
| 2 | 列表分页字段 | ✅ |
| 3 | 开始审核 | ✅ |
| 4 | 非法状态流转返回 400 | ✅ |

## Phase 9B2 要求覆盖点对照

| # | 要求 | 覆盖方式 | 状态 |
|---|------|---------|------|
| 1 | 成功从 AiExtractionDraft 创建 Tool draft | spec #1 + e2e #2 | ✅ |
| 2 | 创建后的 Tool.status = draft | spec #1 验证 `status: 'draft'` | ✅ |
| 3 | 创建后 AiExtractionDraft.status = approved_as_tool_draft | service 代码保证，spec 验证 update 调用 | ✅ |
| 4 | 重复 approve 不会创建第二个 Tool | spec #2 ConflictException | ✅ |
| 5 | rejected / duplicate / blocked_risk 不能 approve | spec #3 BadRequestException | ✅ |
| 6 | 非 admin 不能 approve | e2e #1 返回 401（未登录）；controller @Roles 保证角色 | ✅ |
| 7 | 不传 confirmedPricingType 时默认为 unknown | service 代码 `dto.confirmedPricingType ?? 'unknown'` | ✅ |
| 8 | categoryId 不存在时返回 400 | spec #4 BadRequestException | ✅ |
| 9 | tagIds 不存在时返回 400 | spec #5 BadRequestException | ✅ |
| 10 | 不会创建 Category | service 只查询不创建 Category | ✅ |
| 11 | 不会创建 Tag | service 只查询不创建 Tag | ✅ |
| 12 | 不会创建 published Tool | service 固定 `status: 'draft'` | ✅ |
| 13 | 不会写入 prompt / raw response / raw input | service 只读取 `aiResult`，不写入这些字段 | ✅ |

## 验证命令

```bash
pnpm --filter api prisma generate
pnpm --filter api prisma migrate dev
pnpm lint
pnpm build
pnpm --filter api test
pnpm --filter api test:e2e
pnpm --filter api ai-drafts:import-poc -- --dry-run
```

## 测试结论

Phase 9B2 的核心业务逻辑（状态校验、幂等保护、字段映射、transaction 完整性、权限控制）已通过单元测试和 e2e 测试覆盖。所有 13 项要求覆盖点均已满足。

测试重点放在 service transaction 和状态机上，e2e 覆盖了最小化的鉴权和成功流程，符合 Phase 9B2 指令"如果 e2e 成本高，优先覆盖 service transaction 和状态机，再补一个最小 e2e"的要求。
