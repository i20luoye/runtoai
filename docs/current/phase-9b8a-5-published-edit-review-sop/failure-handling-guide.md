# Failure Handling Guide — 故障处理手册

本指南主要面向运维人员和后端开发人员，提供了在“已发布工具编辑与待复核功能”上线后，若遇到运行异常、API 报错或前端渲染异常时的排查指南和解决方案。

---

## 1. 现象一：前端黄色待复核警示条未出现

当已发布的工具被修改后，编辑页顶部应当显示黄色警示信息，若没有显示，请顺次按以下步骤排查：

1. **检查 Tool 状态是否仍为 `published`**
   * 说明：待复核黄色提示仅对在线上公开可见（即 `status = 'published'`) 且内容被编辑过的工具显示。如果工具已经被下线（变为 `archived` 或 `draft` 状态），该黄色横幅不会渲染。
2. **检查数据库中 `reviewRequired` 标志位**
   * 在数据库中查询该工具的值：
     ```sql
     SELECT "status", "reviewRequired" FROM "Tool" WHERE "id" = '<tool-id>';
     ```
   * 如果 `reviewRequired` 字段的值在数据库中是 `false` (或 `0`)，说明当时 PATCH 操作没有成功触发自动打标机制。请参见“现象二”进行排查。
3. **检查 API 返回的 DTO 响应**
   * 打开浏览器的开发者工具 (F12) 切换到 Network 选项卡，查看拉取工具详情的接口请求（例如 `GET /api/admin/tools/<id>`）。
   * 检查 JSON 响应体中是否包含 `reviewRequired` 字段。
   * 若响应中没有该字段，请检查 `apps/api/src/modules/tools/dto/tool-response.dto.ts` 中的 `ToolDetailDto` 与 `ToolListItemDto`，确认字段已用 `@ApiProperty()` 正确修饰。
   * 检查 `apps/api/src/modules/tools/mappers/tool.mapper.ts`，确保 `toToolDetail` 映射方法中没有遗漏对 `reviewRequired` 的字段映射。
4. **前端缓存或页面未刷新**
   * 确认前端页面是否执行了重载。在执行修改或复核动作后，前端应当触发 `router.refresh()`。尝试手动按 `Ctrl + F5` 强制刷新浏览器缓存。

---

## 2. 现象二：编辑已发布工具后，数据库中 `reviewRequired` 没有置为 `true`

如果修改了已发布的工具，但数据库字段值没有变成 `true`，请按以下步骤排查：

1. **核实所修改的字段是否发生了真实内容变化**
   * 说明：如果 PATCH 请求提交的内容与数据库中原有的数据完全一致，Prisma 不会触发实际的 update 事务，因此打标更新逻辑不会执行。请确保确实修改了某个文本或属性值。
2. **核实 Tool 在编辑前的状态是否为 `published`**
   * 说明：如果在 PATCH 编辑之前，该工具就已经处于 `draft` 状态，系统判定其处于草稿阶段，日常修改是不需要打标复核的。只有处于 `published` 状态的工具日常编辑才会被标记待复核。
3. **排查 `updateAdminTool` 方法中的变更检测代码**
   * 检查 `apps/api/src/modules/tools/tools.service.ts` 中的更新事务代码：
     ```typescript
     // 确保在 PATCH 阶段，如果 status === ToolStatus.published，
     // 传入 prisma.tool.update 的数据包含：
     // reviewRequired: true, lastEditedAfterPublishAt: new Date()
     ```
4. **核对 AdminLog 中是否存在 `edit_tool_published` 记录**
   * 执行查询：
     ```sql
     SELECT * FROM "AdminLog" WHERE "action" = 'edit_tool_published' AND "metadata"->>'toolId' = '<tool-id>';
     ```
   * 如果该日志不存在，证明更新逻辑在事务阶段抛出了其他未捕获的错误而整体回滚。请查看 NestJS API 容器日志以定位报错栈。

---

## 3. 现象三：调用复核接口 `POST /api/admin/tools/:id/mark-reviewed` 报错

当接口调用返回非 200 响应时，请对应不同的 HTTP 状态码进行处置：

### 1. 返回 `403 Forbidden`
* **原因**：当前发起请求的 Token 对应的用户角色权限不足。
* **排查**：
  * 查看接口控制器 `admin-tools.controller.ts` 上绑定的 `@Roles(...)` 守卫。
  * 确认发起请求的用户角色是否为 `editor`。根据安全矩阵，`editor` 角色只允许编辑，无权进行复核操作。
  * 确保使用角色为 `admin` 或 `super_admin` 的账户 Token 重新发起请求。

### 2. 返回 `400 Bad Request`
* **原因**：请求参数格式错误或缺失。
* **排查**：
  * 确认 Payload 是否包含 `confirm: true`（必须显式设为 `true` 表示二次确认）。
  * 确认是否传入了非空的 `reviewNotes`。
  * 系统校验器（ValidationPipe）限制了 `reviewNotes` 不能为空字符串，如果传入了空格或缺少该字段，接口会返回 400 校验错误。

### 3. 返回 `409 Conflict`
* **原因**：目标工具的当前生命周期状态不满足复核要求。
* **排查**：
  * 确认该工具当前在数据库中的 `status` 是否为 `published`。
  * 复核操作只对处于线上公开状态的工具（`published`）生效。如果对 `draft` 或 `archived` 的工具调用，一律会被拦截并抛出 409。

---

## 4. 现象四：复核或编辑时提示“搜索引擎同步失败”

当编辑或复核操作完成并落库后，如果接口响应的 JSON 体包含 `"searchSyncStatus": "failed"` 及 `"searchSyncError": "..."`，请按照以下规范处置：

1. **无需恐慌，数据库状态已安全保存**
   * 说明：系统在设计上将“数据库状态修改”与“搜索引擎同步（Typesense）”进行了安全解耦。搜索引擎同步是在数据库事务提交之后、在事务外部以 strict 模式同步调用执行的。
   * **搜索同步失败并不会导致数据库状态发生回滚**。此时 `reviewRequired` 状态在 DB 中仍然以 DB 为准。
2. **排查 Typesense 容器/服务状态**
   * 确认 Typesense 搜索服务是否在线，网络是否通畅。
   * 查看 Typesense 错误日志，确认是否发生了连接超时 (`ECONNREFUSED`)、证书过期或 Schema 校验不匹配等问题。
3. **手动执行搜索重索引**
   * 确认 Typesense 服务恢复后，可以通过运行系统的定时同步脚本或使用管理员账号在后台对该工具执行一次微小保存（如在描述后加一个空格保存），以触发增量 upsert 同步。
