# Phase 10E-0: 生产上线前置清单与部署执行方案 (Index)

本目录包含了 RunToAI 正式上线的完整部署方案、前置清单、回滚预案、监控指标及 Go/No-Go 标准。**本阶段为方案设计与模拟演练阶段，未连接真实生产环境，未配置真实敏感信息。**

---

## 1. 部署方案文档索引

为了结构清晰和易于维护，生产上线方案已拆分为以下 12 个专题文档：

| 序号 | 文档名称 | 核心内容概述 |
| :--- | :--- | :--- |
| 1 | [生产部署架构方案](./production-architecture.md) | 拓扑图、容器边界、网络安全与端口暴露策略 |
| 2 | [云服务器配置建议](./server-requirements.md) | 规格推荐、操作系统、Docker 环境与磁盘分区建议 |
| 3 | [域名、DNS 与 SSL 证书方案](./domain-dns-ssl-plan.md) | Apex与WWW解析跳转、Let's Encrypt证书及自动续期 |
| 4 | [反向代理 (Reverse Proxy) 方案](./reverse-proxy-plan.md) | Nginx/Caddy/Traefik对比、安全标头、Gzip与配置模板 |
| 5 | [生产环境变量核对清单](./production-env-vars-checklist.md) | 包含 DB/Redis/Typesense/API/Web 等环境变量的用途与安全设置 |
| 6 | [生产部署 Runbook 执行手册](./deployment-runbook.md) | 从零到上线的 21 步严格操作命令、预期输出及异常处理 |
| 7 | [数据库备份与故障回滚方案](./database-backup-and-rollback.md) | PG/Typesense 备份导出，以及代码、数据库与网络的回滚策略 |
| 8 | [系统监控与日志观测方案](./monitoring-and-logging.md) | 容器日志旋转、健康检查端点及轻量级第三方监控推荐 |
| 9 | [生产上线后冒烟测试清单](./production-smoke-test-checklist.md) | 覆盖核心业务闭环、异常流、SSL 状态的 20 步验收指南 |
| 10 | [上线 Go / No-Go 判定标准](./go-no-go-checklist.md) | 详细的检查项表格，用于上线窗口期决策放行或立即终止 |
| 11 | [需要用户手动提供的信息清单](./user-input-required.md) | 供运维团队/用户填写的服务器、域名和安全负责人基本信息 |
| 12 | [本阶段工作评估与收尾结论](./phase-10e-0-conclusion.md) | Phase 10E-0 的总体产出与后续 Phase 10E-1 的前瞻建议 |

---

## 2. 关联的核心部署模板

*   **生产环境 Compose 模板**: [docker-compose.prod.launch.example.yml](../../../docker-compose.prod.launch.example.yml) (端口仅绑定 `127.0.0.1` 确保安全)
*   **生产环境变量示例**: [.env.production.example](../../../.env.production.example) (使用安全占位符)

---

## 3. 本阶段背景与项目现状确认

### 3.1 Phase 10C 的失败点
*   **NestJS 构建路径偏斜**: Nest 编译后的入口文件路径由于 Prisma 配置文件和 Admin 脚本的干扰，输出在了 `dist/src/main.js`，而 Dockerfile 中默认启动入口为 `dist/main.js`，导致容器启动后崩溃。
*   **ts-node 环境缺失**: 生产容器运行阶段仅拷贝了生产依赖，缺失开发依赖中的 `ts-node` 和 `typescript`，导致无法在容器内直接运行 `db:migrate:deploy` 和 `admin:init` 命令。

### 3.2 Phase 10D 的修复结果
*   通过配置 `tsconfig.build.json` 并引入 `"rootDir": "src"`、排除了非业务源文件，使得 Nest 编译产物入口统一稳定输出为 `dist/main.js`。
*   在 Builder 阶段预先通过 `tsc` 将 `prisma.config.ts` 和 `prisma/init-super-admin.ts` 转译为原生 `CommonJS` 的 `.js` 脚本。在 Runner 阶段仅拷贝生成的 JS 产物，在不依赖 `ts-node` 且不包含 `typescript` 开发包的前提下，成功以原生 Node.js 执行了 `db:migrate:deploy` 和 `admin:init`。
*   在类生产的 Docker 环境下，100% 成功验证了 API/Web 的健康检查端点、Seed 生产环境硬拦截（提示禁止并拦截）以及超管登录、发版、检索、QC 和下架的 9 步业务回归闭环。

### 3.3 main 当前生产部署基础能力
目前主干 `main` 分支已经具备了坚实的容器化打包与运行基础：
1.  **多阶段构建 Dockerfile**: API 与 Web 各自具备多阶段构建的 `Dockerfile`，生产体积及运行层经过优化。
2.  **安全防护的 Seed 拦截**: 源码级防御，当 `NODE_ENV=production` 时运行 `pnpm db:seed` 将立刻报错拦截，有效防止生产数据库被重置清空。
3.  **无 ts-node 数据库维护能力**: 能够直接通过 Node.js 调用预编译的 `prisma.config.js` 和 `init-super-admin.js` 完成 schema 升级与首个超管的安全写入。
4.  **安全编排模板**: 已经为生产部署规划了 `docker-compose.prod.launch.example.yml`，为后置反向代理做好了端口内网绑定（127.0.0.1）的隔离防御。

### 3.4 仍不能自动上线的原因
*   **环境差异与外网防火墙**: 数据库、Typesense 和 Redis 的连接需要真实宿主机环境网络适配，外网防火墙和网络边界未配置。
*   **缺少反向代理与证书**: 反向代理尚未建立，SSL 证书尚未申请和自动配置，外部流量无法通过 HTTPS 安全访问。
*   **缺少用户特定的生产配置**: 如正式域名解析、生产物理机 IP、云提供商规格配置以及关键的安全机密（如 JWT Secret 等）。
