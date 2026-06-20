# Database Migration Health Report — 数据库结构与迁移健康报告

本报告对 Phase 9B 引入的数据库 DDL 升级脚本、Prisma 模式及数据库迁移健康状态进行了走查审计。

---

## 一、迁移脚本与 Schema 字段核验

* **迁移脚本文件名**：`20260619165131_add_published_edit_review_fields/migration.sql`
* **Prisma schema 定义**：在 `apps/api/prisma/schema.prisma` 的 `Tool` 模型上仅追加了以下 3 个字段，未发生多余的模型或列字段变更：
  ```prisma
  reviewRequired           Boolean   @default(false)
  lastEditedAfterPublishAt DateTime?
  lastReviewedAt           DateTime?
  ```

---

## 二、安全性与破坏性评估

* **非破坏性升级 (Non-destructive DDL)**：
  * 没有发生 `DROP COLUMN` 操作，没有重命名已有列名，保证了旧版运行中的代码在遇到该 Schema 时不会发生运行错误。
  * 没有修改任何已有的状态枚举（例如未修改 `ToolStatus`），使得数据库底层的状态约束仍保持原样。
* **默认值与存量数据安全**：
  * `reviewRequired` 具有 `@default(false)` 的默认约束，新插入或历史存量数据在未被编辑时均自动为 `false`，非常安全。
  * 两个时间戳字段允许为可空 (`DateTime?`)，存量数据填充为 `NULL`，不需要运行任何后置刷库补丁，避免了大数据量下的全表更新锁表。

---

## 三、Prisma 客户端生成与构建影响

* 运行 `pnpm --filter api prisma generate` 正常。
* 产生的 TypeScript 类型定义与 NestJS 后端和 Next.js 前端完美匹配，不存在类型残缺或死锁。
* 测试及 Seed 影响：
  * **Seed 脚本**：种子导入未因这 3 个字段而报错，迁移后运行种子脚本能正常填充数据。
  * **单元/E2E 测试**：迁移自动被 test 环境的 Prisma 引擎挂载，测试库构建成功，没有任何测试因为数据库新增列而发生 regression 阻断。

---

## 四、线上部署注意事项

1. **备份先行**：虽然是只加列的操作，上线生产环境前仍需对 PostgreSQL 实例挂载冷备份或创建云盘快照。
2. **连接命令**：在生产环境的部署容器内，必须运行 `prisma migrate deploy` 以防开发阶段的 migrate 动作引发全表数据擦除。
3. **部署时间点**：该迁移具有向前兼容性，可允许在 API 代码发布前先应用迁移，支持零停机滚动更新部署（Rolling Update）。
