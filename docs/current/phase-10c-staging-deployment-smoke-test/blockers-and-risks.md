# 阻碍点与非阻塞风险梳理

在 Staging 部署演练过程中，我们识别出了 2 项发布阻碍点（Blockers）以及 2 项系统性潜在风险。

---

## 核心阻碍点 (Blockers)

### 1. Blocker 1: 容器内迁移及初始化缺失 `ts-node`
*   **现象描述**: 当在 API 生产容器中执行 `db:migrate:deploy`（调用 Prisma CLI）或者超级管理员初始化 `admin:init` 时，程序因无法找到 `ts-node` 依赖而崩溃退出。
*   **深层机理**: 
    1. CLI 解析 `prisma.config.ts` 需要 TypeScript 执行引擎；
    2. 生产镜像 Runner 阶段仅复制生产依赖，把 `ts-node` 过滤掉了；
    3. 这导致运维无法直接使用容器自身镜像在生产环境完成 schema 刷新。
*   **解决方案建议**:
    - **改进 Dockerfile**: 编写自定义打包脚本，在 Builder 阶段预先通过 `tsc` 或 `esbuild` 将 `prisma.config.ts` 以及初始化脚本转译为 `.js` 文件，再复制到 Runner 阶段中。

### 2. Blocker 2: NestJS 打包入口偏斜
*   **现象描述**: 启动 API 容器时，原定的 `node dist/main` 命令无法载入。
*   **深层机理**: 
    1. 由于 `tsconfig.json` 或 `prisma.config.ts` 的路径关系，Nest 编译器在打包时将入口生成在了 `dist/src/main.js`；
    2. 这导致 Dockerfile 默认的 `node dist/main`（寻找 `dist/main.js`）失效抛出找不到模块异常。
*   **解决方案建议**:
    - **调整打包/配置文件**: 在 `tsconfig.build.json` 中更精确地定义 `include` 和 `exclude`，或在 Dockerfile 中更新 `CMD` 指向 `node dist/src/main.js`，避免硬编码命令偏差。

---

## 非阻塞风险与建议 (Risks)

### 1. Typesense 索引自愈与自动创建风险
*   **风险说明**: Staging 演练中发现，若直接向未初始化 schema 的 Typesense 发起搜索或写入，会报 `Collection not found` 错误。
*   **建议**: 在 API 启动流程（如 NestJS Bootstrap 阶段）中，自动检测 Typesense 是否包含对应 Collection 索引，若缺失则自动创建，而不是完全依赖运维手工或接口调用 `admin/search/reindex-tools` 重构。

### 2. 生产镜像包体积较大 (体积膨胀)
*   **风险说明**: Web 端生产镜像接近 `1.9 GB`，API 端镜像 `1.02 GB`，较大的体积会导致拉取速度变慢，影响冷启动和容器自动伸缩效率。
*   **建议**: 
    - 建议使用 Web 容器的 `standalone` 输出模式以裁剪无关的 `node_modules`。
    - API 容器考虑使用 Alpine-slim 并对无用依赖进行深度剔除。
