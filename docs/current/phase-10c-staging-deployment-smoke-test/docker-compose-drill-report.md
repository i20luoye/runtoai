# Docker Compose 演练运行报告

本报告记录了在 Staging 环境中，基于容器化服务编排的启动和健康校验。

## 编排启动与检测

### 1. 运行命令
```bash
docker compose -p runtoai-phase10c -f tmp/phase-10c/docker-compose.prod.staging.yml up -d
```

### 2. 运行状态列表
在服务完全拉起后，运行 `docker ps` 检测各服务存活状态与宿主机映射端口：

| 容器名称 | 基础镜像 | 映射端口 | 容器状态 | 健康检测 (Healthcheck) |
| :--- | :--- | :--- | :--- | :--- |
| `runtoai-prod-postgres` | `postgres:16` | `5434 -> 5432` | `Up` | `healthy` (pg_isready) |
| `runtoai-prod-redis` | `redis:7` | `6380 -> 6379` | `Up` | `healthy` (redis-cli ping) |
| `runtoai-prod-typesense` | `typesense/typesense:30.1` | `9208 -> 8108` | `Up` | `healthy` (tcp port check) |
| `runtoai-prod-api` | `runtoai-api:phase10c-test` | `3001 -> 3001` | `Up` | `Up` (NestJS runner) |
| `runtoai-prod-web` | `runtoai-web:phase10c-test` | `3000 -> 3000` | `Up` | `Up` (Next.js runner) |

---

## 编排特征与优化细节

1. **健康检查依赖机制 (`depends_on` with `service_healthy`)**:
   - `api` 容器在启动时依赖 `postgres`、`redis`、`typesense` 的健康状态。
   - 依赖项工作良好，API 直至第三方服务全部显示 `healthy` 后才被启动，确保连接建立时不会因为延迟响应而发生崩溃重启（CrashLoopBackOff）。
2. **命令重写 (Command Override)**:
   - 由于 NestJS 编译打包后的路径偏斜，`api` 容器重写了启动命令为 `["node", "apps/api/dist/src/main.js"]`，以确保主进程能够正常加载入口。
3. **数据持久化**:
   - 分配了 3 个命名存储卷（`postgres_prod_data`、`redis_prod_data`、`typesense_prod_data`），并在 `docker compose down -v` 时安全移除以防止污染下一次演练。
