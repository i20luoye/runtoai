# Phase 10C: Staging 部署演练与上线前 Smoke Test 报告

本目录包含 RunToAI 在类生产的 Staging 环境中进行部署演练与核心业务冒烟测试的完整记录与评审报告。

> [!WARNING]
> **演练结论：部分完成 / 未通过 (Failed)**
> 本次部署演练成功完成了容器构建、静态校验、本地模拟启动与核心业务链路冒烟测试，但在容器内执行迁移与启动时暴露了 2 项关键的生产阻塞点（Blockers）。在修复这些 Blocker 之前，建议**暂缓**进入生产部署阶段。

---

## 报告索引

为了全面评估当前 `main` 分支的发布质量，演练过程被细化为 11 个专项维度，并沉淀为以下独立报告：

1. **[Staging 环境变量准备](file:///f:/codex/AI导航平台/runtoai/docs/current/phase-10c-staging-deployment-smoke-test/staging-env-preparation.md)** (`staging-env-preparation.md`)  
   记录演练所采用的独立网段、容器端口与隔离服务参数设计。
2. **[API 与 Web 镜像构建报告](file:///f:/codex/AI导航平台/runtoai/docs/current/phase-10c-staging-deployment-smoke-test/image-build-report.md)** (`image-build-report.md`)  
   记录 Docker 镜像的构建命令、层缓存情况、镜像大小与构建用时。
3. **[Docker Compose 演练运行报告](file:///f:/codex/AI导航平台/runtoai/docs/current/phase-10c-staging-deployment-smoke-test/docker-compose-drill-report.md)** (`docker-compose-drill-report.md`)  
   描述容器编排的启动命令、各个依赖服务（PG、Redis、Typesense）的健康状况。
4. **[数据库安全迁移部署报告](file:///f:/codex/AI导航平台/runtoai/docs/current/phase-10c-staging-deployment-smoke-test/migration-deploy-report.md)** (`migration-deploy-report.md`)  
   记录在 Staging 隔离数据库上应用安全迁移的过程与结果，包含容器内执行失败的异常现象。
5. **[超级管理员安全初始化报告](file:///f:/codex/AI导航平台/runtoai/docs/current/phase-10c-staging-deployment-smoke-test/admin-init-report.md)** (`admin-init-report.md`)  
   验证 `admin:init` 脚本在首次创建、重复执行（幂等性）以及强制覆盖密码时的正确性。
6. **[生产环境 Seed 安全拦截报告](file:///f:/codex/AI导航平台/runtoai/docs/current/phase-10c-staging-deployment-smoke-test/seed-production-guard-report.md)** (`seed-production-guard-report.md`)  
   验证当 `NODE_ENV=production` 时，运行 `pnpm db:seed` 能否被硬拦截抛出错误。
7. **[API 与 Web 前后端健康检查报告](file:///f:/codex/AI导航平台/runtoai/docs/current/phase-10c-staging-deployment-smoke-test/api-web-health-report.md)** (`api-web-health-report.md`)  
   记录容器内核心接口的 Curl 互通性、内部与外部连通性及状态数据。
8. **[核心业务流冒烟测试报告](file:///f:/codex/AI导航平台/runtoai/docs/current/phase-10c-staging-deployment-smoke-test/business-smoke-test-report.md)** (`business-smoke-test-report.md`)  
   包含 9 个核心业务步骤（登录、草稿创建、QC 检验、发布、Typesense 检索同步、已发布编辑、管理员复核、下线、Typesense 下线同步）的执行输出。
9. **[容器运行日志审查报告](file:///f:/codex/AI导航平台/runtoai/docs/current/phase-10c-staging-deployment-smoke-test/logs-and-failures-report.md)** (`logs-and-failures-report.md`)  
   展示 API、Web 容器运行中的报错、警告与依赖加载日志。
10. **[阻碍点与非阻塞风险梳理](file:///f:/codex/AI导航平台/runtoai/docs/current/phase-10c-staging-deployment-smoke-test/blockers-and-risks.md)** (`blockers-and-risks.md`)  
    详细归纳本次演练中暴露的 2 个 Blocker 与 2 个潜在的系统风险，并给出相应建议。
11. **[Phase 10C 整体评估结论](file:///f:/codex/AI导航平台/runtoai/docs/current/phase-10c-staging-deployment-smoke-test/phase-10c-conclusion.md)** (`phase-10c-conclusion.md`)  
    给出上线前部署验收的总体评分、风险提示与下阶段行动方案。

---

## 演练环境简表

| 服务名称 | 容器名称 | 内部端口 | 宿主机映射端口 | 数据卷 / 存储 |
| :--- | :--- | :--- | :--- | :--- |
| **PostgreSQL** | `runtoai-prod-postgres` | `5432` | `5434` | `postgres_prod_data` |
| **Redis** | `runtoai-prod-redis` | `6379` | `6380` | `redis_prod_data` |
| **Typesense** | `runtoai-prod-typesense` | `8108` | `9208` | `typesense_prod_data` |
| **API Server** | `runtoai-prod-api` | `3001` | `3001` | 绑定宿主 context |
| **Web Server** | `runtoai-prod-web` | `3000` | `3000` | 绑定宿主 context |
