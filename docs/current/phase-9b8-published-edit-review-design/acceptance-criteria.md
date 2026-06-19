# 未来实现阶段验收标准

本篇为未来落地实现已发布工具编辑后的 QC 与再审核功能，制定了详尽的验收标准（Acceptance Criteria）与测试回归保障方案。

---

## 一、核心验收标准 (Acceptance Criteria)

### 1. PATCH 接口校验限制
* **AC-1.1**：通过 `PATCH /api/admin/tools/:id` 编辑 `published` 状态的工具时，请求体若包含任何非 `published` 的 `status`，接口必须抛出 400 (Bad Request) 异常。
* **AC-1.2**：编辑已发布工具的内容时，若没有传递 `status`，工具的状态必须自动保持为 `published`，不允许被静默更改。
* **AC-1.3**：如果编辑提交的数据包含 QC **blockers**，接口必须返回 400 且不允许数据保存入库。

### 2. 状态标记与时间审计
* **AC-2.1**：保存已发布工具的修改后，该工具的 `reviewRequired` 字段必须被自动置为 `true`。
* **AC-2.2**：保存成功时，`lastEditedAfterPublishAt` 字段必须更新为当前服务器时间。
* **AC-2.3**：若编辑后未通过复核，管理员在后台工具看板中必须能看到并筛选出所有带有 `reviewRequired=true` 的工具列表。

### 3. 审计日志 (AdminLog) 的生成
* **AC-3.1**：每次保存已发布工具的编辑时，必须向 `AdminLog` 表写入一条 action 为 `edit_tool_published` 的日志。
* **AC-3.2**：该日志的 `metadata` 必须详细记录操作人 IP、UA 以及编辑前后的关键数据快照。
* **AC-3.3**：当管理员执行“标记已复核”操作时，必须生成一条 action 为 `review_tool_edit` 的日志，且 `metadata.reviewNotes` 必须记录其填写的复核备注。

### 4. 搜索同步与可观测性
* **AC-4.1**：编辑已发布工具后，必须触发 Typesense 同步更新。
* **AC-4.2**：如果 Typesense 同步成功，后台 PATCH 响应及 `AdminLog` 中的 `searchSyncStatus` 必须展示为 `synced`。
* **AC-4.3**：如果 Typesense 掉线或同步失败，接口响应及 `AdminLog` 中的 `searchSyncStatus` 必须展示为 `failed`，并携带具体 Error Message。
* **AC-4.4**：**搜索同步失败时，数据库中的内容修改绝不回滚**，以保障前台展示的最新可用性。

### 5. 标记已复核功能 (Mark Reviewed)
* **AC-5.1**：调用 `POST /api/admin/tools/:id/mark-reviewed` 接口时，必须进行权限守卫检查，仅允许具有 `admin` 或 `super_admin` 角色的管理员执行，`editor` 角色调用必须返回 403 (Forbidden)。
* **AC-5.2**：请求体中的 `confirm: true` 与非空 `reviewNotes` 为必填项，校验失败必须阻断操作。
* **AC-5.3**：执行成功后，工具的 `reviewRequired` 必须置为 `false`，且 `lastReviewedAt` 必须更新为当前服务器时间。

### 6. 前台展示与 SEO 保护
* **AC-6.1**：在工具被标记为 `reviewRequired: true` 后，前台详情页、分类页和搜索列表必须**继续显示该工具及其最新保存的内容**，不可出现下架或 404 断流。

---

## 二、测试回归保障

为了在后续开发阶段不破坏已有的系统稳定性，在真正实现此机制时必须满足以下自动化测试回归指标：

1. **现有测试不降级**：
   * 现有 **84 项单元测试（Unit Tests）** 必须 100% 运行通过。
   * 现有 **90 项端到端测试（E2E Tests）** 必须 100% 运行通过。
2. **新增测试覆盖要求**：
   * 必须新增覆盖 `PATCH /api/admin/tools/:id` 编辑已发布工具时触发 `reviewRequired` 和只读 QC 的单元测试。
   * 必须新增 E2E 测试，覆盖普通 `editor` 角色调用 `/mark-reviewed` 被拒，以及 `admin` 角色成功复核并记录 `AdminLog` 的完整状态流转路径。
