# 核心业务流冒烟测试报告

本报告记录了在 Staging 环境中针对 RunToAI 核心生命周期的端到端自动化冒烟测试（Smoke Test）的过程与控制台日志。

---

## 自动化测试用例输出

测试脚本（`tmp/phase-10c/run-smoke-test.js`）运行于宿主机，直接对 Staging 容器化服务发起一系列完整的 API 调用：

```text
=== RunToAI Phase 10C Staging Smoke Test ===

Step 1: Authenticating as super admin...
✓ Login succeeded! Token retrieved.

Step 1.1: Fetching categories and tags...
✓ Fetched Category: "AI 聊天助手" (1c5d4872-7cc8-40c3-b0f7-1b525eff4fd0) and Tag: "聊天机器人" (8778bbbe-58fd-4562-b693-96c762c8f692)

Step 2: Creating a draft tool (slug: smoke-test-tool-1781936756004)...
✓ Draft tool created! ID: bfd1cbc7-0961-4335-9245-41196f0104c8, Status: draft

Step 3: Fetching publish QC report...
✓ QC Report status: pass=true, blockers=0, warnings=1

Step 4: Publishing tool...
✓ Tool published! New status: published, Search Sync: synced

Waiting 1.5 seconds for search index sync...

Step 5: Searching for published tool...
✓ Search sync verified! Tool found in index. Name: "Smoke Test Tool", Slug: "smoke-test-tool-1781936756004"

Step 6: Editing published tool...
✓ Tool edited! reviewRequired: true

Step 7: Marking tool as reviewed...
✓ Marked reviewed! reviewRequired: false

Step 8: Unpublishing tool...
✓ Tool unpublished! New status: archived, Search Sync: synced

Waiting 1.5 seconds for search index sync...

Step 9: Searching for unpublished tool...
✓ Search cleanup verified! Tool is no longer searchable in index.

=== Smoke Test Completed Successfully! ===
```

---

## 业务链条与断言解析

测试覆盖并断言了以下关键链路：

1. **登录验证**: 针对 `/api/admin/auth/login` 的 POST 请求正常校验 Staging 数据库并签发合法 JWT。
2. **草稿创建**: 成功在数据库中建立 `draft` 状态的 Tool，包含完整的 `content` 与 `seoMeta` 子项，关联分类及标签。
3. **QC 报告评估**: 验证 `toolsPublishQcService.getPublishQcReport` 是否无 Blocker 并通过状态。
4. **手动发布**: `/api/admin/tools/:id/publish` 将草稿状态流转为 `published`，同步触发 Typesense 索引写入。
5. **Typesense 搜索同步**: 延时 1.5 秒后，通过 `GET /api/search/tools` 查询，确认新发布的产品已可对外检索。
6. **已发布编辑审计**: 针对已发布工具进行 PATCH 编辑，触发系统自动将 `reviewRequired` 状态标记为 `true`，防止未经二次审核的变更。
7. **管理员复核**: 触发 POST `/api/admin/tools/:id/mark-reviewed` 消除复核标记，`reviewRequired` 重置为 `false`。
8. **下架清除索引**: 触发 POST `/api/admin/tools/:id/unpublish` 将状态归档（`archived`），同时 Typesense 异步删除索引，验证了 1.5 秒后检索结果中不再包含该工具。
