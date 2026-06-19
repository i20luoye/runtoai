# Publish & Unpublish Flow Report — 发布与下架生命周期闭环验收报告

本报告审计了 RunToAI 核心手动发布 (`POST /api/admin/tools/:id/publish`) 与手动下架 (`POST /api/admin/tools/:id/unpublish`) 两大关键生命周期接口的规则设计与落库表现。

---

## 一、发布流转 (Publish Flow) 审计

### 1. 拦截与规则过滤表现
* **角色拦截**：仅限 `super_admin` 角色发起发布。当 `editor` 或 `admin` 发起请求时，系统正确返回 403。
* **源状态限制**：发布接口仅支持将状态为 `draft` 的工具发布上线。对已发布（`published`）或已下架（`archived`）的工具调用该接口将抛出 `409 Conflict` 错误。
* **二次确认**：请求体中必须包含 `confirm: true`，否则被判定为非法请求。
* **QC 门禁机制**：
  * 若工具中存在发布 QC **blocker**（如缺少必需的基本信息），系统强制拦截，禁止发布。
  * 若仅存在 **warning**，则允许发布，但请求中必须填写 `reviewNotes` 说明人工审查结论。
* **绕过防御**：普通 `PATCH /api/admin/tools/:id` 接口已完全封堵了将任何工具状态修改为 `published` 的通路，修改状态只能通过专用发布 API 进行。

### 2. 数据库状态落地情况
* **Tool.status**：由 `draft` 变更为 `published`。
* **Tool.publishedAt**：被自动设为当前服务器系统时间，不可由请求参数伪造。
* **Tool.reviewRequired**：默认初始化为 `false`。
* **Tool.lastReviewedAt**：自动对齐发布时间，标志着初始发布时处于已审核状态。
* **AdminLog 记录**：写入一条 `publish_tool` 审计日志，metadata 详细记录了原状态、新状态、警告数、阻塞数、审核说明以及 Typesense 同步状态。

---

## 二、下架流转 (Unpublish Flow) 审计

### 1. 拦截与规则过滤表现
* **角色拦截**：仅限 `super_admin` 角色发起下架，其余角色一律返回 403。
* **源状态限制**：下架接口仅支持将状态为 `published` 的工具下架。对非已发布（如 `draft`, `archived`）的工具调用，直接抛出 `409 Conflict`。
* **二次确认与备注**：请求中必须包含 `confirm: true` 且提供非空的 `reviewNotes`（说明下架理由），若为空，接口返回 400 校验错误。
* **绕过防御**：普通 `PATCH` 接口禁止将 `published` 工具修改为 `archived`、`draft`、`rejected` 或 `pending_review` 等任何状态。下架必须通过专用下架接口进行。

### 2. 数据库状态落地情况
* **Tool.status**：由 `published` 变更为 `archived`。
* **Tool.publishedAt**：被重置为 `null`，确保工具退出前台可见队列。
* **Tool.reviewRequired**：自动重置为 `false`，下架工具不需要内容复核。
* **AdminLog 记录**：写入一条 `unpublish_tool` 审计日志，metadata 记录了下架前的发布时间、下架时间、下架备注及同步状态。

---

## 三、发现的问题与建议

* **问题**：无（No issues found）。发布与下架链路逻辑清晰，事务回滚与拦截策略运行稳定。
* **建议**：在此机制下，虽然已经杜绝了普通 PATCH 直接发布的漏洞，但在后续运营中需注意引导管理员使用后台界面的专用下架面板进行安全操作。
