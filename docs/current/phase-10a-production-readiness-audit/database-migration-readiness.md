# Database Migration Readiness — 数据库迁移与上线就绪度报告

本报告审计了 RunToAI 当前 Prisma Migration 数据库迁移状态、上线部署步骤、种子账号填充机制以及迁移失败时的安全回滚预案。

---

## 一、Prisma 迁移状态审计

* **现有迁移**：主干分支包含全部最新迁移目录，最后一项迁移为 `20260619165131_add_published_edit_review_fields`，它为 `Tool` 模型安全追加了三个待复核字段。
* **安全性评估**：该 DDL 迁移仅做 `ADD COLUMN` 动作，对存量表数据结构无破坏性，向前兼容性完美，允许先于业务代码执行。

---

## 二、生产上线迁移标准流程

在正式环境部署数据库迁移时，必须遵循以下标准规程，禁止在生产环境直接运行 `prisma migrate dev`：

### 1. DDL 迁移部署 (Prisma Migrate Deploy)
在 API 服务启动前，执行专用的只读迁移命令：
```bash
# 进入 API 项目根目录
pnpm --filter api prisma migrate deploy
```
* **原理解析**：`migrate deploy` 仅仅读取本地 `prisma/migrations` 下的文件，比对数据库中的 `_prisma_migrations` 迁移表并执行缺失的 SQL DDL，**中途绝不会提示重置数据库或删除已有表**，对生产数据具有 100% 的安全性。

### 2. 生成本地客户端 (Prisma Generate)
迁移成功应用到物理数据库后，需要为 NestJS 服务生成配套的本地 TypeScript 类型客户端：
```bash
pnpm --filter api prisma generate
```

### 3. 数据初始化与管理员 Seeding
* **机制审计**：现有的 Seeding 脚本 `apps/api/prisma/seed.ts` 会被 `db:seed` 脚本调用。该脚本包含了创建管理员、填充默认分类、标签及验证工具数据的完整流程。
* **超级管理员密码风险**：
  * Seeding 脚本中硬编码了初始超级管理员 `superadmin@runtoai.cn` 的 bcrypt 密码哈希值。
  * **潜在隐患 (Risk)**：当在生产环境执行 seed 流程时，会自动将此默认弱密码账号写入数据库。如果忘记修改，将造成极高越权隐患。
  * **数据冲突风险**：Prisma seed 脚本使用了 `upsert`，但对于关系表（如 `toolCategory` / `toolTag`）执行了 `deleteMany` 后再创建，这在生产环境中**具有数据覆盖清除风险**，因此生产环境**绝对禁止直接运行 `db:seed` 全量脚本**。

---

## 三、上线前备份与回滚预案 (Rollback Plan)

1. **迁移前快照**：在执行 `prisma migrate deploy` 命令前 10 分钟内，使用 `pg_dump` 或 RDS 快照创建关系型数据库备份。
2. **迁移失败处理**：
   * 若 Prisma migrate deploy 执行中断，说明数据库表锁超时或主键冲突。
   * **不要手动使用 SQL DDL 添加或删除字段**。
   * 查看 `_prisma_migrations` 表的执行进度。如果某些步骤标记为 `failed`，需修复冲突后调用 `prisma migrate resolve --rolled-back <migration-name>` 进行状态重置，然后再重试 deploy 部署。

---

## 四、关键就绪缺口 (Blocker / Risk)

* **缺口一 (Blocker) — 缺失生产迁移命令**：
  * 根目录下的 `package.json` 中的 `db:migrate` 关联的是 `prisma migrate dev`。
  * **风险**：运维人员如果误在生产环境执行 `pnpm db:migrate`，可能会收到“Prisma 无法自动应用迁移，是否重置数据库？”的提示，一旦输入 `y`，**生产数据库的全部数据将被一键清空**。
  * **改进建议**：必须在根目录 package.json 中新增 `db:migrate:deploy` 脚本，其对应 `pnpm --filter api prisma migrate deploy`。
* **缺口二 (Risk) — seed 脚本数据覆盖与硬编码口令**：
  * 目前缺乏专用于生产环境仅初始化 super_admin 账号且支持从环境变量读取强密码哈希的独立初始化脚本。
