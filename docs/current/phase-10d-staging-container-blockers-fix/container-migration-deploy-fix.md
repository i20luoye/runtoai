# 容器内迁移部署修复报告 (`db:migrate:deploy`)

本报告描述了如何在**方案 A（构建期转译）**下，消除生产容器内 Prisma CLI 对 `ts-node` 的依赖，实现容器内数据库迁移的正常运行。

---

## 1. 方案选型：方案 A（宿主/构建期转译）

为确保生产镜像极度轻量化，我们不把 `ts-node`、`typescript` 等大型开发编译工具包塞入 production dependencies。我们选择在 **Dockerfile 的 Builder 阶段提前进行转译**，将运行时所需的配置文件与初始化 TS 脚本静态输出为 JavaScript 产物，再行拷入 Runner 阶段。

---

## 2. 核心挑战与解决：`__esModule` 属性冲突

在将 `prisma.config.ts` 编译为 `prisma.config.js` 后，最初出现了以下解析错误：

```text
prisma:cli:loadConfig Error loading config file: {
  "_tag": "ConfigFileSyntaxError",
  "error": {
    "_id": "ParseError",
    "message": "... └─ [\"__esModule\"] └─ is unexpected"
  }
}
```

### 根因
TypeScript 在进行 CommonJS 模块导出时，如果使用 `export default defineConfig({ ... })`，会在转译后的 JS 中自动附带 `Object.defineProperty(exports, "__esModule", { value: true });`。
Prisma CLI Config Parser 会极其严格地匹配导出的 JS 对象属性。由于 `__esModule` 不是合法配置项，直接引发语法分析校验失败。

### 修复方式
将 `apps/api/prisma.config.ts` 转换成标准的 CommonJS 直接导出（使用 `export =` 语法）：

```typescript
const config = defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
  },
  datasource: {
    url: process.env.DATABASE_URL ?? 'postgresql://...',
  },
});

export = config;
```

这使 `tsc` 编译出来的 CommonJS 文件仅包含 `module.exports = config`，彻底消除了 `__esModule` 注入，成功通过了 Prisma CLI 的语法解析校验。

---

## 3. Dockerfile 编译与拷贝逻辑

### Builder 阶段转译
```dockerfile
RUN pnpm -C apps/api exec tsc prisma.config.ts --module NodeNext --target es2022 --moduleResolution NodeNext --esModuleInterop
```

### Runner 阶段拷贝
```dockerfile
# 拷贝编译后的 js config
COPY --from=builder /app/apps/api/prisma.config.js ./apps/api/prisma.config.js
```
*(注意：Runner 阶段中绝对不再存在 `prisma.config.ts` 源文件。)*

---

## 4. 容器内迁移部署验证

在 API 容器内运行 `pnpm db:migrate:deploy` 的结果如下：

```text
$ docker compose -p runtoai-phase10d exec api pnpm db:migrate:deploy
$ pnpm --filter api prisma migrate deploy
$ prisma migrate deploy
Loaded Prisma config from prisma.config.js.

Prisma schema loaded from prisma/schema.prisma.
Datasource "db": PostgreSQL database "runtoai_staging_10d", schema "public" at "postgres:5432"

9 migrations found in prisma/migrations
Applying migration `20260617101829_init`
...
All migrations have been successfully applied.
```

### 结论
容器内迁移成功读取 `prisma.config.js`。在无 `ts-node` 环境下 100% 成功。
