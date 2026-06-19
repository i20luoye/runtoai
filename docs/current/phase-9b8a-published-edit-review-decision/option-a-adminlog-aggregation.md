# 方案 A：AdminLog 日志聚合方案设计与评估

本篇详细分析与评估了**不改动数据库表结构，通过聚合查询 `AdminLog` 表的历史记录动态计算工具「待复核」状态**的技术方案。

---

## 一、方案定义与运作逻辑

该方案的核心思想是：**状态即日志的投影**。
我们不将“待复核”这一状态作为实体字段保存在 `Tool` 表中，而是通过在 `AdminLog` 表中查询某个工具的“最近一次日常编辑日志”与“最近一次人工复核日志”的发生时间先后顺序，动态推导该工具目前是否需要人工复核。

### 1. 涉及的 AdminLog Actions
为实现此逻辑，系统需要使用并记录以下日志事件：
*   `edit_tool_published`（日常编辑事件）：每当管理员/编辑调用 `PATCH /api/admin/tools/:id` 修改已发布工具的内容时，系统写入该日志。
*   `review_tool_edit`（人工复核事件）：每当管理员交叉审核该工具的线上修改并确认时，系统写入该日志。
*   `publish_tool`（首次发布事件）：当工具首次由 draft 变为 published 时记录。

### 2. 状态推导规则
对于任意已发布的工具 `Tool (status=published)`：
*   **需要复核 (`reviewRequired = true`)** 的判定条件为：
    *   在 `AdminLog` 中，该 `entityId` 对应的最新一条 `action = 'edit_tool_published'` 的 `createdAt` 时间，**晚于**最新一条 `action = 'review_tool_edit'` 或 `action = 'publish_tool'` 的 `createdAt` 时间；
    *   或者，该工具存在 `edit_tool_published` 日志，但从不存在 `review_tool_edit` 日志。
*   **不需要复核 (`reviewRequired = false`)** 的判定条件为：
    *   上述时间先后顺序相反，即最新的一条日志为 `review_tool_edit`，表明编辑后的内容已被管理员确认通过。

---

## 二、查询与过滤实现方式

在后台管理系统列出所有工具并支持“筛选待复核工具”时，后端必须使用复杂的 SQL 子查询。

### 1. 动态查询单条 Tool 的 reviewRequired 状态
后端查询逻辑通常需要编写一条原生 SQL，或复杂的 Prisma Join 查询：
```sql
SELECT 
  t.*,
  EXISTS (
    SELECT 1 FROM admin_logs edit_log
    WHERE edit_log.entityId = t.id AND edit_log.action = 'edit_tool_published'
      AND edit_log.createdAt > COALESCE(
        (SELECT MAX(createdAt) FROM admin_logs r_log 
         WHERE r_log.entityId = t.id AND r_log.action = 'review_tool_edit'),
        '1970-01-01'::timestamp
      )
  ) AS reviewRequired
FROM tools t
WHERE t.status = 'published';
```

### 2. 后台列表分页筛选 `reviewRequired = true`
为了在工具列表页进行分页并过滤出所有待复核工具，需要使用以上子查询作为过滤条件。

---

## 三、方案优缺点评估

### 优点
1.  **零数据库 schema 改动**：保持了 `Tool` 核心实体表结构的干净，无需编写任何数据库迁移（migration）脚本，避开了修改主业务表的风险。
2.  **绝对真实的审计历史**：状态完全来自于不可变的 `AdminLog` 操作链条，只要日志表不被物理清空，审计链就天然存在。

### 缺点与性能瓶颈
1.  **极高查询复杂度**：每次展示后台列表都需要对 `admin_logs` 表做复杂的聚合最大值关联（`MAX(createdAt)`），增加了数据库的计算开销。
2.  **性能瓶颈与索引开销**：随着系统运营时间增加，`admin_logs` 可能会迅速膨胀至数十万条。此时进行子查询过滤会导致后台页面打开非常缓慢。即使为 `(entityId, action, createdAt)` 添加复合索引，性能退化依然是不可避免的。
3.  **开发与测试复杂度高**：因为状态不是直观的值，在编写 NestJS 单测或前端状态判断时，都需要模拟大量的 `AdminLog` 数据和查询解析逻辑，极易产生时间戳微秒级偏差导致的误判。
4.  **升级兼容性差**：如果长期路线要将此迁移至 Revision Draft（多版本草稿隔离）架构，这种完全依赖日志聚合推导的状态很难直接转化为实体关联。

---

## 四、适用场景与决策结论

*   **适用场景**：只适用于工具数据量极少（如少于 500 条）且后台只有单账号运营、没有并发交叉审核需求的极其早期的极简 MVP 阶段。
*   **不适用场景**：工具数量持续增长，需要高频过滤筛选，且对列表查询响应时间要求在 100ms 以内的生产系统。
*   **结论**：**不推荐**。虽然规避了当前阶段的字段迁移，但给后续的列表查询、自动化测试和长期升级埋下了极大的性能与逻辑隐患，得不偿失。
