# 问题根因分析 (Root Cause Analysis)

在 Phase 10C 部署演练中，API 容器在类生产环境中冷启动失败，主要暴露出以下两项严重的运行阻碍（Blockers）：

---

## 1. Blocker 1：NestJS 编译入口路径偏斜

### 现象
容器冷启动时，容器退出并抛出：
`Cannot find module dist/main` 或 `MODULE_NOT_FOUND`。

### 根因
1. **源文件结构影响**: API 模块内除了标准 `src/` 外，还存在 `prisma/` 目录以及根目录的 `prisma.config.ts`。
2. **rootDir 缺失**: 在原来的 `tsconfig.build.json` 中，没有对 `rootDir` 进行约束。TypeScript 编译器在进行 `nest build` 时，检测到了 `src/` 之外的 `.ts` 文件参与编译，将项目根目录视作根包，在 `dist/` 中生成了层级结构：
   * `dist/src/main.js` (实际入口)
   * `dist/prisma/init-super-admin.js`
3. **脚本假定**: API 的 `start:prod` 默认假定入口为 `dist/main.js` (`node dist/main`)，两者路径出现偏差，直接导致 API 容器拉起失败。
4. **编译缓存污染**: 宿主机上产生的 `tsconfig.build.tsbuildinfo` 临时文件在进行 Docker 构建时被 `COPY . .` 直接拷贝进入 Builder 容器。由于 TS 增量编译机制判断无变更，导致在容器内部没有重新生成完整的 `dist` 编译产物，导致部分包含核心配置的文件（如 `config/configuration.js`）在生产包中缺失。

---

## 2. Blocker 2：生产容器内执行 db:migrate:deploy / admin:init 失败

### 现象
在 API 容器内运行 `pnpm db:migrate:deploy` 或 `pnpm admin:init` 时，系统抛出缺少 `ts-node` 或无法加载 `prisma.config.ts` 的报错，命令直接退出。

### 根因
1. **Prisma 6.x 配置依赖**: Prisma 6 CLI 在运行迁移时，会主动扫描并寻找根目录下的 `prisma.config.ts` 配置文件。
2. **依赖隔离**: 为满足生产环境轻量化与安全要求，API 镜像的 Runner 阶段通过 `pnpm install --prod` 仅安装生产依赖，去除了 TypeScript 编译器、`ts-node` 等全部 `devDependencies`。
3. **无解释器运行**: 容器内执行 Prisma 命令时，Prisma CLI 检测到 `prisma.config.ts`，需要通过 `ts-node` / `tsx` 加载。由于缺少这些 TypeScript 执行器，导致运行时报错失败。同样，`admin:init` 原本直接依赖 `ts-node prisma/init-super-admin.ts` 启动，在没有 TS 运行器的容器内也必然报错。
4. **绝对路径与模块名碰撞**: 在原来的 `admin:init` 执行脚本中，使用 `path.join(__dirname, 'prisma/init-super-admin.js')` 解析。在 `pnpm --filter api admin:init` 执行环境中，未包含绝对路径开头的 relative 指示器，会被 Node.js 的 CommonJS 解析器优先解析为 npm package `prisma` 的子路径 `./init-super-admin.js`，进而抛出 `ERR_PACKAGE_PATH_NOT_EXPORTED` 异常。
