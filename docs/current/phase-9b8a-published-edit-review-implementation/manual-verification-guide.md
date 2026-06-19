# Phase 9B8A Manual Verification Guide

为了帮助运营与开发人员在本地或预发环境以可视化方式校验 "Published Tool Edit Review" 功能，本文档提供了分步手动测试的验收流程。

## 1. 准备工作
- 确保本地 Postgres 数据库正常运行。
- 确保已应用最新的 Prisma schema 迁移：
  ```bash
  pnpm --filter api prisma generate
  ```
- 确保前端已启动并使用管理员或普通编辑账号登录。

---

## 2. 详细校验步骤

### 第一步：发布一个初始工具
1. 在管理后台创建一个新的工具草稿（状态为 `draft`，例如命名为 `Manual Test Tool`）。
2. 在该工具的编辑页点击 "发布工具"（以 `super_admin` 或 `admin` 角色登录）。
3. 校验发布成功。此时通过数据库查询（或在 UI 面板上）确认工具状态：
   - `status = "published"`
   - `reviewRequired = false`
   - `lastReviewedAt` 具有非空时间戳（即发布成功时间）
   - `lastEditedAfterPublishAt = null`

### 第二步：编辑已发布的工具内容
1. 以任意具有编辑权限的角色（如 `editor`、`admin` 或 `super_admin`）登录管理后台。
2. 打开刚才发布的 `Manual Test Tool` 编辑页，修改其 `tagline` 或其他常规内容并保存。
3. 校验保存成功（保持 `published` 状态不改变）。
4. 校验数据库及审计日志：
   - `status = "published"`（状态没有被普通 PATCH 回滚成草稿或归档）
   - `reviewRequired = true`（已成功打上待复核标记）
   - `lastEditedAfterPublishAt` 更新为最近保存的时刻
   - 查询 `AdminLog` 确认新增了一条 `action = "edit_tool_published"` 的审计记录，metadata 中已记录修改的字段。

### 第三步：验证前端警告展示与主管复核组件
1. 刷新该工具的后台编辑页。
2. **校验黄色警示横幅**: 页面顶部必须出现黄色背景框警告：
   > ⚠️ 该已发布工具有发布后编辑，尚未人工复核。
3. **校验权限控制**:
   - **Editor 视角**: 以 `editor` 账户登录时，复核面板处于锁死只读状态，提示：
     > 🔒 您目前以 Editor 角色登录，无人工复核确认权限。请联系主管（Admin 或 Super Admin）进行交叉审核。
     >
     > 输入框与提交按钮均不可见。
   - **Admin / Super Admin 视角**: 以主管账户登录时，面板展现输入框及 "确认已复核" 按钮。

### 第四步：执行人工复核重置
1. 以 `admin` 或 `super_admin` 角色登录。
2. 在该工具编辑页的人工复核面板中输入备注（例如：“已复核修改内容，链接与文案符合要求”）。
3. 点击 "确认已复核" 并通过弹窗二次确认。
4. 校验复核成功：
   - 黄色警告横幅立刻消失，复核面板本身不再渲染（因为已被标记为已复核）。
   - 数据库中 `reviewRequired = false`，`lastReviewedAt` 更新为当前时刻。
   - 查询 `AdminLog` 确认新增了一条 `action = "review_tool_edit"` 的记录，包含备注内容及复核人 ID。
