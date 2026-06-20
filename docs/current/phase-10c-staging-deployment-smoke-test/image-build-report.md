# API 与 Web 镜像构建报告

本报告记录了 Staging 演练阶段所用 API 和 Web 镜像的构建过程、结果和体积指标。

## 构建命令与输出

镜像构建使用根目录的 Docker 上下文，确保 Monorepo 各子模块和依赖能被正确打包。

### 1. API 镜像构建

*   **命令**: `docker build -f apps/api/Dockerfile -t runtoai-api:phase10c-test .`
*   **构建状态**: 成功 (Success)
*   **镜像大小**: `1.02 GB` (解压后体积)
*   **多阶段构建结构**:
    - **Builder 阶段**: 基于 `node:22-alpine` 镜像，安装完整 `pnpm` 依赖，编译 NestJS。
    - **Runner 阶段**: 基于仅包含运行所需的 Node.js 镜像，只复制打包后的 NestJS 产物 (`apps/api/dist`) 和生产依赖。

### 2. Web 镜像构建

*   **命令**: `docker build -f apps/web/Dockerfile -t runtoai-web:phase10c-test .`
*   **构建状态**: 成功 (Success)
*   **镜像大小**: `1.89 GB`
*   **构建说明**: Web 镜像中包含 Next.js 的生产编译输出。

---

## 优化与验证建议

1. **镜像大小优化**: Web 端的镜像（`1.89 GB`）和 API 端的镜像（`1.02 GB`）偏大。
   - API 端体积大是由于 `node_modules` 中包含了 Prisma 引擎和依赖，建议在 CI 阶段利用 Docker 瘦身手段，如删除未使用的打包缓存。
   - Web 端建议开启 Next.js 独立包输出（`output: 'standalone'`），这可以大幅将镜像体积压缩至 `150MB` 左右。
2. **构建缓存利用率**: 多阶段构建（Multi-stage Build）表现良好，再次构建时的层缓存（Cache Hit）效率极佳，极大地缩短了编译等待时间。
