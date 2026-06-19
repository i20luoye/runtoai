# Migration Rollout Notes — 数据库迁移与上线说明

本说明书针对 Phase 9B8A 新增的待复核字段所生成的数据库迁移脚本（Prisma Migration），提供在预发环境（Staging）和生产环境（Production）安全上线的操作步骤与风险防范方案。

---

## 一、迁移概览

### 1. 迁移脚本文件
* **迁移路径**：`apps/api/prisma/migrations/20260619165131_add_published_edit_review_fields/migration.sql`
* **操作类型**：新增字段，无破坏性（Non-destructive DDL）。不涉及表删除、不涉及列删除、不改变已存在的 Enum 类型或已有字段语义。

### 2. 变更模型与字段列表
本次迁移仅在 `Tool` 实体表中追加了 3 个字段：

| 字段名 | 字段类型 | 约束条件 | 默认值 | 语义 |
| :--- | :--- | :--- | :--- | :--- |
| **`reviewRequired`** | `Boolean` | `NOT NULL` | `false` | 是否处于“发布后被编辑，待复核”的状态 |
| **`lastEditedAfterPublishAt`** | `Timestamp` | 可空 (`NULL`) | `NULL` | 发布后最近一次被编辑修改的时间戳 |
| **`lastReviewedAt`** | `Timestamp` | 可空 (`NULL`) | `NULL` | 最近一次人工复核确认的时间戳 |

---

## 二、对存量数据的影响评估

* **无数据破坏风险**：由于 `reviewRequired` 默认值为 `false`，而两个时间戳字段均允许为 `NULL`，在应用迁移时，数据库会自动为表中所有存量记录填充默认值或 `NULL`。
* **无需初始化刷库**：迁移完成后，存量工具默认处于 `reviewRequired = false` (无需复核) 的干净状态，符合存量工具已审核上线的业务常理，因此不需要运行额外的数据修补（Data Patching）脚本。
* **不修改 ToolStatus 状态**：此迁移未修改已有的状态枚举值（如 `draft`, `published`, `archived`），不改变已有状态机的流转定义。

---

## 三、上线前置准备与备份建议

> [!CAUTION]
> 尽管这是一次非破坏性的 schema 升级，在生产环境执行任何 DDL 变更前，仍必须严格执行物理备份！

1. **全量冷备份/快照**：在部署开始前，通过云服务商后台或 `pg_dump` 对 PostgreSQL 数据库执行一次完整的快照或备份。
2. **连接池检查**：确认迁移执行期间，服务有足够的数据库空闲连接，避免因连接满载导致 DDL 锁等待超时。

---

## 四、标准上线部署步骤

请严格按照以下步骤顺序执行上线：

```mermaid
graph TD
    A[1. 停止 CI 自动部署 / 挂载备份] --> B[2. 执行 Prisma 迁移部署]
    B --> C[3. 重新生成 Prisma Client & 编译项目]
    C --> D[4. 启动服务并抽查存量工具]
    D --> E[5. 验证已发布工具的编辑与打标]
```

### 1. 执行数据库迁移
在部署节点（例如 Docker 构建机或生产服务器）运行：
```bash
# 执行已解决的挂起迁移
pnpm --filter api prisma migrate deploy
```
*注意：在生产环境切勿使用 `prisma migrate dev`，必须使用 `prisma migrate deploy` 以免重置数据库。*

### 2. 生成客户端与重新编译
迁移成功应用后，立即编译后端及前端项目以拉取最新的类型定义：
```bash
# 生成本地 Prisma 客户端代码
pnpm --filter api prisma generate

# 重新构建前端和后端工程
pnpm build
```

### 3. 上线后人工抽查
服务启动后，执行如下走查：
1. 打开管理后台，抽查几个已发布的存量工具，确保能正常加载详情，且页面上没有报错。
2. 尝试编辑其中一个工具，保存后确认黄色警示横幅立刻出现，且 `reviewRequired` 成功在数据库中更新为 `true`。
3. 由 Admin 账号执行复核，确认能成功清除标记。

---

## 五、异常回滚与应急方案

### 1. 迁移执行失败
* **表现**：执行 `prisma migrate deploy` 时报错，提示锁超时或语法错误，导致事务回滚。
* **处置**：
  1. **不要手工修改或删除数据库字段**。
  2. 保持当前服务运行旧版本代码不变，停止本次部署。
  3. 检查数据库的锁占用情况（是否存在排他锁未释放），待数据库负载下降后再次重试部署。

### 2. 升级后应用程序无法连接数据库
* **表现**：部署后 API 服务报 Prisma client 类型不匹配，或字段 `reviewRequired` 未找到的错误。
* **处置**：这是因为编译时未成功运行 `prisma generate`。在 API 目录下重新运行 `pnpm prisma generate` 并重新打包部署服务即可，无需回滚数据库 Schema。
