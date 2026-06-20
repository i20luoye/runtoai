# 生产环境 Seed 安全拦截报告

在生产或 Staging 级别环境中，执行数据填充脚本（`seed.ts`）可能会导致已有业务数据被重写或清空。本项目在 `seed.ts` 中引入了强制的环境拦截机制。

本报告记录了在 Staging 环境中模拟生产模式对拦截逻辑的破坏性测试。

---

## 破坏性验证与输出

### 1. 验证命令
我们在宿主机中将环境指示变量 `NODE_ENV` 显式设为 `production` 并启动 seed：
```bash
$env:NODE_ENV="production"
pnpm --filter api seed
```

### 2. 控制台拦截日志
```text
F:\codex\AI导航平台\runtoai\apps\api\prisma\seed.ts:18
  throw new Error(
        ^
Error: Production environment must not run prisma seed. Use pnpm admin:init for super_admin initialization.
    at Object.<anonymous> (F:\codex\AI导航平台\runtoai\apps\api\prisma\seed.ts:18:9)
    at Module._compile (node:internal/modules/cjs/loader:1830:14)
    at Module.m._compile (F:\codex\AI导航平台\runtoai\node_modules\.pnpm\ts-node@10.9.2_@types+node@24.13.2_typescript@5.7.3\node_modules\ts-node\src\index.ts:1618:23)
...
F:\codex\AI导航平台\runtoai\apps\api:
[ERR_PNPM_RECURSIVE_RUN_FIRST_FAIL] api@0.0.1 seed: `ts-node prisma/seed.ts`
Exit status 1
```

---

## 拦截机制原理说明

在 `apps/api/prisma/seed.ts` 行 17-21 引入了环境门禁：
```typescript
if (process.env.NODE_ENV === 'production') {
  throw new Error(
    'Production environment must not run prisma seed. Use pnpm admin:init for super_admin initialization.',
  );
}
```

*   **执行判断**: 一旦 `NODE_ENV` 的值为 `production`，脚本会在初始化 PrismaClient 以及连接数据库之前立即抛出 Error 中断执行。
*   **安全保障**: 该硬拦截逻辑能够彻底避免运维人员因误操作执行 `pnpm db:seed` 而污染生产库的情况发生。
