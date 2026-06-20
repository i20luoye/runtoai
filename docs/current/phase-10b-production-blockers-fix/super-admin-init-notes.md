# 超级管理员安全初始化步骤说明

在 Phase 10A 中，超级管理员账户只能通过 `prisma db seed` 进行写入，存在初始密码明文硬编码和 Seeding 重置物理表相关的安全隐患。本阶段对初始化机制进行了彻底重构。

## 一、`admin:init` 运行脚本设计 (方案 A)

本着避免扩大改造、降低容器依赖复杂度的原则，项目采用了 **方案 A** 实现超级管理员的初始化：
- **方案定义**: `admin:init` 是一个“部署机/CI/运维环境命令”。它在安装有完整依赖（包含 `ts-node` 和开发工具）的控制台或 CI/CD 构建容器内运行，负责在应用启动前夕或部署时完成管理员初始化。
- **容器精简**: 生产运行容器 (`runtoai-api:test`) 是精简的 slim/alpine 环境，只安装生产依赖 (`--prod`)，**不要求**在容器内支持 `ts-node` 编译。
- **项目脚本配置**:
  - `apps/api/package.json`: 新增 `"admin:init": "ts-node prisma/init-super-admin.ts"`
  - 根 `package.json`: 代理指令 `"admin:init": "pnpm --filter api admin:init"`

## 二、安全性与幂等逻辑

脚本 `apps/api/prisma/init-super-admin.ts` 遵循以下生产级安全规范：
1. **零硬编码密码**: 从环境变量中动态获取密码和账号信息。如果缺少 `ADMIN_INITIAL_EMAIL` 或 `ADMIN_INITIAL_PASSWORD` 则直接抛错退出。
2. **安全的单向 Hashing**: 采用 `bcryptjs` 对密码进行盐化哈希（salt rounds = 10），不存储也不在控制台中打印任何明文凭证。
3. **安全防灾**: 脚本内不执行任何 `deleteMany` 或 `truncate` 动作，绝对不会清空任何数据表。
4. **强幂等设计**: 
   - 默认如果数据库中已存在具有相同 Email 的超级管理员，脚本直接输出警告并跳过，不覆盖密码；
   - 如因凭证丢失或过期确实需要进行覆盖重置，可在环境变量中显式配置 `ADMIN_INITIAL_FORCE_RESET=true` 强制进行密码更新，确保系统不丢失对管理员角色的控制。

## 三、Prisma Seeding (`seed.ts`) 生产硬拦截

为了保障生产数据库不会被误操作清空或被假数据污染：
1. **硬报错拦截**: `seed.ts` 顶部增加了强类型环境变量硬阻断：
   ```typescript
   if (process.env.NODE_ENV === 'production') {
     throw new Error('Production environment must not run prisma seed. Use pnpm admin:init for super_admin initialization.');
   }
   ```
2. **定位明确**:
   - `pnpm db:seed` 仅限本地开发、演示和 Demo 测试时使用；
   - 生产环境中**绝对禁止**运行 `seed`；
   - `seed.ts` 中的 demo 假数据绝不是生产数据来源。
