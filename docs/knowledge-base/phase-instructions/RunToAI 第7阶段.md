你现在继续开发 RunToAI 项目。当前 main 已完成第 6 阶段并验证通过，现在进入第 7 阶段：用户投稿 v0。

请严格遵守：

* 不要重新讨论技术栈、域名、UI 方向
* 不要大范围重构
* 不要做 AI 自动生成
* 不要做采集系统
* 不要做 Worker / BullMQ
* 不要做支付
* 不要做普通用户登录注册
* 不要做复杂反垃圾系统
* 不要引入 WordPress、OneNav 或现成导航模板
* 保持现有 API 返回结构、Admin 鉴权方式、UI 风格、类型组织方式
* 每一步以 MVP 可用、lint/build/e2e 通过为准

当前已完成阶段：

* Phase 1：项目初始化
* Phase 2：核心业务模型
* Phase 3：后台工具管理 UI 与前台工具展示
* Phase 4：后台登录鉴权、前台筛选与 SEO 基础
* Phase 5：Typesense 搜索、sitemap、robots、首页优化
* Phase 6：GEO 页面 v0、llms.txt、llms-full.txt、sitemap-geo.xml

本阶段目标：完成 Phase 7：用户投稿 v0。

核心目标：

1. 允许游客提交 AI 工具；
2. 投稿进入后台审核列表；
3. 管理员可以查看、编辑状态、备注；
4. 管理员可以将投稿转换为 Tool 草稿；
5. 前台增加投稿入口；
6. 不做普通用户系统；
7. 不做支付；
8. 不做采集；
9. 不做 AI 自动提取。

请先确认当前分支不是 main。如果当前在 main，请先停止并提示我创建新分支。推荐分支名：

code/user-submissions-v0

一、Prisma 数据模型

在 apps/api/prisma/schema.prisma 中新增投稿相关模型和枚举。

新增 enum ToolSubmissionStatus，建议值：

* pending
* reviewing
* approved
* rejected
* converted
* archived

新增 model ToolSubmission，建议字段：

* id
* name
* slug，可选
* websiteUrl
* logoUrl，可选
* tagline，可选
* description，可选，Text
* pricingType，可选，复用现有 PricingType
* categoryId，可选
* tagIds，String[]，默认空数组，如果项目 Prisma/PostgreSQL 当前支持数组；如不适合，可使用 Json
* submitterName，可选
* submitterEmail，可选
* submitterNote，可选，Text
* adminNote，可选，Text
* status: ToolSubmissionStatus，默认 pending
* convertedToolId，可选
* convertedAt，可选
* reviewedAt，可选
* createdAt
* updatedAt

关系：

* category 可选关联 Category
* convertedTool 可选关联 Tool

注意：

* 不要破坏现有 Tool / Category / Tag 模型
* 如需给 Tool 增加反向 relation，保持最小改动
* 不要把投稿直接当作 published Tool
* 转换后的 Tool 必须是 draft

二、Seed

不需要大量新增 seed。

如有必要，可在 seed 中增加 1-2 条 ToolSubmission 测试数据，但必须可重复执行，不要重复插入。

三、packages/types

在 packages/types 中新增投稿相关类型，保持现有组织方式。

至少包括：

* ToolSubmissionStatus
* ToolSubmissionListItem
* ToolSubmissionDetail
* CreateToolSubmissionInput
* UpdateToolSubmissionInput

确保前后端可以复用。

四、公开 API

新增公开接口：

* POST /api/submissions

POST /api/submissions 要求：

* 游客可访问
* 不需要登录
* 基本校验：

  * name 必填
  * websiteUrl 必填且必须是 URL
  * description / tagline / submitterNote 长度限制
  * submitterEmail 如果填写，必须是 email
* 创建状态默认为 pending
* 返回 ApiResponse 风格
* 不返回敏感后台字段
* 不要公开投稿列表
* 不要公开投稿详情

可选但建议：

* 如果 websiteUrl 已存在于 Tool 或 ToolSubmission，可以返回明确错误，避免重复投稿
* 可以预留一个隐藏 honeypot 字段，但不要引入复杂验证码

五、后台 API

新增后台接口：

* GET /api/admin/submissions
* GET /api/admin/submissions/:id
* PATCH /api/admin/submissions/:id
* POST /api/admin/submissions/:id/convert-to-tool
* DELETE /api/admin/submissions/:id

要求：

1. 所有 /api/admin/submissions/* 必须使用现有 Admin JWT / Guard / RolesGuard 体系；
2. 未登录返回 401；
3. GET 列表支持：

   * q
   * status
   * page
   * pageSize
4. GET 详情返回完整投稿信息；
5. PATCH 支持更新：

   * name
   * slug
   * websiteUrl
   * logoUrl
   * tagline
   * description
   * pricingType
   * categoryId
   * tagIds
   * submitterName
   * submitterEmail
   * submitterNote
   * adminNote
   * status
6. DELETE 不硬删，优先改为 archived；
7. convert-to-tool 要求：

   * 根据投稿创建 Tool 草稿
   * Tool status 必须是 draft
   * 映射 name / slug / websiteUrl / logoUrl / tagline / description / pricingType / category / tags
   * 如果 slug 冲突，需要自动追加后缀，或者返回清晰错误；优先自动追加后缀
   * 转换成功后，ToolSubmission status 改为 converted
   * 写入 convertedToolId 和 convertedAt
   * 如果已经 converted，不允许重复转换
   * 如果 websiteUrl 已有 Tool，返回清晰错误
8. 保持 Swagger 正常。

六、前台页面

新增页面：

* /submit

页面名称建议：

* 提交 AI 工具

页面说明建议：

* 如果你发现了好用的 AI 工具，可以提交给 RunToAI。我们会人工审核后收录。

表单字段：

* 工具名称 name，必填
* 官网地址 websiteUrl，必填
* 一句话介绍 tagline，可选
* 工具描述 description，可选
* Logo 地址 logoUrl，可选
* 价格类型 pricingType，可选
* 推荐分类 categoryId，可选，使用现有分类接口
* 推荐标签 tagIds，可选，使用现有标签接口
* 你的名字 submitterName，可选
* 你的邮箱 submitterEmail，可选
* 补充说明 submitterNote，可选

页面要求：

* 使用现有前台 UI 风格
* 表单提交成功后显示成功状态
* 不需要登录
* metadata 完整
* 不要做复杂多步骤
* 不要做文件上传
* 不要做用户中心

导航入口：

* 在合适位置增加“提交工具”入口，例如首页、header 或 footer
* 不要破坏现有导航结构

七、后台页面

新增后台页面：

* /admin/submissions
* /admin/submissions/[id]

/admin/submissions 要求：

* 使用现有后台布局
* Sidebar 增加“工具投稿”入口
* 表格字段：

  * name
  * websiteUrl
  * status
  * category
  * submitterEmail
  * createdAt
  * 操作按钮
* 支持 q / status 筛选
* 支持分页
* 点击进入详情页

/admin/submissions/[id] 要求：

* 展示投稿完整信息
* 支持编辑投稿基础字段
* 支持修改状态
* 支持填写 adminNote
* 支持归档
* 支持“转换为工具草稿”按钮
* 转换成功后显示 convertedToolId 或跳转到 /admin/tools/[id]/edit
* 如果已经 converted，按钮禁用或隐藏
* 表单体验先保证能用，不追求复杂交互

八、前端 API client

在 apps/web/lib/api 中新增 submission 相关方法。

要求：

* 公开投稿使用普通 API 请求
* 后台投稿管理请求必须带 Admin token
* 错误处理沿用现有 ApiError / fallback 逻辑
* 类型尽量复用 packages/types

九、SEO / sitemap

本阶段不需要为投稿详情做公开页面，因此：

* 不需要新增 submission sitemap
* /submit 需要 metadata
* 不要把未审核投稿暴露给搜索引擎
* 不要把 submission 内容加入 llms.txt / llms-full.txt

十、测试

请补充必要 e2e 测试，至少覆盖：

1. POST /api/submissions 可以成功创建投稿；
2. POST /api/submissions 缺少 name 或 websiteUrl 返回 400；
3. POST /api/submissions 无效 URL 返回 400；
4. GET /api/admin/submissions 未登录返回 401；
5. GET /api/admin/submissions/:id 未登录返回 401；
6. PATCH /api/admin/submissions/:id 未登录返回 401；
7. POST /api/admin/submissions/:id/convert-to-tool 未登录返回 401；
8. DELETE /api/admin/submissions/:id 未登录返回 401；
9. 管理员可以查看投稿列表；
10. 管理员可以将投稿转换为 Tool 草稿；
11. 已 converted 的投稿不能重复转换。

如果测试体系已有登录 helper，请复用；不要大改测试架构。

十一、验证命令

完成后必须运行并通过：

* pnpm db:generate
* pnpm db:migrate
* pnpm lint
* pnpm build
* pnpm --filter api test:e2e

如果项目命令名称略有差异，请以 package.json 为准，但必须完成等价验证。

十二、Git / PR 要求

完成开发后：

1. 确认当前分支不是 main；
2. 提交 commit；
3. push 到远程；
4. 创建 draft PR；
5. 不要直接合并到 main。

commit message 建议：

feat: add user submissions workflow

PR 标题建议：

[Phase 7] Add user submissions workflow

十三、输出结果

完成后请输出：

1. 当前分支
2. 修改文件列表
3. 新增 Prisma models / enums
4. 新增 API 列表
5. 新增页面列表
6. 投稿转 Tool 草稿的映射规则
7. 测试覆盖说明
8. 验证命令及结果
9. Draft PR 链接
10. 有无遗留问题

再次强调：

* 不做 AI 自动生成
* 不做采集系统
* 不做支付
* 不做普通用户登录注册
* 不做 Worker / BullMQ
* 不做复杂验证码
* 不做大范围重构
* 不改变技术栈
* 不改变主域名
* 保持 MVP 小步推进
