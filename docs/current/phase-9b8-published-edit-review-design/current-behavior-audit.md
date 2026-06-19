# 当前已发布工具编辑行为审计

本篇对 RunToAI 现有已发布（`published`）工具的编辑路径、数据流、状态校验、同步机制及日志记录进行了系统性审计，以阐明当前存在的安全与内容治理漏洞。

## 一、编辑入口与路由

在后台管理界面中，对于状态为 `published` 的工具，管理员可通过以下页面进行编辑：
* **前端路由**：`/admin/tools/[id]/edit`（由 [edit/page.tsx](file:///f:/codex/AI导航平台/runtoai/apps/web/app/admin/%28protected%29/tools/%5Bid%5D/edit/page.tsx) 承接）。
* **编辑组件**：[ToolForm](file:///f:/codex/AI导航平台/runtoai/apps/web/components/catalog/tool-form.tsx)。该组件检测到当前工具状态为 `published` 时，会在状态下拉框中展示 `published` 只读选项，防止管理员在表单内直接将状态变更为 `draft` / `pending_review` / `rejected` / `archived`。
* **提交路径**：表单通过客户端 `updateTool` 函数，调用后端的 `PATCH /api/admin/tools/:id` 接口。

---

## 二、后端 PATCH 行为与限制

后端接口由 [AdminToolsController.updateAdminTool](file:///f:/codex/AI导航平台/runtoai/apps/api/src/modules/tools/admin-tools.controller.ts) 暴露，并交由 [ToolsService.updateAdminTool](file:///f:/codex/AI导航平台/runtoai/apps/api/src/modules/tools/tools.service.ts#L160-L235) 处理：

### 1. 状态变更限制（封堵）
若请求体中携带了 `status` 字段，后端会执行严格校验：
* **禁止从未发布状态通过普通 PATCH 改为 `published`**：
  ```typescript
  if (dto.status === ToolStatus.published && existing.status !== ToolStatus.published) {
    throw new BadRequestException('Tools cannot be published through the update API. Use POST /api/admin/tools/:id/publish instead.');
  }
  ```
* **禁止已发布工具通过普通 PATCH 改变状态（如改为 `archived` 或 `draft`）**：
  ```typescript
  if (existing.status === ToolStatus.published && dto.status !== ToolStatus.published) {
    throw new BadRequestException('Published tools cannot change status through the update API. Use POST /api/admin/tools/:id/unpublish instead.');
  }
  ```
* **绕过条件**：如果 `dto.status === undefined`（即 PATCH 请求中省略了 `status`）或 `dto.status === 'published'`，则校验完美通过。

### 2. 数据库更新范围
在校验通过后，Prisma 会更新 `Tool` 表及其级联的 `ToolContent`、`ToolFaq`、`SeoMeta` 以及关联的 `Category` 和 `Tag` 关系。所有修改将直接覆盖数据库中的当前记录，不保留历史版本快照。

---

## 三、搜索索引同步（searchSyncStatus）行为

当数据库更新成功后，系统会立即触发搜索引擎同步：
* **执行逻辑**：调用 `await this.syncSearchIndex(tool)`（使用 strict 路径）。
* **同步机制**：若工具的 status 仍为 `published`，Typesense 客户端会执行 `upsertTool`，将最新的工具信息更新至 Typesense 的搜素索引中。
* **错误处理**：同步失败时抛出错误，但**不会回滚数据库中的已修改内容**。后台响应将包含 search 失败的信息，但前台数据库中数据已变。

---

## 四、审计日志（AdminLog）行为

* ** publish_tool / unpublish_tool 接口**：会写入详细的 `AdminLog` 记录，包含发布时间、审核人、警告数、审核备注，并支持异步更新 `searchSyncStatus`。
* **普通 PATCH 编辑接口**：[ToolsService.updateAdminTool](file:///f:/codex/AI导航平台/runtoai/apps/api/src/modules/tools/tools.service.ts#L160-L235) **没有任何 `AdminLog` 的写操作**。这导致了严重的审计缺失：无法追溯已发布工具是被哪个管理员账号在什么时间进行了什么样的内容编辑。

---

## 五、发布/下架与普通编辑的区别

下表汇总了各接口在安全防护和审计方面的差异：

| 维度 | `POST /publish` (发布) | `POST /unpublish` (下架) | `PATCH /:id` (普通编辑已发布工具) |
| :--- | :--- | :--- | :--- |
| **执行角色** | `super_admin` only | `super_admin` only | `editor` / `admin` / `super_admin` |
| **二次确认** | 需要（弹窗 & DTO 校验） | 需要（弹窗 & DTO 校验） | 无强制（前端仅普通 Form 提交） |
| **QC 质量门槛** | 强制通过（blockers 拦截） | 无需 | **无任何 QC 校验** |
| **审核备注** | 存在 warnings 时强制必填 | 强制必填 | 无 |
| **数据覆盖** | 仅更改状态/发布时间 | 仅更改状态/清空发布时间 | **全量覆盖内容、FAQ、SEO、分类标签** |
| **日志记录** | 写入 `AdminLog` | 写入 `AdminLog` | **不写入 AdminLog** |
| **搜索同步** | 添加/更新索引 | 移除索引 | 更新索引 |
| **搜索同步失败** | Tool 状态不回滚 | Tool 状态不回滚 | 内容已保存，搜索未同步（不可靠） |

---

## 六、当前安全与质量缺口（Gaps）

1. **零审计记录**：修改已发布工具的行为处于日志真空期，发生内容事故无法追溯责任人。
2. **QC 校验真空**：管理员如果误操作删除了核心描述、删空了 SEO Title 或填入了不合规 URL，系统无法拦截（首次发布的严格 QC 机制被完全绕过）。
3. **内容发布前不断流/无草稿隔离**：管理员一键“保存”，修改就会在前台和搜索索引中瞬间生效。如果保存了错误内容，没有版本回退（Rollback）或历史快照机制。
4. **低权限账号随意修改**：由于 `PATCH /api/admin/tools/:id` 允许 `editor` 角色访问，这使得低权限的录入人员不需要经过任何 `admin` 或 `super_admin` 的审核，便可以直接修改线上正在运行的 AI 工具，极具风险。
