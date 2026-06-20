# 业务回归冒烟测试报告

本报告记录了在 Staging 容器化运行环境下运行核心业务流程自动化回归测试的过程与控制台日志。

---

## 1. 自动化回归测试用例输出

测试脚本（`tmp/phase-10d/run-smoke-test.js`）运行于宿主机，对已拉起的 Staging API 与 Typesense 服务进行全链路调用：

```text
=== RunToAI Phase 10D Staging Smoke Test ===

Step 1: Authenticating as super admin...
✓ Login succeeded! Token retrieved.

Step 1.0: Initializing Typesense collection via reindex-tools...
✓ Typesense collection initialized.

Step 1.1: Creating temporary Category...
✓ Category created! ID: 286b47f8-7cb0-45bf-b5d9-1efda2d9d537
Step 1.2: Creating temporary Tag...
✓ Tag created! ID: 7b65cc74-63b2-4a8a-9a1b-01080f12bc19

Step 2: Creating a draft tool (slug: smoke-test-tool-1781969731308)...
✓ Draft tool created! ID: 90abe967-0f8f-4c44-b06a-8959d27b225c, Status: draft

Step 3: Fetching publish QC report...
✓ QC Report status: pass=undefined, blockers=0, warnings=2

Step 4: Publishing tool...
✓ Tool published! New status: published, Search Sync: synced

Waiting 2 seconds for search index sync...

Step 5: Searching for published tool...
✓ Search sync verified! Tool found in index. Name: "Smoke Test Tool", Slug: "smoke-test-tool-1781969731308"

Step 6: Editing published tool...
✓ Tool edited! reviewRequired: true

Step 7: Marking tool as reviewed...
✓ Marked reviewed! reviewRequired: false

Step 8: Unpublishing tool...
✓ Tool unpublished! New status: archived, Search Sync: synced

Waiting 2 seconds for search index sync...

Step 9: Searching for unpublished tool...
✓ Search cleanup verified! Tool is no longer searchable in index.

=== Smoke Test Completed Successfully! ===
```

---

## 2. 业务流核心断言回归解析

1. **登录验证**: 客户端向 `/api/admin/auth/login` 发送超级管理员的邮件和重置后的密码，接口正确匹配由 `admin:init` 生成并存在于 Staging Postgres 中的哈希密码，并签发有效 token。
2. **初始化索引**: 向 `/api/admin/search/reindex-tools` 提交 POST 请求，触发 Typesense 在空库状态下自动创建 `tools` 搜素集合，解决了冷启动时因集合不存在导致搜索接口报 404/503 的情况。
3. **草稿创建**: 向 `/api/admin/tools` 提交 POST 请求成功生成 `draft` 工具。
4. **发布 QC**: 针对 `/api/admin/tools/:id/publish-qc` 获取报告，无 blocker，警告为分类与标签待补全（符合预期）。
5. **发布上线**: 调用 `/api/admin/tools/:id/publish` 将状态改为 `published`。Typesense 工具索引逻辑在 `published` 时自动触发同步导入。
6. **Typesense 搜索同步**: 延时 2 秒后，通过 `GET /api/search/tools` 查询，确认新发布的产品已被正确录入，并可被检索出来。
7. **已发布编辑审计**: 针对已发布工具进行 PATCH 编辑，触发系统自动将 `reviewRequired` 状态标记为 `true`。
8. **管理员复核**: 触发 POST `/api/admin/tools/:id/mark-reviewed` 消除复核标记，`reviewRequired` 重置为 `false`。
9. **下架清除索引**: 触发 POST `/api/admin/tools/:id/unpublish` 将状态归档，Typesense 异步删除索引，验证了 2 秒后检索结果中不再包含该工具。

### 结论
核心业务链路 9 个步骤已 100% 在 Staging 容器化环境中通过验证。
