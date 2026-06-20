# Phase 10D: Staging 容器运行 Blocker 修复包 报告索引

本目录记录了针对 Phase 10C 部署演练中暴露的 2 项容器冷启动与运行期 Blocker 修复的验证过程、配置变更与回归测试报告。

---

## 报告索引

1. **[问题根因分析 (Root Cause Analysis)](./root-cause-analysis.md)** (`root-cause-analysis.md`)  
   深度剖析 NestJS 构建路径嵌套与生产容器缺失 `ts-node` 的底层逻辑。
2. **[API 生产启动入口修复](./api-startup-path-fix.md)** (`api-startup-path-fix.md`)  
   记录通过调整 `tsconfig.build.json` 并添加 `rootDir` 实现 Nest 入口标准输出为 `dist/main.js` 的改动与验证。
3. **[容器内迁移部署修复](./container-migration-deploy-fix.md)** (`container-migration-deploy-fix.md`)  
   记录对 `prisma.config.ts` 使用构建期转译（方案 A）生成干净 JS 文件的修复方案与执行结果。
4. **[容器内超级管理员初始化修复](./container-admin-init-fix.md)** (`container-admin-init-fix.md`)  
   记录对 `admin:init` 构建期转译生成 `init-super-admin.js` 并在生产容器以 JS 运行的修复与兼容性验证。
5. **[Docker Compose 运行验证](./docker-compose-runtime-validation.md)** (`docker-compose-runtime-validation.md`)  
   展示在 Staging 环境中通过编排拉起 API、Web、Postgres、Redis、Typesense 的健康状况。
6. **[业务回归冒烟测试报告](./business-smoke-regression-report.md)** (`business-smoke-regression-report.md`)  
   包含 Staging 环境下 9 步完整业务流（创建、QC、发布、检索、修改、复核、下架）的自动化回归结果。
7. **[阻碍点与风险清单](./blockers-and-risks.md)** (`blockers-and-risks.md`)  
   汇总修复后残余的系统非阻塞风险以及发布评审。
8. **[Phase 10D 验收结论](./phase-10d-conclusion.md)** (`phase-10d-conclusion.md`)  
   给出本阶段的最终部署审计与是否建议进入 Phase 10E 的决策。

---

## 演练环境配置

本次演练所采用的临时 Staging 环境变量只在本地被定义，不写入任何代码与文档中。以下为使用的配置字段说明：

* `POSTGRES_USER`
* `POSTGRES_PASSWORD`
* `POSTGRES_DB`
* `REDIS_PASSWORD`
* `TYPESENSE_API_KEY`
* `ADMIN_JWT_SECRET`
* `ADMIN_JWT_EXPIRES_IN`
* `ADMIN_INITIAL_EMAIL`
* `ADMIN_INITIAL_PASSWORD`
* `ADMIN_INITIAL_NAME`
* `ADMIN_INITIAL_FORCE_RESET`
