# 容器内超级管理员初始化修复报告

本报告说明如何通过构建期转译以及动态入口兼容性检测，修复容器内部超级管理员初始化指令（`admin:init`）的执行 Blocker。

---

## 1. 修复方案

### Docker Builder 编译
在 API Dockerfile 的 Builder 阶段，使用 `tsc` 将 `prisma/init-super-admin.ts` 转译为 `prisma/init-super-admin.js`：

```dockerfile
RUN pnpm -C apps/api exec tsc prisma/init-super-admin.ts --module NodeNext --target es2022 --moduleResolution NodeNext --esModuleInterop
```

转译出的 JS 文件会作为 `apps/api/prisma/` 目录的一部分被完整拷贝进入 Runner 阶段。

---

## 2. package.json 脚本动态检测与路径修复

为了兼容本地开发环境（使用 `ts-node` 直接调试 TS 文件）与生产容器（直接使用 `node` 执行编译后的 JS 文件），我们将 `apps/api/package.json` 的 `admin:init` 改为绝对路径动态检测：

```json
"admin:init": "node -e \"const fs = require('fs'); const path = require('path'); const jsPath = path.resolve(process.cwd(), 'prisma/init-super-admin.js'); if (fs.existsSync(jsPath)) { require(jsPath); } else { require('ts-node/register'); require('./prisma/init-super-admin.ts'); }\""
```

*   **使用 `path.resolve(process.cwd(), ...)`**: 强制解析为容器绝对文件路径（`/app/apps/api/prisma/init-super-admin.js`），彻底规避了 `path.join(__dirname, ...)` 因 `__dirname` 未定义而在 CommonJS 环境下将相对路径首词 `prisma` 错认为 npm package 引起的 `ERR_PACKAGE_PATH_NOT_EXPORTED` 报错。
*   **安全要求**: 脚本内部只读取环境变量，绝不打印任何明文密码、JWT 密钥或数据库敏感连接串。

---

## 3. 容器内初始化功能验证

### 首次运行（创建超管）
```text
$ docker compose -p runtoai-phase10d exec -e ADMIN_INITIAL_EMAIL=admin@example.com -e ADMIN_INITIAL_PASSWORD=[REDACTED] api pnpm admin:init
Connecting to database...
Creating new super admin with email "admin@example.com"...
Super admin created successfully.
```
✓ 首次运行成功创建超级管理员。

### 二次运行（幂等性验证）
```text
$ docker compose -p runtoai-phase10d exec -e ADMIN_INITIAL_EMAIL=admin@example.com -e ADMIN_INITIAL_PASSWORD=[REDACTED] api pnpm admin:init
Connecting to database...
Admin user with email "admin@example.com" already exists. Skipping initialization.
```
✓ 重复运行正确跳过，未抛出重复键值约束错误。

### 强制重置密码验证
```text
$ docker compose -p runtoai-phase10d exec -e ADMIN_INITIAL_EMAIL=admin@example.com -e ADMIN_INITIAL_PASSWORD=[REDACTED_NEW] -e ADMIN_INITIAL_FORCE_RESET=true api pnpm admin:init
Connecting to database...
Admin user with email "admin@example.com" already exists. Force reset is enabled. Updating password...
Super admin password updated successfully.
```
✓ 密码更新机制运行正常。
