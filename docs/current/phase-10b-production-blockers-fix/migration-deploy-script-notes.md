# 生产安全 DDL 部署脚本说明

在 Phase 10A 审计中，发现项目缺乏专用的、生产安全的数据库架构升级机制。直接运行 `prisma migrate dev` 会导致数据库在 schema 不一致时触发 destructive 自动重置（清空物理表），这在生产中是极其危险的灾难。

## 一、生产 DDL 脚本新增

在根目录 `package.json` 中，新增了生产专用的 DDL 升级指令：
```json
"db:migrate:deploy": "pnpm --filter api prisma migrate deploy"
```

## 二、运行机制与安全性

1. **Prisma Migrate Deploy 原理**: 
   `prisma migrate deploy` 只应用当前尚未在数据库中执行的已提交的 migrations（即 `prisma/migrations/` 下的历史文件夹），如果发生无法应用的不兼容变更，它会直接报错退出，**绝不会尝试清空数据库或运行任何破坏性物理删除**。
2. **零副作用**:
   该脚本不包含任何 `seed` 逻辑，不会自动加载测试假数据。
3. **禁止生产使用 dev 指令**:
   项目文档和部署手册已明确：在 Staging 与 Production 环境中，**严禁**使用 `pnpm db:migrate` (映射为 `prisma migrate dev`)，仅允许执行 `pnpm db:migrate:deploy` 以确保物理表数据安全性。
