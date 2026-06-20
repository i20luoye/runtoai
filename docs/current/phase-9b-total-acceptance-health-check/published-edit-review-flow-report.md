# Published Edit Review Flow Report — 已发布工具编辑与复核验收报告

本报告审计了已发布在线工具在编辑后触发的自动“待复核”标记逻辑，以及主管手动执行复核清除标记的闭环流程。

---

## 一、已发布工具编辑自动打标 (Published Edit Auto-Marking)

### 1. 业务流程与打标表现
* **编辑权限放开**：`editor`、`admin`、`super_admin` 均可通过后台表单对已发布工具 (`status = 'published'`) 进行内容修补。
* **打标触发条件**：
  * 当编辑提交（`PATCH`）的内容导致实体字段发生真实改变，且工具在编辑前处于 `published` 状态时，系统在事务内自动将 `reviewRequired` 设为 `true`，并将 `lastEditedAfterPublishAt` 设为当前服务器时间。
  * 对非已发布工具（如 `draft`, `archived`）的内容修改，**绝对不会**误触发该打标逻辑。
* **审计日志**：自动打标的同时，系统会在同个 Prisma 事务中写入一条 action 为 `edit_tool_published` 的 `AdminLog`。

---

## 二、DTO 响应与前端警示组件 (DTO & Frontend UI)

### 1. DTO 响应字段验证
* 后端已完成对 `ToolListItemDto` 和 `ToolDetailDto` 的属性补齐。
* 当调用工具详情或列表 API 时，JSON 响应体能正确返回：
  * `reviewRequired` (boolean)
  * `lastEditedAfterPublishAt` (ISO Date 字符串或 null)
  * `lastReviewedAt` (ISO Date 字符串或 null)

### 2. 前端警示面板 (ManualReviewPanel)
* 当工具处于已发布且待复核（`reviewRequired === true`）时，前端页面顶部会出现高亮黄色警示横幅。
* **角色控制交互**：
  * **Editor 账号**：黄色横幅及面板可见，但“标记为已复核”按钮呈禁用置灰状态，并在下方渲染“无权限，请联系主管审核”的警示文案，成功封堵了 editor 自审自保的漏洞。
  * **Admin / Super Admin 账号**：复核备注输入框可用，允许输入并执行提交动作。

---

## 三、手动确认复核 (Mark Reviewed Flow)

### 1. API 接口校验与表现
* **接口路径**：`POST /api/admin/tools/:id/mark-reviewed`
* **权限守卫**：仅 `@Roles('admin', 'super_admin')` 允许访问，`editor` 访问直接返回 403。
* **入参校验**：Payload 中的 `confirm` 必须为 `true`，且 `reviewNotes` 必须为非空字符，否则拦截并返回 400。
* **源状态校验**：只能对 `status = 'published'` 的工具进行复核，对 `draft`/`archived` 工具调用返回 409。

### 2. 数据库落库状态
* **状态清除**：在事务中将 `reviewRequired` 重置为 `false`。
* **时间戳更新**：`lastReviewedAt` 被更新为当前复核时间，`lastEditedAfterPublishAt` **仍然保留**当时的编辑时间，以便进行前后台历史追溯。
* **审计日志**：在同个事务中写入 action 为 `review_tool_edit` 的 `AdminLog`，metadata 中记录了备注、复核人及重置标记的动作。

---

## 四、发现的问题与建议

* **历史阻断点回顾**：此前曾发现后端 API 的 DTO 漏掉了 3 个新增的复核相关字段，导致前端组件获取到的属性为空而无法渲染警示条。此问题已在 Phase 9B8A 中得到完美修复。
* **结论**：复核逻辑符合最小打标要求，在保障修改灵活性的前提下，提供了充分的线上质量防范手段。
