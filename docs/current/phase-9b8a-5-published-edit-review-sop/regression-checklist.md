# Regression Checklist — 回归测试与质量检验清单

为了确保 Phase 9B8A 的合并未对 RunToAI 系统的已有核心功能（如工具草稿创建、常规编辑、专用发布、专用下架、Typesense 搜索同步等）产生负面影响，必须严格执行本回归测试方案。

> [!IMPORTANT]
> **红线原则**：
> 1. 不允许删除旧的单元测试或 E2E 测试。
> 2. 新逻辑代码覆盖率必须保持在 100%，不得降级系统整体测试覆盖率。

---

## 一、自动化测试回归指令

在合并 PR 前，必须在本地终端顺次运行以下指令。任何一个命令运行报错，必须立即停止合并。

### 1. Windows 环境回归指令

```powershell
# 1. 语法与代码格式静态检查
pnpm.cmd lint

# 2. 生成 Prisma 客户端代码以同步最新 schema
pnpm.cmd --filter api prisma generate

# 3. 完整构建测试（确保 TS 编译及 Next.js 构建全部通过）
pnpm.cmd build

# 4. 运行后端单元测试
pnpm.cmd --filter api test

# 5. 运行后端端到端测试 (E2E)
pnpm.cmd --filter api test:e2e
```

### 2. Linux / macOS 环境回归指令

```bash
# 1. 语法与代码格式静态检查
pnpm lint

# 2. 生成 Prisma 客户端
pnpm --filter api prisma generate

# 3. 完整构建测试
pnpm build

# 4. 运行后端单元测试
pnpm --filter api test

# 5. 运行后端端到端测试 (E2E)
pnpm --filter api test:e2e
```

---

## 二、需要重点关注的测试用例

请确保以下测试套件处于通过状态，并仔细审查其中的断言：

### 1. 单元测试 (Unit Tests)
* **`apps/api/src/modules/tools/tools.service.spec.ts`**
  * `updateAdminTool` 相关的测试分支：编辑已发布工具自动打标；编辑非已发布工具不影响 `reviewRequired`；在编辑时正确插入 `edit_tool_published` 审计日志。
  * `markReviewed` 相关的测试分支：权限拒绝报错、状态冲突报错、成功清除标记以及在成功时插入 `review_tool_edit` 审计日志。
* **`apps/api/src/modules/tools/tools-publish-qc.service.spec.ts`**
  * 验证当工具处于 `published` 状态时，`status.not_draft` 只读检查可以通过，不产生 QC 阻塞。

### 2. 端到端测试 (E2E Tests)
* **`apps/api/test/catalog.e2e-spec.ts`**
  * `/admin/tools/:id/mark-reviewed (POST)` 权限拦截与用例覆盖。
  * 针对 `editor` 用户的 403 权限隔离用例。
  * 针对 `admin`/`super_admin` 用户的 200 成功用例及数据持久性断言。

---

## 三、手动黑盒与灰盒回归步骤

### 1. 手动数据库 (DB) 状态验证
通过数据库管理工具或 Prisma Studio，执行以下 SQL 检查数据的一致性：
1. 检查新插入/导入的存量工具，确保 `reviewRequired` 默认为 `false`，另外两个字段为 `NULL`：
   ```sql
   SELECT "id", "status", "reviewRequired", "lastEditedAfterPublishAt", "lastReviewedAt" 
   FROM "Tool" 
   WHERE "status" = 'published' LIMIT 5;
   ```
2. 编辑该工具的任意字段（例如，把 `tagline` 从 `A` 改为 `B`）后，再次查询：
   * 确认 `reviewRequired` 变为 `true` (或数据库中存储的 `t`/`1`)。
   * 确认 `lastEditedAfterPublishAt` 存储了当前准确的时间戳。
3. 执行 mark-reviewed 后，再次查询：
   * 确认 `reviewRequired` 恢复为 `false` (或数据库中存储的 `f`/`0`)。
   * 确认 `lastReviewedAt` 存储了复核时间戳，且 `lastEditedAfterPublishAt` **仍然保留**当时的编辑时间，用于追溯。

### 2. 权限隔离验证
1. 使用后台创建好的 `editor` 测试账户登录管理后台。
2. 尝试使用浏览器 DevTools 或 Postman，绕过前端页面，直接对某个已发布工具发起 `POST /api/admin/tools/<id>/mark-reviewed` 请求。
3. 确认响应为 `403 Forbidden`。
4. 使用 `admin` 或 `super_admin` 账户登录，重复此操作，确认能正常通过。

### 3. Typesense 搜索同步状态回归
1. 在运行后台服务的同时，在终端监听 Typesense 实例。
2. 修改某个已发布工具并保存，确认前台搜索页面立即可检索到修改后的文字（说明 Typesense 同步 upsert 成功，没有因为 review 逻辑而被阻断）。
3. 主动关闭本地 Typesense 容器服务（模拟搜索服务挂掉）。
4. 再次在后台编辑已发布工具，确认后台表单保存提示“保存成功（但搜索引擎同步失败）”，刷新页面发现数据库中该工具的 `reviewRequired` 已被标记为 `true`，证明搜索服务异常不阻塞数据库状态落库。
