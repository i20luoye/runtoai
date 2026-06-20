# 阻碍点与非阻塞风险清单

---

## 1. Blocker 状况反馈

### Phase 10C 遗留的 2 个 Blocker
1. **NestJS 编译入口路径偏斜**: **已修复**。通过在 `tsconfig.build.json` 中配置 `"rootDir": "src"` 并排除外部 TS 文件，使 Nest 构建结果一致规范为 `dist/main.js`。
2. **生产容器缺失 ts-node 导致迁移及超管初始化失败**: **已修复**。采用方案 A，在 Builder 阶段将 `prisma.config.ts` 和 `init-super-admin.ts` 编译为原生 JS 文件，在 Runner 阶段仅拷贝生成的 JS 文件，从而在无需 `ts-node` 的纯 JS 生产容器环境下顺利执行 `db:migrate:deploy` 和 `admin:init`。

### 结论
**当前 Blocker 数量为：0**。

---

## 2. 非阻塞性潜在风险清单与建议

| 编号 | 风险描述 | 级别 | 建议 / 应对策略 |
| :--- | :--- | :--- | :--- |
| **Risk 1** | **Windows 宿主机端口排除冲突**<br>Windows 系统的 HNS 会周期性预留并排除 `8081 - 8180` 端口范围，导致外部绑定 `8108` 端口拉起 Typesense 失败。 | Low | Staging 环境或 Windows 开发机在遇到端口占用时，可修改宿主机映射端口（如 `8408:8108`）。这完全不会影响容器间的内部网络调用（仍使用容器名及 `8108`）。 |
| **Risk 2** | **宿主机 tsbuildinfo 增量缓存污染**<br>宿主机上生成的 `tsconfig.build.tsbuildinfo` 增量编译信息文件容易通过 `COPY . .` 被拷入镜像，导致编译阶段漏生成部分核心模块编译包。 | Low | 我们已在 Dockerfile 的 Builder 阶段添加了 `RUN rm -rf apps/api/dist apps/api/tsconfig.build.tsbuildinfo` 来强制做零污染的全量纯净编译。 |
| **Risk 3** | **数据库空库初始化**<br>在全新的 Staging 容器化空库上，Typesense 没有建立 `tools` 搜素集合，导致直接进行前台检索会出现 404/503。 | Low | 验证前必须调用 `POST /api/admin/search/reindex-tools`。该动作会一键触发 Typesense 创表与已发布数据全量录入，这在上线 SOP 流程中应予以文档说明。 |
