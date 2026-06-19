# 后端 API 规范与权限设计草案

本篇编写了未来落地的已发布工具编辑与再审核 API 设计草案，明确了状态校验、接口规范、角色权限划分与审计日志要求。

---

## 一、当前 PATCH 接口规范限制

* **路由**：`PATCH /api/admin/tools/:id`
* **限制**：如果工具状态已经是 `published`：
  * 请求体中**不允许**把 `status` 改为 `draft` / `pending_review` / `rejected` / `archived`（若有改动需求，必须通过 `/unpublish` 接口进行）。
  * 状态依然保持 `published`，但返回体中将携带 `reviewRequired: true`（表示需要人工再复核）。

---

## 二、未来新增/修改的 API 路由设计

### 1. 编辑已发布工具（修改现有 PATCH）
* **接口**：`PATCH /api/admin/tools/:id`
* **权限守卫**：`@Roles('editor', 'admin', 'super_admin')`
* **业务行为**：
  * 更新 `Tool` 及级联表（内容、FAQ、SEO、分类标签）。
  * 若更新的工具 status 是 `published`：
    * 自动更新字段：`reviewRequired = true` 且 `lastEditedAfterPublishAt = new Date()`。
    * 后端调用 `ToolsPublishQcService.getPublishQcReport(id)` 跑一遍只读 QC：
      * 若存在 **blockers**，**直接报错 400 阻断本次保存**，不允许已发布工具落入不合规状态。
      * 若存在 **warnings**，保存成功，但在 AdminLog 的 metadata 中记录警告列表。
    * 启动 Typesense 搜索同步。
    * **原子事务中**写入 `AdminLog`：
      * `action`: `edit_tool_published`
      * `metadata`: 记录编辑前的快照（方便回滚）、编辑后的变化、只读 QC 的 warnings 统计及 `searchSyncStatus`。
* **成功响应 (200)**：
  ```json
  {
    "id": "tool-uuid",
    "name": "Updated Name",
    "status": "published",
    "reviewRequired": true,
    "searchSyncStatus": "synced"
  }
  ```

### 2. 获取编辑后的 QC 报告（修改/复用现有 QC）
* **接口**：`GET /api/admin/tools/:id/publish-qc` 或 `GET /api/admin/tools/:id/edit-qc`
* **权限守卫**：`@Roles('editor', 'admin', 'super_admin')`
* **业务行为**：
  * 对于已发布工具，放开 `status.not_draft` 的 blocker 拦截逻辑（因为已是 published 状态），重新运算字段完整性校验，返回最新的 blockers 与 warnings 列表。

### 3. 标记已编辑工具为已复核（新增）
* **接口**：`POST /api/admin/tools/:id/mark-reviewed`
* **权限守卫**：`@Roles('admin', 'super_admin')`（录入人员 editor 无此权限，必须交叉复核）
* **请求体**：
  ```json
  {
    "confirm": true,
    "reviewNotes": "已确认价格与官网链接修改正确无误。"
  }
  ```
* **业务行为**：
  * 校验工具当前 status 必须为 `published`，且 `reviewRequired` 必须为 `true`。
  * `reviewNotes` 为必填项，记录审核依据。
  * 在数据库事务内：
    * 更新字段：`reviewRequired = false`，`lastReviewedAt = new Date()`。
    * 写入 `AdminLog`：
      * `adminId`: 当前操作的管理员 ID
      * `action`: `review_tool_edit`
      * `entityType`: `tool`
      * `entityId`: 工具 ID
      * `metadata`: `{ reviewNotes: "...", lastEditedAfterPublishAt: "..." }`
* **成功响应 (200)**：
  ```json
  {
    "toolId": "tool-uuid",
    "status": "published",
    "reviewRequired": false,
    "lastReviewedAt": "2026-06-19T23:59:00Z"
  }
  ```

---

## 三、角色权限矩阵

为了确保数据安全性，对编辑、审核与下架权限进行了细粒度划分：

| 角色 (Role) | 编辑已发布工具 (`PATCH /:id`) | 查看 QC 报告 (`GET /edit-qc`) | 标记已复核 (`POST /mark-reviewed`) | 手动发布 (`POST /publish`) | 手动下架 (`POST /unpublish`) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **editor** (录入/编辑人员) | ✅ 允许 | ✅ 允许 | ❌ 拒绝 | ❌ 拒绝 | ❌ 拒绝 |
| **admin** (内容运营主管) | ✅ 允许 | ✅ 允许 | ✅ 允许 | ❌ 拒绝 | ❌ 拒绝 |
| **super_admin** (超级管理员) | ✅ 允许 | ✅ 允许 | ✅ 允许 | ✅ 允许 | ✅ 允许 |

* **设计考量**：
  * **日常编辑下放**：允许 `editor` 编辑已发布工具，便于日常运营更新错字、追加 FAQ。
  * **审核权限收紧**：标记 `reviewed` 代表线上内容的合规，必须由 `admin` 或 `super_admin` 级别人员交叉审核后确认。
  * **生命周期闭环管控**：草稿的首次 `publish`（上线前 QC 极严格）以及已发布工具的 `unpublish`（下架直接影响面大）依然保持 `super_admin` 独占，确保最高安全门槛。
