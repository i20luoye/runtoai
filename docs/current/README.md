# RunToAI Current Docs

## Project

- Project name: RunToAI
- Domain: runtoai.cn
- Stack: Next.js + NestJS + Prisma + PostgreSQL + Redis + Typesense + BullMQ
- Current stage: Phase 10E-0 已完成：生产上线前置清单与部署执行方案。本阶段仅完成正式生产部署前的架构、环境变量、上线 runbook、备份回滚、监控日志与 Go/No-Go 标准设计，未连接真实服务器、未部署生产环境。

## Current Phase 10E-0 Status

Phase 10E-0 已完成：生产上线前置清单与部署执行方案。本阶段已基于当前 `main` 主干，制定了一份包含生产部署架构、云服务器配置、域名与 DNS/SSL 方案、Nginx/Caddy 反向代理方案、生产环境变量清单、部署 Runbook 手册、备份与回滚预案、监控日志方案、20步冒烟测试清单、15步 Go/No-Go 判定表以及用户配合准备清单的完整正式生产部署上线方案。本阶段只做方案设计与部署模板，不涉及任何物理部署与敏感信息编写。

Phase 10E-0 includes:

- **安全生产编排与环境变量模板**: 整理了端口绑定为 `127.0.0.1` 以进行内网隔离防范的 `docker-compose.prod.launch.example.yml` 及带安全占位符的 `.env.production.example` 环境变量说明文件。
- **21 步严格部署 Runbook**: 规划了从购买机器、网络安全防护、Docker 安装、代码拉取、无 ts-node 运行时迁移/初始化命令到反向代理部署、公网验证及防灾配置的完整操作指令。
- **备份与故障回滚对策**: 细化了 PostgreSQL/Typesense 数据库的每日定时备份、挂载卷打包，并设计了容器标签热回滚、DDL 脏库还原和 HTTP 503 只读维护页的应急降级方案。
- **上线 Go/No-Go 放行标准**: 提供了一张清晰的 15 维度判定决策表，严格定义各阶段异常时的处置方式，用于维护窗口结束时的放行决策。
- **用户配合准备问卷**: 汇总了域名解析、云服务商、SSL 证书与安全防爆弱口令线下生成的问卷，杜绝了敏感密钥在 Git 或线上通信流转。

Implementation documents:

- [README.md](./phase-10e-0-production-launch-plan/README.md)
- [production-architecture.md](./phase-10e-0-production-launch-plan/production-architecture.md)
- [server-requirements.md](./phase-10e-0-production-launch-plan/server-requirements.md)
- [domain-dns-ssl-plan.md](./phase-10e-0-production-launch-plan/domain-dns-ssl-plan.md)
- [reverse-proxy-plan.md](./phase-10e-0-production-launch-plan/reverse-proxy-plan.md)
- [production-env-vars-checklist.md](./phase-10e-0-production-launch-plan/production-env-vars-checklist.md)
- [deployment-runbook.md](./phase-10e-0-production-launch-plan/deployment-runbook.md)
- [database-backup-and-rollback.md](./phase-10e-0-production-launch-plan/database-backup-and-rollback.md)
- [monitoring-and-logging.md](./phase-10e-0-production-launch-plan/monitoring-and-logging.md)
- [production-smoke-test-checklist.md](./phase-10e-0-production-launch-plan/production-smoke-test-checklist.md)
- [go-no-go-checklist.md](./phase-10e-0-production-launch-plan/go-no-go-checklist.md)
- [user-input-required.md](./phase-10e-0-production-launch-plan/user-input-required.md)
- [phase-10e-0-conclusion.md](./phase-10e-0-production-launch-plan/phase-10e-0-conclusion.md)

## Current Phase 10D Status

Phase 10D 已完成：Staging 容器运行 Blocker 修复包。已通过在构建期将 `prisma.config.ts` 和 `init-super-admin.ts` 转译为原生 CommonJS JS 文件，解决了容器内无 `ts-node` 环境下执行 `db:migrate:deploy` 和 `admin:init` 的 Blocker；同时配置了 `tsconfig.build.json` 的 `rootDir` 并清理了缓存文件，使 Nest 构建入口统一标准化为 `dist/main.js`，完全修复了冷启动 Blocker。最后在 Staging 容器编排环境下，100% 成功验证了健康检查、Seed 生产拦截以及 9 步核心业务冒烟测试回归。

Phase 10D includes:

- **NestJS 构建入口修复**: 添加 `"rootDir": "src"` 与 `exclude`，结合 Dockerfile 的 Builder 清理，使 NestJS 主程序入口统一稳定输出为 `dist/main.js`。
- **Prisma/AdminInit 预编译**: 采用 CommonJS `export =` 规避 `__esModule` 校验错误，将配置文件与初始化脚本在 Docker Builder 阶段预编译为 JS 格式， Runner 阶段直接以 Node.js 运行。
- **健康检查与回归拦截**: 验证了 Staging 容器冷启动、容器内 `db:migrate:deploy`、`admin:init`（首次/幂等/强制覆盖）及 `db:seed` 生产环境硬拦截。
- **9 步业务回归测试**: 自动化跑通超管登录、创建草稿、QC、发布、检索、修改、复核、下线全生命周期业务闭环。

Implementation documents:

- [README.md](./phase-10d-staging-container-blockers-fix/README.md)
- [root-cause-analysis.md](./phase-10d-staging-container-blockers-fix/root-cause-analysis.md)
- [api-startup-path-fix.md](./phase-10d-staging-container-blockers-fix/api-startup-path-fix.md)
- [container-migration-deploy-fix.md](./phase-10d-staging-container-blockers-fix/container-migration-deploy-fix.md)
- [container-admin-init-fix.md](./phase-10d-staging-container-blockers-fix/container-admin-init-fix.md)
- [docker-compose-runtime-validation.md](./phase-10d-staging-container-blockers-fix/docker-compose-runtime-validation.md)
- [business-smoke-regression-report.md](./phase-10d-staging-container-blockers-fix/business-smoke-regression-report.md)
- [blockers-and-risks.md](./phase-10d-staging-container-blockers-fix/blockers-and-risks.md)
- [phase-10d-conclusion.md](./phase-10d-staging-container-blockers-fix/phase-10d-conclusion.md)

## Current Phase 10C Status

Phase 10C 部分完成 / 未通过：Staging 部署演练与上线前 Smoke Test。本次演练成功完成了镜像构建、隔离网络编排拉起，且全面跑通并成功验证了所有 9 个业务冒烟用例（100%成功），但由于容器内缺乏 ts-node 以及 NestJS 编译入口路径偏差暴露出 2 个关键上线阻碍点（Blocker），故总体判定为“部分完成 / 未通过”。

Phase 10C includes:

- **镜像与编排拉起**: 成功通过 Docker 多阶段构建生成 API (1.02GB) 与 Web (1.89GB) 镜像，以独立项目 `runtoai-phase10c` 配合隔离端口的 PG/Redis/Typesense 容器启动。
- **业务生命周期冒烟**: 100% 成功通过端到端自动化测试脚本，涵盖超管登录、草稿创建、发布 QC 校验、发布上线、Typesense 搜索同步、已发布修改、主管复核、产品下架及索引清理。
- **阻碍点 1 (Blocker)**: 容器内因只包含生产依赖，缺乏 `ts-node` 环境，直接导致无法在其内运行 `db:migrate:deploy` 以及管理员初始化命令。
- **阻碍点 2 (Blocker)**: NestJS 打包入口由于 root 级 `prisma.config.ts` 的编译干扰，生成在 `dist/src/main.js` 而不是 `dist/main.js`，引发容器默认启动失败。

Implementation documents:

- [README.md](./phase-10c-staging-deployment-smoke-test/README.md)
- [staging-env-preparation.md](./phase-10c-staging-deployment-smoke-test/staging-env-preparation.md)
- [image-build-report.md](./phase-10c-staging-deployment-smoke-test/image-build-report.md)
- [docker-compose-drill-report.md](./phase-10c-staging-deployment-smoke-test/docker-compose-drill-report.md)
- [migration-deploy-report.md](./phase-10c-staging-deployment-smoke-test/migration-deploy-report.md)
- [admin-init-report.md](./phase-10c-staging-deployment-smoke-test/admin-init-report.md)
- [seed-production-guard-report.md](./phase-10c-staging-deployment-smoke-test/seed-production-guard-report.md)
- [api-web-health-report.md](./phase-10c-staging-deployment-smoke-test/api-web-health-report.md)
- [business-smoke-test-report.md](./phase-10c-staging-deployment-smoke-test/business-smoke-test-report.md)
- [logs-and-failures-report.md](./phase-10c-staging-deployment-smoke-test/logs-and-failures-report.md)
- [blockers-and-risks.md](./phase-10c-staging-deployment-smoke-test/blockers-and-risks.md)
- [phase-10c-conclusion.md](./phase-10c-staging-deployment-smoke-test/phase-10c-conclusion.md)

## Current Phase 10B Status

Phase 10B includes:

- Blocker 1 修复: 新增 NestJS API Dockerfile, Next.js Web Dockerfile, .dockerignore 及生产 docker-compose.prod.example.yml 编排配置。多阶段编译测试真实通过。
- Blocker 2 修复: 新增 package.json 生产部署脚本 "db:migrate:deploy" 代理 "prisma migrate deploy" 防止破坏性重置。
- Blocker 3 修复: 编写超级管理员账号初始化脚本 "admin:init" (方案 A)，采用 bcryptjs 哈希与环境变量，确保生产密码不硬编码。
- 生产 Seeding 禁用: 在 seed.ts 顶部针对 NODE_ENV=production 硬编码抛错拦截，防止生产数据被覆盖。
- 代码走查与回归: ESLint 100% 成功，单元及 E2E 回归测试（共 188 个用例）全部通过。

Implementation documents:

- `docs/current/phase-10b-production-blockers-fix/README.md`
- `docs/current/phase-10b-production-blockers-fix/docker-production-build-notes.md`
- `docs/current/phase-10b-production-blockers-fix/migration-deploy-script-notes.md`
- `docs/current/phase-10b-production-blockers-fix/super-admin-init-notes.md`
- `docs/current/phase-10b-production-blockers-fix/env-example-update-notes.md`
- `docs/current/phase-10b-production-blockers-fix/validation-report.md`
- `docs/current/phase-10b-production-blockers-fix/phase-10b-conclusion.md`

Phase 10A 已完成：生产上线前准备与部署验收审计。本阶段只做审计与文档，不真正部署生产环境，不改代码、不改 API、不改数据库、不写 migration、不进入 Phase 10B。

Phase 10A includes:

- 审计目标：在不连接真实生产库、不进行物理上线的前提下，审计当前 main 分支各项服务配置、数据库迁移和鉴权安全的就绪度。
- 审计范围：环境变量矩阵、Docker/依赖容器持久化及健康度、Prisma migration上线安全性、Typesense数据恢复与对账机制、后台三级管理员角色控制与密码安全防范、标准部署Runbook操作手册、冒烟测试清单及灾备回滚预案。
- 主要结论：部分就绪，发现了 3 个关键的 Blocker 级别缺口（硬编码超管密码与 seed 数据清除风险、缺失 package.json 生产迁移 DDL 命令、缺少 API/Web 的 Dockerfile 配置）。
- 数量统计：发现 **3 个** Blocker 上线阻碍，**3 个** Non-blocking Risk 非阻塞风险，**1 个** Future Improvement 远期改进。
- 下一步建议：强烈建议启动 Phase 10B（实施修复阶段），修补上述 3 个 Blocker 问题后再行 Staging 灰度部署。

Implementation documents:

- `docs/current/phase-10a-production-readiness-audit/README.md`
- `docs/current/phase-10a-production-readiness-audit/environment-variables-audit.md`
- `docs/current/phase-10a-production-readiness-audit/docker-and-services-audit.md`
- `docs/current/phase-10a-production-readiness-audit/database-migration-readiness.md`
- `docs/current/phase-10a-production-readiness-audit/typesense-search-readiness.md`
- `docs/current/phase-10a-production-readiness-audit/admin-auth-readiness.md`
- `docs/current/phase-10a-production-readiness-audit/deployment-runbook-draft.md`
- `docs/current/phase-10a-production-readiness-audit/smoke-test-checklist.md`
- `docs/current/phase-10a-production-readiness-audit/backup-and-rollback-plan.md`
- `docs/current/phase-10a-production-readiness-audit/security-readiness-checklist.md`
- `docs/current/phase-10a-production-readiness-audit/blockers-and-risks.md`
- `docs/current/phase-10a-production-readiness-audit/phase-10a-conclusion.md`

## Current Phase 9B-Total-Acceptance Status

Phase 9B-Total-Acceptance 已完成：Phase 9B 发布 / 下架 / 已发布编辑复核 / 搜索同步 / migration / 权限 / 文档一致性总验收。本阶段只做验收与文档报告，不改代码、不改 API、不改数据库、不写 migration、不进入 Phase 9B8B。

Phase 9B-Total-Acceptance includes:

- 总验收目标：对 Phase 9B6 到 Phase 9B8A.5 期间开发的所有功能模块进行整体审计和主干健康检查。
- 验收范围：手动发布/下架闭环、编辑自动打标、主管复核机制、只读 QC 绕过校验、Typesense 同步与可观测性、Prisma 模式及迁移安全性、角色权限隔离与拦截机制、全量设计与 SOP 文档一致性。
- 验收结果：**通过**。全套 188 个单元与 E2E 测试 100% 成功，系统编译与类型检查全数通过，状态机流转正确无误。
- 建议：建议合并本 PR 并标记 Phase 9B 整体完成。对于下一阶段 (Phase 9B8B) 是否进入，应由人工进行成本及运营痛点评估，不建议直接或自动进入。

Implementation documents:

- `docs/current/phase-9b-total-acceptance-health-check/README.md`
- `docs/current/phase-9b-total-acceptance-health-check/main-health-check-report.md`
- `docs/current/phase-9b-total-acceptance-health-check/publish-unpublish-flow-report.md`
- `docs/current/phase-9b-total-acceptance-health-check/published-edit-review-flow-report.md`
- `docs/current/phase-9b-total-acceptance-health-check/search-sync-observability-report.md`
- `docs/current/phase-9b-total-acceptance-health-check/database-migration-health-report.md`
- `docs/current/phase-9b-total-acceptance-health-check/permissions-boundary-report.md`
- `docs/current/phase-9b-total-acceptance-health-check/docs-consistency-report.md`
- `docs/current/phase-9b-total-acceptance-health-check/risk-and-next-step-recommendation.md`
- `docs/current/phase-9b-total-acceptance-health-check/phase-9b-total-acceptance-conclusion.md`

## Current Phase 9B8A.5 Status

Phase 9B8A.5 已完成：published edit review 验收与操作手册补齐。本阶段仅做文档，不改代码、不改 API、不改数据库、不写 migration、不进入 Worker/BullMQ、不做自动采集、不做自动发布。

Phase 9B8A.5 includes:

- 已补齐管理员操作手册 (admin-operation-guide.md)。
- 已补齐验收清单 (acceptance-checklist.md)。
- 已补齐回归清单 (regression-checklist.md)。
- 已补齐 migration 上线注意事项 (migration-rollout-notes.md)。
- 已补齐故障处理说明 (failure-handling-guide.md)。
- 本阶段只做文档。

Implementation documents:

- `docs/current/phase-9b8a-5-published-edit-review-sop/README.md`
- `docs/current/phase-9b8a-5-published-edit-review-sop/admin-operation-guide.md`
- `docs/current/phase-9b8a-5-published-edit-review-sop/acceptance-checklist.md`
- `docs/current/phase-9b8a-5-published-edit-review-sop/regression-checklist.md`
- `docs/current/phase-9b8a-5-published-edit-review-sop/migration-rollout-notes.md`
- `docs/current/phase-9b8a-5-published-edit-review-sop/failure-handling-guide.md`
- `docs/current/phase-9b8a-5-published-edit-review-sop/phase-9b8a-5-conclusion.md`

## Current Phase 9B8A Status

Phase 9B8A 已完成：最小 published edit review 标记实现。新增 Tool.reviewRequired / lastEditedAfterPublishAt / lastReviewedAt，published Tool 编辑后自动标记待复核，admin/super_admin 可 mark-reviewed。本阶段不做 revision/versioning/Worker/BullMQ/自动采集/自动发布/自动下线。

Phase 9B8A includes:

- 修改 Prisma schema 并在 Tool 模型中新增 `reviewRequired` / `lastEditedAfterPublishAt` / `lastReviewedAt` 字段。
- 运行并应用了 Prisma 数据库迁移。
- 实现 `PATCH /api/admin/tools/:id` 对已发布工具变动的自动检测与打标，并在同一事务中写入 `edit_tool_published` 审计日志。
- 实现 `POST /api/admin/tools/:id/mark-reviewed` 复核接口，允许 admin / super_admin 清除待复核标记并写入 `review_tool_edit` 审计日志。
- 对 manual publish/unpublish 操作生命周期进行状态清理。
- 兼容只读 QC 逻辑，允许已发布工具运行日常 QC。
- 前端集成新增的 `ManualReviewPanel` 组件，包含黄色警示横幅和基于角色权限的交互。
- 补全单元测试与 E2E 测试，覆盖全部新增业务路径。

Implementation documents:

- `docs/current/phase-9b8a-published-edit-review-implementation/README.md`
- `docs/current/phase-9b8a-published-edit-review-implementation/implementation-notes.md`
- `docs/current/phase-9b8a-published-edit-review-implementation/test-report.md`
- `docs/current/phase-9b8a-published-edit-review-implementation/manual-verification-guide.md`
- `docs/current/phase-9b8a-published-edit-review-implementation/phase-9b8a-conclusion.md`

## Current Phase 9B8A-Decision Status

Phase 9B8A-Decision 已完成：published edit review 字段 / migration 方案选择。本阶段仅做决策文档，不改代码、不改 API、不改数据库、不写 migration、不进入 Worker/BullMQ、不做自动采集、不做自动发布。

Phase 9B8A-Decision includes:

- 已比较并深入论证 AdminLog 动态日志聚合方案的优缺点（option-a-adminlog-aggregation.md）。
- 已详细规划 3 个最小数据库字段的语义与操作生命周期更新逻辑（option-b-minimal-fields.md）。
- 已输出多维度对比矩阵，指明两套设计在实现难度、查询性能、测试保障与长期演进等层面的差异（comparison-matrix.md）。
- 给出明确的架构设计决策推荐，推荐采用最小字段方案（recommended-decision.md）。
- 遵循标准格式编写了 proposed ADR（phase-9b8a-decision-adr.md）。
- 划定了下一步（Phase 9B8A 落地实现）的最小开发范围与开发红线限制（next-implementation-scope.md）。
- 明确本阶段只做决策，不提交任何业务或 Schema 代码（phase-9b8a-decision-conclusion.md）。

Implementation documents:

- `docs/current/phase-9b8a-published-edit-review-decision/README.md`
- `docs/current/phase-9b8a-published-edit-review-decision/option-a-adminlog-aggregation.md`
- `docs/current/phase-9b8a-published-edit-review-decision/option-b-minimal-fields.md`
- `docs/current/phase-9b8a-published-edit-review-decision/comparison-matrix.md`
- `docs/current/phase-9b8a-published-edit-review-decision/recommended-decision.md`
- `docs/current/phase-9b8a-published-edit-review-decision/phase-9b8a-decision-adr.md`
- `docs/current/phase-9b8a-published-edit-review-decision/next-implementation-scope.md`
- `docs/current/phase-9b8a-published-edit-review-decision/phase-9b8a-decision-conclusion.md`

## Current Phase 9B8 Status

Phase 9B8 已完成设计：已发布工具编辑后的 QC / 再审核机制设计。本阶段仅做设计，不改代码、不改 API、不改数据库、不进入 Worker/BullMQ、不做自动采集、不做自动发布。

Phase 9B8 includes:

- 已审计 published Tool 当前编辑行为与缺陷（current-behavior-audit.md）。
- 已分析管理员直接编辑已发布工具的 12 项质量与安全风险（risk-analysis.md）。
- 已设计并对比 A/B/C 三种状态流转方案的优劣（state-flow-options.md）。
- 已规划短期、中期与长期的演进路线，推荐在中期引入最小标记字段，长期做版本草稿隔离（recommended-design.md）。
- 已起草未来的后端 API 接口规范与角色权限矩阵（api-design-draft.md）。
- 已起草管理后台前端交互原型与警示通知规范（admin-ui-flow-draft.md）。
- 已整理未来实现时的验收标准与测试回归保障（acceptance-criteria.md）。
- 明确本阶段只做设计，不写入任何业务或数据库代码（phase-9b8-conclusion.md）。

Implementation documents:

- `docs/current/phase-9b8-published-edit-review-design/README.md`
- `docs/current/phase-9b8-published-edit-review-design/current-behavior-audit.md`
- `docs/current/phase-9b8-published-edit-review-design/risk-analysis.md`
- `docs/current/phase-9b8-published-edit-review-design/state-flow-options.md`
- `docs/current/phase-9b8-published-edit-review-design/recommended-design.md`
- `docs/current/phase-9b8-published-edit-review-design/api-design-draft.md`
- `docs/current/phase-9b8-published-edit-review-design/admin-ui-flow-draft.md`
- `docs/current/phase-9b8-published-edit-review-design/acceptance-criteria.md`
- `docs/current/phase-9b8-published-edit-review-design/phase-9b8-conclusion.md`

## Current Phase 9B7.5 Status

Phase 9B7.5 已完成：发布 / 下架闭环验收清单与管理员操作手册。本阶段仅做文档，不改代码、不改 API、不改数据库、不进入 Worker/BullMQ、不做自动采集、不做自动发布。

Phase 9B7.5 includes:

- 已整理 publish / unpublish 操作手册（admin-operation-guide.md）。
- 已整理 acceptance checklist（acceptance-checklist.md）。
- 已整理 regression checklist（regression-checklist.md）。
- 已整理 failure handling guide（failure-handling-guide.md）。
- 当前发布闭环为 draft -> published -> archived。
- 本阶段不进入 9B8。

Phase 9B7.5 explicitly does not implement any code changes, API changes, database changes, migrations, Worker/BullMQ/QueueModule, automatic crawling, AI calls, automatic publish, bulk publish, bulk unpublish, automatic retry, scheduled reindex, or Phase 9B8.

Implementation documents:

- `docs/current/phase-9b7-5-publish-unpublish-sop/README.md`
- `docs/current/phase-9b7-5-publish-unpublish-sop/admin-operation-guide.md`
- `docs/current/phase-9b7-5-publish-unpublish-sop/acceptance-checklist.md`
- `docs/current/phase-9b7-5-publish-unpublish-sop/regression-checklist.md`
- `docs/current/phase-9b7-5-publish-unpublish-sop/failure-handling-guide.md`
- `docs/current/phase-9b7-5-publish-unpublish-sop/phase-9b7-5-conclusion.md`

## Active Roadmap

1. Later Phase 9: Worker / BullMQ / crawling system only after the minimal review loop is proven (Not yet entered)

## Current Phase 9B7A Status

Phase 9B7A 已完成（含补修复）：实现最小人工 Tool 下架 API（POST /api/admin/tools/:id/unpublish），super_admin only、confirm=true、reviewNotes 必填、published→archived、publishedAt=null、AdminLog、搜索同步 remove。封堵普通 PATCH 把 published Tool 改成 archived/draft/rejected/pending_review。publish/unpublish response 新增 searchSyncStatus 可观测性。补修复：searchSyncStatus 真实反映 Typesense upsert/delete 成功或失败（strict 方法不吞错），AdminLog metadata 持久记录 searchSyncStatus（方案 A），搜索失败不回滚 Tool 状态。前端新增 ManualUnpublishPanel。该阶段不做自动下架/批量下架/自动发布/Worker/BullMQ/定时 reindex/外部通知。

Phase 9B7A includes:

- `POST /api/admin/tools/:id/unpublish` for manual unpublish only.
- Server-side `super_admin` role enforcement.
- Required `{ confirm: true }` secondary confirmation.
- Required `reviewNotes` explaining the unpublish reason.
- Only `published` tools can be unpublished (others return 409).
- Transaction that updates `Tool.status=archived`, `Tool.publishedAt=null`, and writes `AdminLog(action=unpublish_tool)`.
- Search index sync (remove) after transaction, with `searchSyncStatus` in response.
- PATCH bypass prevention: published tools cannot change status through `PATCH /api/admin/tools/:id` (must use `/unpublish`).
- `syncSearchIndex` returns `{ status: 'synced' | 'failed', errorMessage? }` for observability.
- `publish` and `unpublish` responses include `searchSyncStatus` and optional `searchSyncError`.
- Frontend `ManualUnpublishPanel` component, shown only for published tools, gated by super_admin role, requires review notes + secondary confirmation.
- 补修复：SearchSyncService.syncToolStrict() / removeToolStrict() 不吞错，Typesense upsert/delete 失败时向上抛错；ToolsService.syncSearchIndex() 改用 strict 路径，真实感知同步成功或失败。
- 补修复：extractSearchSyncErrorMessage() 处理 Typesense 客户端 ECONNREFUSED 错误（message 为空但 code 非空），保证 searchSyncError 不为空字符串。
- 补修复：publish_tool / unpublish_tool AdminLog metadata 持久记录 searchSyncStatus（pending → synced / failed）和可选 searchSyncError（方案 A：事务内创建 AdminLog 时写 pending，事务外完成搜索同步后 update 同一条 AdminLog）。
- 补修复：搜索同步失败时 Tool 状态不回滚（publish 仍为 published，unpublish 仍为 archived），response 与 AdminLog 中的 sync status 一致。
- 补修复：新增 6 项 unit tests + 5 项 e2e tests 覆盖 sync failed/synced 路径；真实 DB / Typesense 验证 Scenario A（正常）6 项 + Scenario B（不可用）7 项全部通过。
- 当前测试总数：84 unit tests + 90 e2e tests 全部通过。

Phase 9B7A explicitly does not implement automatic unpublish, bulk unpublish, scheduled unpublish, automatic publish, Worker/BullMQ/QueueModule, automatic crawling, AI calls, new migrations, new database tables, re-publish after edit, scheduled reindex, automatic retry, external notifications, or sitemap active push.

Implementation documents:

- `docs/current/phase-9b7a-unpublish-sync-observability/README.md`
- `docs/current/phase-9b7a-unpublish-sync-observability/implementation-notes.md`
- `docs/current/phase-9b7a-unpublish-sync-observability/manual-unpublish-guide.md`
- `docs/current/phase-9b7a-unpublish-sync-observability/test-report.md`

## Current Phase 9B6 Status

Phase 9B6 已完成（含补修复）：实现最小人工 Tool 发布 API，要求 super_admin、publish QC 无 blocker、二次确认、warning 需备注，并写入 AdminLog。补修复封堵普通 create/update Tool 接口绕过专用 publish API 直接发布 Tool 的路径，前端 ToolForm 移除 published 下拉选项。该阶段不做自动发布、不做批量发布、不做 Worker/BullMQ、不自动采集。

Phase 9B6 includes:

- `POST /api/admin/tools/:id/publish` for manual publish only.
- Server-side `super_admin` role enforcement.
- Required `{ confirm: true }` secondary confirmation.
- Reuse of Phase 9B4 publish QC before any write.
- Blockers prevent publishing.
- Warnings require `reviewNotes`.
- A transaction that only updates `Tool.status`, `Tool.publishedAt`, and writes `AdminLog`.
- Minimal admin edit page publish panel gated by role, status, blockers, and warnings.
- Unit and e2e tests for auth, role, QC gate, repeat publish, AdminLog, and no relation writes.
- 补修复：`createAdminTool` 拒绝 `status=published`；`updateAdminTool` 拒绝非 published Tool 改成 published（已 published Tool 可编辑内容但不重新发布）；普通 PATCH 不写 `publishedAt`、不写 AdminLog。
- 补修复：前端 ToolForm 状态下拉移除 `published` 选项，已发布工具显示只读提示。
- 补修复：新增 11 项 unit tests + 10 项 e2e tests 覆盖 bypass prevention。

Phase 9B6 explicitly does not implement automatic publish, bulk publish, scheduled publish, Worker/BullMQ/QueueModule, automatic crawling, AI calls, recrawling, new tables, migrations, new Tool draft creation, ToolContent/ToolFaq/SeoMeta mutation during publish, or automatic Category/Tag creation.

Implementation documents:

- `docs/current/phase-9b6-manual-tool-publish/README.md`
- `docs/current/phase-9b6-manual-tool-publish/implementation-notes.md`
- `docs/current/phase-9b6-manual-tool-publish/manual-publish-guide.md`
- `docs/current/phase-9b6-manual-tool-publish/test-report.md`

## Current Phase 9B6.5 Status

Phase 9B6.5 已完成设计：审计 Tool 发布后的前台可见性、搜索索引、Sitemap、llms.txt、GEO、缓存、AdminLog、失败补偿和后续同步策略。本阶段仅做设计，不改代码、不改 API、不改数据库、不进入 Worker/BullMQ、不做自动采集。

Phase 9B6.5 only adds design documents. It does not modify code, APIs, database schemas, migrations, Tool publish logic, search sync code, sitemap code, llms code, or frontend functionality. It does not implement Worker/BullMQ/QueueModule, automatic crawling, AI calls, or automatic collection.

Design documents:

- `docs/current/phase-9b6-5-post-publish-impact-design/README.md`
- `docs/current/phase-9b6-5-post-publish-impact-design/current-behavior-audit.md`
- `docs/current/phase-9b6-5-post-publish-impact-design/post-publish-impact-map.md`
- `docs/current/phase-9b6-5-post-publish-impact-design/sync-gap-analysis.md`
- `docs/current/phase-9b6-5-post-publish-impact-design/next-phase-recommendation.md`
- `docs/current/phase-9b6-5-post-publish-impact-design/phase-9b6-5-conclusion.md`

## Current Phase 9B5 Status

Phase 9B5 已完成设计：明确 Tool 草稿在 publish QC 无 blocker 后，仍需经人工二次确认与权限校验才可发布；所有发布动作必须审计。该阶段仅做设计，未开发发布 API，未改变 Tool.status，未自动发布。

Phase 9B5 only adds design documents. It does not implement `POST /api/admin/tools/:id/publish`, does not change any Tool to `published`, does not create AdminLog records, does not write migrations, does not modify `ToolStatus`, does not call AI, does not crawl pages, and does not implement Worker/BullMQ or automatic collection.

Design documents:

- `docs/current/phase-9b5-manual-tool-publish-design/README.md`
- `docs/current/phase-9b5-manual-tool-publish-design/manual-publish-flow.md`
- `docs/current/phase-9b5-manual-tool-publish-design/publish-gate-rules.md`
- `docs/current/phase-9b5-manual-tool-publish-design/api-design.md`
- `docs/current/phase-9b5-manual-tool-publish-design/permission-audit-spec.md`
- `docs/current/phase-9b5-manual-tool-publish-design/rollback-unpublish-design.md`
- `docs/current/phase-9b5-manual-tool-publish-design/frontend-ui-design.md`
- `docs/current/phase-9b5-manual-tool-publish-design/phase-9b5-conclusion.md`

## Current Phase 9B4 Status

Phase 9B4 已完成：实现 Tool 草稿发布前只读 QC 检查，后台可查看 blockers / warnings / passed checks。该阶段不发布 Tool、不开发发布 API、不改变 Tool.status、不做 Worker/BullMQ、不自动采集。

Phase 9B4 adds a readonly admin API and UI panel only. It does not implement publish APIs, does not add `ready_to_publish`, does not modify `ToolStatus`, does not write migrations, does not create or update Tool records, does not write ToolContent/ToolFaq/SeoMeta, does not call AI, does not crawl pages, and does not implement Worker/BullMQ or automatic collection.

Implementation documents:

- `docs/current/phase-9b4-tool-publish-qc-readonly/README.md`
- `docs/current/phase-9b4-tool-publish-qc-readonly/implementation-notes.md`
- `docs/current/phase-9b4-tool-publish-qc-readonly/qc-rules.md`
- `docs/current/phase-9b4-tool-publish-qc-readonly/test-report.md`

## Current Phase 9B3 Status

Phase 9B3 已完成设计：明确 AI Draft 生成的 Tool 草稿在发布前必须经过 pricing / category / tag / FAQ / SEO / riskFlags / duplicate 等人工 QC，不允许自动发布。后续如实现，应先做最小人工发布前检查，不做自动发布。

Phase 9B3 only adds design documents. It does not publish Tools, does not develop publish APIs, does not change `Tool.status` to `published`, does not create Tool records, does not create Tool drafts, does not write migrations, does not call AI, does not crawl pages, and does not implement Worker/BullMQ or automatic collection.

Design documents:

- `docs/current/phase-9b3-tool-draft-publish-qc-design/README.md`
- `docs/current/phase-9b3-tool-draft-publish-qc-design/publish-qc-checklist.md`
- `docs/current/phase-9b3-tool-draft-publish-qc-design/draft-readiness-rules.md`
- `docs/current/phase-9b3-tool-draft-publish-qc-design/field-risk-rules.md`
- `docs/current/phase-9b3-tool-draft-publish-qc-design/admin-publish-flow-design.md`
- `docs/current/phase-9b3-tool-draft-publish-qc-design/api-design.md`
- `docs/current/phase-9b3-tool-draft-publish-qc-design/permission-audit-spec.md`
- `docs/current/phase-9b3-tool-draft-publish-qc-design/phase-9b3-conclusion.md`

## Current Phase 9B2 Status

Phase 9B2 已完成：实现 AI Draft 人工确认后保存为 Tool 草稿，包含字段映射、分类/标签人工确认、pricing 人工确认、FAQ 默认不自动写入、幂等保护和后台操作入口。该阶段不自动发布、不做 Worker/BullMQ、不自动采集。

Phase 9B2 includes:

- `AiExtractionDraftStatus` enum adds `approved_as_tool_draft`.
- `AiExtractionDraft` model adds `approvedToolId`, `approvedById`, `approvedAt`.
- Migration `20260618152732_add_approved_fields_to_ai_drafts`.
- `POST /api/admin/ai-drafts/:id/approve-as-tool-draft` API with transaction, idempotency, and role guard.
- Field mapping from `aiResult` to `Tool` (status=draft) / `ToolContent` / `SeoMeta` / `ToolFaq`.
- Category and tag must be confirmed manually from existing records.
- Pricing must be confirmed manually, defaults to `unknown`.
- FAQ defaults to not written, only confirmed FAQs are written.
- Admin detail page UI with category selector, tag multi-select, pricing confirmation, FAQ checkboxes.
- Unit tests and e2e tests covering success, conflict, invalid status, invalid categoryId/tagIds, and auth.

Phase 9B2 explicitly does not create published Tools, does not auto-publish, does not create Categories, does not create Tags, does not write all FAQs, does not implement Worker/BullMQ, does not call AI, does not crawl pages, and does not run automatic collection.

Design documents:

- `docs/current/phase-9b2-ai-draft-to-tool-draft/README.md`
- `docs/current/phase-9b2-ai-draft-to-tool-draft/implementation-notes.md`
- `docs/current/phase-9b2-ai-draft-to-tool-draft/manual-approval-guide.md`
- `docs/current/phase-9b2-ai-draft-to-tool-draft/test-report.md`

## Current Phase 9A Status

Phase 9A 已完成设计：明确 AI 提取结果应先进入人工审核草稿队列，pricing / FAQ / category / tag 必须人工确认，不自动发布。建议后续进入 Phase 9B：AI Draft Review Minimal Implementation，而不是直接开发完整 Worker / BullMQ 自动采集系统。

Phase 9A 只完成设计文档，没有写数据库 migration、没有新增正式数据表、没有创建 Tool、没有开发后台页面、没有开发 Worker/BullMQ、没有自动采集、没有自动发布。

Design documents:

- `docs/current/phase-9a-ai-draft-review-design/README.md`
- `docs/current/phase-9a-ai-draft-review-design/data-flow.md`
- `docs/current/phase-9a-ai-draft-review-design/data-model-options.md`
- `docs/current/phase-9a-ai-draft-review-design/field-mapping-spec.md`
- `docs/current/phase-9a-ai-draft-review-design/review-state-machine.md`
- `docs/current/phase-9a-ai-draft-review-design/admin-ui-spec.md`
- `docs/current/phase-9a-ai-draft-review-design/api-design.md`
- `docs/current/phase-9a-ai-draft-review-design/permission-audit-spec.md`
- `docs/current/phase-9a-ai-draft-review-design/risk-control-spec.md`
- `docs/current/phase-9a-ai-draft-review-design/phase-9a-conclusion.md`

## Current Phase 8C Status

Phase 8C 已完成人工审核成本 POC。基于 5 个样本的 POC 估算，AI 提取结果可能将单工具人工整理时间从约 25 分钟降低到约 6 分钟，约节省 70%~80% 的录入整理时间；该结论仍需更多样本和真实运营流程验证。建议进入 Phase 9A：AI 提取结果草稿化与人工审核队列设计。Phase 9A 不应直接开发完整 Worker / BullMQ / 自动采集系统，应优先设计 ToolSubmission 草稿承接、字段映射、分类标签人工确认、审核状态流转和最小后台审核入口。


Current completed Phase 8B work:

- Zod schema for structured AI extraction output.
- Prompt template with strict anti-fabrication rules.
- OpenAI-compatible AI client.
- Dry-run path with mock data validation.
- First live run using a real model against Claude, Cursor, and ElevenLabs.
- Prompt/evaluator calibration and Round 2 live run.
- AI input builder with lowInfoMode and Round 3 live run.
- Draft PR #4 remains open and must stay Draft until quality is reviewed.

Current Phase 8B limitations:

- AI results must not be written into the database.
- AI results must not create Tool drafts automatically.
- AI results must not be published automatically.
- Prompt, raw AI response, raw input text, third-party long-form website text, `.env`, and API keys must not be committed.

## Completed Stages & Features

### Phase 8A: Crawler Tool Evaluation & Scraping POC

- Evaluated mature crawlers and selected a local POC stack based on Crawlee, Cheerio, Mozilla Readability, and Playwright fallback.
- Implemented URL safety checks, SSRF protections, fetch timeout, and response size limits.
- Ran a 20-site local crawl POC and produced summaries.
- Raw scraped third-party website text and HTML are ignored by Git.

### Phase 7: User Submissions V0

- Added `ToolSubmissionStatus` and `ToolSubmission`.
- Added public submission API and admin review/conversion APIs.
- Built `/submit`, `/admin/submissions`, and `/admin/submissions/[id]`.

### Phase 6: GEO Pages V0 & llms.txt

- Added GEO page models and APIs.
- Built public GEO directory/detail pages and admin GEO management pages.
- Exposed `/llms.txt`, `/llms-full.txt`, and GEO sitemap support.

### Phase 5: Typesense Search, Sitemap & Robots, and Homepage Optimization

- Added Typesense search integration.
- Added robots and sitemap generation.
- Improved homepage search and scenario navigation.

## Source Of Truth

Historical DOCX files remain useful as reference material, but future development should prioritize `docs/current` and the actual codebase state. When older documents conflict with implementation reality, update this folder first and then adjust the code deliberately.

## Project Knowledge Base

完整项目知识库已整理到 `docs/knowledge-base/`。当前开发仍以 `docs/current/README.md` 和最新 phase 文档为第一优先级；knowledge-base 用于理解产品、架构、采集、SEO/GEO、后台和运维等长期上下文。
