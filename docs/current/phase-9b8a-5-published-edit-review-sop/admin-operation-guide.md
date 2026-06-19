# Admin Operation Guide — 已发布工具编辑后待复核操作手册

本手册面向后台管理员（包括 editor、admin、super_admin），说明如何在工具发布后进行编辑、识别待复核状态以及如何执行待复核清理操作。

---

## 一、角色与权限矩阵

在“已发布工具编辑与复核”流程中，系统的角色权限设计如下：

| 角色 | 编辑已发布工具 (PATCH) | 查看待复核黄色警示条 | 执行待复核确认 (mark-reviewed) | 专用发布/下架接口 (publish/unpublish) |
| :--- | :---: | :---: | :---: | :---: |
| **editor** | ✅ 允许 | ✅ 允许 | ❌ 拒绝 (返回 403) | ❌ 拒绝 (返回 403) |
| **admin** | ✅ 允许 | ✅ 允许 | ✅ 允许 | ❌ 拒绝 (返回 403) |
| **super_admin** | ✅ 允许 | ✅ 允许 | ✅ 允许 | ✅ 允许 |

---

## 二、各类角色操作指引

### 1. Editor (编辑人员) 操作指引
* **可以编辑已发布工具**：Editor 可以直接在管理后台修改已发布工具的任何基本信息（例如名称、描述、链接、分类等）。
* **编辑后工具仍保持 `published`**：修改保存（点击“保存并更新”）后，工具在前台仍然处于上线状态，不会被下线或切回草稿。
* **编辑后系统自动标记待复核**：保存更新的同时，系统会自动将该工具标记为 `reviewRequired = true`。
* **不能执行复核操作**：Editor 无法清除这一标记。在前端工具编辑页顶部，Editor 会看到黄色提示条：“⚠️ 该已发布工具有发布后编辑，尚未人工复核。”但在复核面板中，**“确认已复核”按钮会置灰**，并伴有提示：“无权限，请联系主管审核”。
* **锁定提示时的处理**：Editor 看到黄色锁定提示时，应立即通过工作软件通知主管 (Admin / Super Admin) 对所做修改进行人工复核。

### 2. Admin (主管) 操作指引
* **识别待复核工具**：进入 `/admin/tools/:id/edit` 页面后，页面顶部会自动弹出黄色警示块：`⚠️ 该已发布工具有发布后编辑，尚未人工复核。`
* **填写复核备注 (`reviewNotes`)**：Admin 确认 Editor 所做的修改（字段修改）符合质量和合规要求后，应在复核面板的“人工复核备注”文本框中填写原因与结论。
* **点击“确认已复核”**：
  1. 在文本框输入复核意见。
  2. 点击“标记为已复核”按钮。
  3. 在系统弹出的确认框中，点击“确定”。
* **复核成功后的表现**：`reviewRequired` 被清除（更新为 `false`），页面上的黄色警示条和复核面板将消失，`lastReviewedAt` 自动更新。
* **什么时候不能点击复核**：
  * 如果工具不处于 `published` 状态（例如是 `draft` 或 `archived`），复核面板将不渲染。若强行通过 API 请求该接口，将返回 `409 Conflict` 错误。
  * 复核备注输入框不能为空或纯空白字符，否则将返回 `400 Bad Request` 错误。
* **复核备注 (`reviewNotes`) 编写规范**：
  * *推荐格式*：`[复核人] + [确认修改的内容] + [结论]`。
  * *示例*：`复核已通过：确认由 Editor 修改的官网链接及 Description 字段无误，分类归属正确。`
  * *避免敷衍*：禁止填写 `ok`、`111` 等无意义词汇。

### 3. Super Admin (超级管理员) 操作指引
* **全量复核权限**：Super Admin 拥有 Admin 的全部复核权利，操作步骤与 Admin 一致。
* **专职发布与下架**：只有 Super Admin 能执行 `publish` 与 `unpublish` 动作。

> [!WARNING]
> ### 核心认知澄清
> * **`mark-reviewed` 不是发布命令**：
>   * `mark-reviewed` 并**不会重新发布**工具，它仅仅表示“对已发布工具在其上线期间所做出的内容修改，进行了主管确认”。
>   * 如果工具是 `draft` 状态，应使用专用的 `POST /api/admin/tools/:id/publish` 进行发布，不要也无法使用 `mark-reviewed`。
> * **`mark-reviewed` 不是下线命令**：
>   * `mark-reviewed` **不会下线**工具。如果需要下线违规工具，必须通过下架面板或调用 `POST /api/admin/tools/:id/unpublish` API。
>   * 不要试图通过不复核来“软下线”工具。只要工具处于 `published` 状态，无论其 `reviewRequired` 为 `true` 还是 `false`，它在前台都会公开可见，Typesense 索引也仍然存在。

---

## 三、发布、编辑、复核、下架的生命周期流转图

```mermaid
stateDiagram-v2
    [*] --> Draft: 录入新工具 (status=draft)
    
    state Draft {
        [*] --> EditDraft: 日常编辑 (reviewRequired=false)
    }
    
    Draft --> Published: Super Admin 执行发布 (status=published)\n(reviewRequired=false, lastReviewedAt=publishedAt)
    
    state Published {
        [*] --> Online: 在线展示
        Online --> PendingReview: Editor/Admin 编辑修改内容 (PATCH)\n(reviewRequired=true, lastEditedAfterPublishAt=now())
        PendingReview --> Online: Admin/Super Admin 执行复核 (mark-reviewed)\n(reviewRequired=false, lastReviewedAt=now())
    }
    
    Published --> Archived: Super Admin 执行下架 (unpublish)\n(status=archived, reviewRequired=false, publishedAt=null)
    
    state Archived {
        [*] --> Offline: 前台 404 & 搜索移除
    }
```
