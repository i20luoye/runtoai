# Smoke Test Checklist — 上线后业务流转冒烟测试清单

在生产发布成功后，运维与测试人员必须按照以下 checklist 顺序进行业务功能走查，以验证系统的核心功能正常。

---

## 维度一：系统健康与基本通路

- [ ] **检查 API 健康探测端点**
  - 用浏览器或 curl 访问 `GET https://<prod-api-domain>/api/health`，检查响应是否为 `"status": "ok"`。
- [ ] **检查依赖服务心跳**
  - 访问 `GET https://<prod-api-domain>/api/health/db`、`/redis`、`/typesense`，确认数据库、缓存与搜索的内网连接全部通畅。
- [ ] **检查前台主页可访问性**
  - 访问前台主页 `https://runtoai.cn`，确保页面能成功进行静态和服务端渲染加载，无 500 报错。

---

## 维度二：后台管理与管理员功能流转

- [ ] **管理员身份登录**
  - 尝试使用超级管理员账号登录后台 `/admin/login`，输入账号密码，确认能成功换取 JWT 令牌并跳转至管理面板。
- [ ] **创建工具草稿**
  - 进入后台工具录入页，新建一个名称为 `SmokeTest Tool` 的工具，分类和标签选择完毕，点击保存。
  - 验证数据库中生成了 `status = 'draft'`、`reviewRequired = false` 的 Tool 记录。
- [ ] **运行发布 QC 检查**
  - 对刚创建的草稿运行只读 QC 检查，确认 QC 校验报告无 blocker，能正常显示通过项和警告项。
- [ ] **超级管理员人工发布**
  - 在发布面板输入审核意见并确认发布。
  - 验证页面刷新后工具状态变为 `published`，显示了发布时间戳。
  - 检查前台列表及搜索，确认能搜索到该工具（搜索引擎同步成功）。
  - 确认数据库中该工具 `publishedAt` 不为空，且 `reviewRequired` 保持为 `false`。
- [ ] **日常内容编辑打标测试**
  - 以 Editor 或 Admin 身份进入 `SmokeTest Tool` 的编辑页，修改 tagline 并点击更新保存。
  - **关键指标校验**：
    * 页面顶部是否出现了黄色警示条：`⚠️ 该已发布工具有发布后编辑，尚未人工复核。`
    * 验证数据库中该工具的 `reviewRequired` 字段已被自动打标为 `true`。
    * 验证前台页面与搜索中修改后的新 tagline 已即时生效（证明编辑未受阻碍，Typesense 同步正常）。
- [ ] **主管手动复核重置测试**
  - 以 Editor 身份登录，确认顶部面板的“确认已复核”按钮呈置灰禁用状态。
  - 换用 Admin 身份登录，填写复核备注后点击“标记为已复核”并二次确认。
  - 验证页面刷新后黄色警示条消失，数据库中该工具的 `reviewRequired` 恢复为 `false`，且 `lastReviewedAt` 得到更新。
- [ ] **超级管理员人工下架测试**
  - 以 Super Admin 角色，在下架面板输入“冒烟下架测试”并确认下架。
  - 验证页面刷新后状态变更为 `archived`。
  - **关键指标校验**：
    * 访问该工具的前台详情页，确认响应为 404（前台不可见）。
    * 在前台搜索框中搜索该工具，确认 Typesense 中已被彻底移除。
    * 确认数据库中该工具 `publishedAt = null`，且 `reviewRequired = false`（下架工具不应待复核）。

---

## 维度三：可观测性与审计日志

- [ ] **审计日志核验 (AdminLog)**
  - 使用数据库管理工具，查询最近生成的 `AdminLog` 表数据。
  - 确认在上述一系列冒烟测试后，日志表中按顺序记录了以下 action，且 metadata 中的信息完整：
    * `publish_tool`
    * `edit_tool_published`
    * `review_tool_edit`
    * `unpublish_tool`
