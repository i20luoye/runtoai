# 数据库安全迁移部署报告

本报告阐述在 Staging 环境中执行安全数据库迁移部署（`db:migrate:deploy`）的验证过程以及发现的阻塞点。

## 宿主机迁移应用验证

在演练中，我们在宿主机配置 Staging 数据库连接，安全地将所有迁移应用至 Staging PG 容器：

*   **运行命令**:
    ```bash
    $env:DATABASE_URL="postgresql://runtoai:runtoai_staging_password@localhost:5434/runtoai_staging?schema=public"
    pnpm --filter api prisma migrate deploy
    ```
*   **执行结果**: 成功 (Success)。共成功部署了 9 项 Prisma 历史迁移记录。
*   **Schema 状态**: 所有数据表、索引及关系均正确生成，并在随后的数据填充和业务冒烟测试中得到全面验证。

---

## 生产部署阻碍点 (Blocker 1)

> [!CAUTION]
> **在生产 API 容器内运行迁移部署发生失败**

*   **报错原因**: `prisma.config.ts` 在加载时依赖了 `ts-node`（用于读取 TypeScript 配置文件）。然而在生产 Docker 镜像（API 镜像）的 Runner 阶段中，只安装了生产环境依赖 (`dependencies`)。由于 `ts-node` 是开发依赖 (`devDependencies`)，故没有被复制入生产镜像中。
*   **异常日志**:
    ```text
    Prisma CLI requires "ts-node" to load "prisma.config.ts".
    Please install "ts-node" or compile the config file to JavaScript.
    ```
*   **临时规避措施**: 本次演练由宿主机连接 Staging 暴露的 `5434` 端口代替容器完成迁移部署。
*   **彻底解决方案**: 
   - 方案一：在 CI 构建流中，单独使用 `tsc` 将 `prisma.config.ts` 预编译为 `prisma.config.js`，使 CLI 能直接以 Node.js 运行；
   - 方案二：调整 Dockerfile 流程，将 CLI 所需的编译依赖在构建期完成迁移再进行裁剪。
