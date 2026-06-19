# 推荐设计与演进路线

基于 RunToAI 的现状与多方案对比，本篇提出了推荐的已发布工具编辑后的 QC 与再审核机制设计方案，并规划了短期、中期、长期的演进路线。

---

## 一、核心设计原则

1. **前台可用性第一**：任何情况下都不因为日常编辑导致前台详情页 404 或全局搜索失效。
2. **审计完整性**：所有针对已发布工具的写操作必须留痕（包括修改前后的数据状态）。
3. **闭环可观测性**：在后台能够一眼看出哪些线上工具发生了改动，并能一键执行复核。

---

## 二、演进路线规划

### 1. 短期设计（Phase 9B8A / MVP）
在不改动现有数据库字段和表结构的前提下，实现最轻量级的闭环审计与标记提醒。

* **业务流程**：
  1. 管理员（Admin）或编辑（Editor）在后台 PATCH 修改已发布工具的内容。
  2. 后端保存修改并同步 Typesense。
  3. **强制写 AdminLog**：事务内自动创建一条 action 为 `edit_tool_published` 的日志，在 `metadata` 中记录操作人、IP、编辑的字段。
  4. 后端对 PATCH 的内容进行**只读 QC 校验**，若产生 warnings，在 AdminLog 的 metadata 中记录 `warningsDetected: true` 并在日志后台醒目展示。
  5. 数据库中的 `Tool` 仍处于 `published` 状态，前台不断流。
* **开发约束**：
  * 不增加任何数据库字段；
  * 不增加 migration；
  * 后台展示的“待复核”标记直接通过查询最近的 `AdminLog`（筛选 action 为编辑且未标记已复核的日志记录）进行聚合渲染，或者仅做日志展示。

### 2. 中期设计（推荐下一步落地方案）
为了更高效地管理“待复核”状态，需要在 `Tool` 模型上增加少量的状态控制字段。

* **新增 Schema 字段**：
  ```prisma
  model Tool {
    // ... 现有字段
    reviewRequired             Boolean   @default(false)  // 是否需要复核
    lastReviewedAt             DateTime?                  // 上一次人工复核通过时间
    lastEditedAfterPublishAt   DateTime?                  // 发布后最近一次被编辑修改的时间
  }
  ```
* **业务流程**：
  1. 当 `published` 工具被修改时，系统自动将 `reviewRequired` 设为 `true`，并更新 `lastEditedAfterPublishAt = new Date()`。
  2. 后台在工具列表上显示明显的 `待复核` 黄色徽章。
  3. 管理员（Admin）或超级管理员（Super Admin）登录后台，检查修改记录后，点击“标记已复核（Mark Reviewed）”按钮。
  4. 后端接收请求，将 `reviewRequired` 设为 `false`，更新 `lastReviewedAt = new Date()`，并写 action 为 `review_tool_edit` 的 `AdminLog`。

### 3. 长期设计（探索方向）
当平台内容体量庞大，运营人员较多时，引入完整的版本控制（Versioning）和多草稿（Revisions）隔离系统。

* **核心架构**：
  * 引入 `ToolRevision` 模型，保存每一次修改的草稿快照。
  * 详情页和搜索仅展示最新的已审核 revision。
  * 具备一键 Rollback 至历史上任何一个安全版本的能力。

---

## 三、开发约束与严格边界说明

> [!IMPORTANT]
> **为保证项目的平稳演进，以下边界在未来实现阶段必须严格遵守：**
> 1. **Phase 9B8 不实现代码**：本阶段只作为架构设计，不写入任何业务逻辑。
> 2. **下一步落地不直接做长期方案**：在真正写代码时，应优先实现中期或短期方案，不建议直接进行复杂的 Versioning / Revision 开发，防止过度设计。
> 3. **不做自动下线**：禁止编辑后自动将工具下线为 draft / archived。
> 4. **不做自动发布**：编辑修改通过 QC 警告后，依然保持 published，不进行额外的自动发布逻辑。
> 5. **不做大模型自动审核**：不引入 AI 自动判定修改内容是否合格，复核动作必须由人工（管理员）完成。
