# 方案 B：增加最小字段存储方案设计与评估

本篇详细分析与评估了**在数据库 `Tool` 模型上增加最小数量的状态与审计字段，持久化维护工具编辑复核状态**的技术方案。

---

## 一、新增 Schema 字段语义定义

为支持此方案，需在 [schema.prisma](file:///f:/codex/AI导航平台/runtoai/apps/api/prisma/schema.prisma) 的 `Tool` 模型中追加 3 个最小功能字段：

1.  **`reviewRequired`** (Boolean, 默认值 `false`)
    *   **语义**：指示该已发布工具是否存在“发布后编辑但尚未被管理员交叉复核通过”的内容。
    *   **作用**：作为后台列表直接过滤和前端渲染“待复核黄色徽章”的直接依据。
2.  **`lastEditedAfterPublishAt`** (DateTime, 可空)
    *   **语义**：记录工具在发布之后，最近一次被管理员 PATCH 接口修改的绝对时间戳。
    *   **作用**：在后台详情页向审核主管清晰显示“编辑时间”，便于与首次发布时间做差异化对比。
3.  **`lastReviewedAt`** (DateTime, 可空)
    *   **语义**：记录最近一次人工复核通过的绝对时间戳。
    *   **作用**：审计留痕，指示该工具内容的安全生命周期节点。

---

## 二、字段生命周期与操作影响

这 3 个字段在工具生命周期的各项核心操作（API 调用）中，更新逻辑如下：

| 核心操作 API | 触发场景 | `reviewRequired` | `lastEditedAfterPublishAt` | `lastReviewedAt` |
| :--- | :--- | :--- | :--- | :--- |
| **PATCH 普通更新** | 编辑未发布的 Draft | 保持 `false` | 保持 `null` | 保持 `null` |
| **PATCH 普通更新** | **编辑已发布的 Tool** | **置为 `true`** | **更新为当前服务器时间** | 保持原值不变 |
| **POST /publish** | 首次从 draft 变更为 published | **置为 `false`** | **置为 `null`** | **更新为当前服务器时间** |
| **POST /unpublish**| 从 published 变更为 archived | **置为 `false`** | **置为 `null`** | **置为 `null`** |
| **POST /mark-reviewed**| 管理员手动复核通过 | **置为 `false`** | 保持原值不变 | **更新为当前服务器时间** |
| **下架转草稿等** | 状态由 archived 改为 draft | **置为 `false`** | **置为 `null`** | **置为 `null`** |

---

## 三、Migration 与老数据兼容性

### 1. Prisma Migration 细节
执行以下命令生成迁移脚本：
```bash
pnpm --filter api prisma migrate dev --name add_published_edit_review_fields
```
*   **默认值设置**：由于 `reviewRequired` 的默认值为 `false`，这对于 PostgreSQL 中的存量数据是一次平滑更新，不会导致任何约束冲突。
*   **空值兼容**：`lastEditedAfterPublishAt` 和 `lastReviewedAt` 均为可选字段 (可空)，对存量数据默认赋予 `NULL`。

### 2. 兼容存量数据（Data Backfill）
对于生产环境中已经存在的已发布工具：
*   其 `reviewRequired` 自动为 `false`。
*   `lastReviewedAt` 自动为 `NULL`。如果需要更精准的审计，可通过一次性数据修复脚本（Data Migration Script），将存量 published 状态工具的 `lastReviewedAt` 初始化为它们各自的 `publishedAt` 时间。

---

## 四、方案优缺点评估

### 优点
1.  **极高查询性能**：列表展示和筛选仅需一次简单的 `status = 'published' AND reviewRequired = true` 查询，速度在毫秒级，非常容易进行分页。
2.  **极简的测试策略**：在单元测试或集成测试中，可以直接通过 `prisma.tool.findUnique` 检验这三个字段的布尔值和时间戳，无需构造复杂的日志链，测试确定性强。
3.  **对后续升级（Revision）极其友好**：如果将来演进为方案 B 的“草稿隔离”版本，这些字段可以无缝平移到新表，或作为草稿是否处于编辑状态的持久化实体属性。

### 缺点
1.  **改动了数据库实体结构**：需要运行数据库迁移，更新了 `Tool` 核心实体类，对操作安全有一定要求（必须编写平滑的 migration 并运行 generate）。

---

## 五、适用场景与决策结论

*   **适用场景**：所有具备生产量级（数百到数万条数据）、需要高效后台分页筛选，且追求代码逻辑清晰可测试的开发模式。
*   **结论**：**极力推荐**。该方案用极小的数据库更改（仅 3 个基础字段，不加新表），换取了卓越的查询性能、极低的代码编写成本和极高的系统可靠性。
