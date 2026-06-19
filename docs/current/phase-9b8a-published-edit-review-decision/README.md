# Phase 9B8A-Decision: published edit review 字段 / migration 方案选择

## 一、本阶段目标

本阶段（Phase 9B8A-Decision）的目标是为已发布（`published`）工具日常编辑后的 QC 与再审核流程选择最合适的持久化存储与状态标记方案。
在正式开始编写业务代码前，我们需要在以下两套技术方案中进行严密的对比与前置决策：
*   **方案 A (Option A)**：不改动数据库字段，通过聚合查询 `AdminLog` 表的历史记录动态计算“待复核（reviewRequired）”状态；
*   **方案 B (Option B)**：改动数据库表结构，在 `Tool` 模型上增加最小数量的状态与审计字段（`reviewRequired`、`lastReviewedAt`、`lastEditedAfterPublishAt`）。

## 二、本阶段只做决策文档，不改代码

> [!IMPORTANT]
> **本阶段仅进行系统设计与方案抉择，不编写/修改任何业务与数据库代码：**
> 1. **不修改 Prisma Schema**：不改动 `schema.prisma` 实体文件；
> 2. **不编写/运行 Migration**：不产生任何数据库迁移 SQL，不修改数据库数据；
> 3. **不修改业务与前端代码**：不改变 NestJS 服务层、Controller 控制层以及任何 Next.js 页面与表单组件；
> 4. **不引入异步基础设施**：不进入 Worker 队列与 BullMQ。

---

## 三、为什么要在编写代码前进行字段 / migration 决策？

在数据库驱动的项目开发中，是否引入新字段或编写迁移（migration）是一项高风险决策：
*   **数据库一致性风险**：任何 Schema 的变更都会直接影响生产数据库的安全。如果不慎引入冗余字段，可能会造成后续维护的混乱；
*   **迁移成本与兼容性**：在已有数据的 `Tool` 表上新增非空或默认值字段，需要谨慎编写 migration 并做好老数据的平滑兼容。一旦上线后再想删除或修改，回退成本极大；
*   **查询性能与设计开销**：使用内存或动态聚合查询虽然能保持数据库 schema 干净，但随着数据量级增加，复杂的关联查询可能导致严重的性能瓶颈，甚至引发前台访问超时。

因此，通过编写 ADR (架构决策记录) 对方案的读写性能、数据模型纯洁性、开发复杂度、老数据迁移和未来升级扩展进行深度论证，是保障 RunToAI 系统设计健壮性的必经之路。

---

## 四、决策文档索引

*   [Option A: AdminLog 聚合方案](file:///f:/codex/AI导航平台/runtoai/docs/current/phase-9b8a-published-edit-review-decision/option-a-adminlog-aggregation.md)
*   [Option B: 最小字段方案](file:///f:/codex/AI导航平台/runtoai/docs/current/phase-9b8a-published-edit-review-decision/option-b-minimal-fields.md)
*   [方案对比矩阵表](file:///f:/codex/AI导航平台/runtoai/docs/current/phase-9b8a-published-edit-review-decision/comparison-matrix.md)
*   [最终决策推荐](file:///f:/codex/AI导航平台/runtoai/docs/current/phase-9b8a-published-edit-review-decision/recommended-decision.md)
*   [标准 ADR (Proposed)](file:///f:/codex/AI导航平台/runtoai/docs/current/phase-9b8a-published-edit-review-decision/phase-9b8a-decision-adr.md)
*   [下一步最小实现范围](file:///f:/codex/AI导航平台/runtoai/docs/current/phase-9b8a-published-edit-review-decision/next-implementation-scope.md)
*   [本阶段决策总结结论](file:///f:/codex/AI导航平台/runtoai/docs/current/phase-9b8a-published-edit-review-decision/phase-9b8a-decision-conclusion.md)
