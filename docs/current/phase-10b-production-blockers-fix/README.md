# Phase 10B: 生产上线 Blocker 修复包 文档索引

本目录记录了 Phase 10B 阶段针对 3 个生产就绪 Blocker 缺陷的修复与验证工作。

## 文档列表

1. [多阶段 Docker 镜像构建说明](file:///f:/codex/AI导航平台/runtoai/docs/current/phase-10b-production-blockers-fix/docker-production-build-notes.md)
   详细介绍了 API 与 Web 的多阶段 Dockerfile 构建原理、Monorepo 依赖处理与体积优化。
2. [生产安全 DDL 部署脚本说明](file:///f:/codex/AI导航平台/runtoai/docs/current/phase-10b-production-blockers-fix/migration-deploy-script-notes.md)
   介绍了 `db:migrate:deploy` 脚本的原理以及为什么在生产中必须使用该脚本。
3. [超级管理员安全初始化步骤说明](file:///f:/codex/AI导航平台/runtoai/docs/current/phase-10b-production-blockers-fix/super-admin-init-notes.md)
   详细阐述了 `admin:init` 命令的安全设计（方案 A）、环境变量读取与幂等逻辑，以及 seed 拦截机制。
4. [环境变量变更说明](file:///f:/codex/AI导航平台/runtoai/docs/current/phase-10b-production-blockers-fix/env-example-update-notes.md)
   说明了 `.env.example` 中新增的超级管理员初始化环境变量的用途。
5. [回归与部署就绪验证报告](file:///f:/codex/AI导航平台/runtoai/docs/current/phase-10b-production-blockers-fix/validation-report.md)
   包含了本地单元测试、E2E 测试、Docker 语法走查、Docker 编译测试以及安全初始化脚本验证的记录。
6. [Phase 10B 总结与归档](file:///f:/codex/AI导航平台/runtoai/docs/current/phase-10b-production-blockers-fix/phase-10b-conclusion.md)
   本阶段的工作总结，确认修复状态以及后续 Staging 验证的说明。
