# Docker & Services Audit — 容器服务与基础设施审计报告

本报告审计了 RunToAI 当前容器基础设施（`docker-compose.yml`）的配置安全性、数据持久化及与生产就绪的差距。

---

## 一、已有容器服务审计

根目录下的 `docker-compose.yml` 中配置了三个核心的基础依赖容器：

### 1. 关系型数据库 (Postgres)
* **镜像版本**：`postgres:16`
* **端口暴露**：`5433:5432`（宿主机监听端口为 5433，容器内为 5432，防止与宿主机默认 5432 发生端口冲突，设计合理）。
* **数据卷卷名**：`postgres_data` 映射至 `/var/lib/postgresql/data`（已正确挂载 volume，数据可持久化）。
* **健康检查 (Healthcheck)**：配置了 `pg_isready -U runtoai -d runtoai`，间隔 10s，判定合理。
* **安全性评估**：未配置 SSL 传输；默认密码从环境变量获取，如果外部未定义，则自动回退到 `runtoai_password`，**有默认密码风险**。

### 2. 内存数据库 (Redis)
* **镜像版本**：`redis:7`
* **端口暴露**：`6379:6379`
* **数据卷卷名**：`redis_data` 映射至 `/data`
* **服务命令**：`["redis-server", "--appendonly", "yes"]`（开启了 AOF 日志追加，保证了 Redis 挂掉后缓存及队列数据的可恢复性，设计合理）。
* **健康检查**：使用 `redis-cli ping` 进行状态心跳检测。
* **安全性评估**：**未配置连接密码**（缺少 `requirepass`），在公网或跨节点网络暴露时极易被黑客利用，具有中度安全隐患。

### 3. 搜索引擎 (Typesense)
* **镜像版本**：`typesense/typesense:30.1`
* **端口暴露**：`${TYPESENSE_HOST_PORT:-9108}:8108`（宿主机默认监听 9108）。
* **数据卷卷名**：`typesense_data` 映射至 `/data`
* **服务命令**：`["--data-dir", "/data", "--api-key", "runtoai_typesense_key", "--enable-cors"]`
* **健康检查**：使用轻量级的 `</dev/tcp/127.0.0.1/8108` TCP 通信测试检查端口。
* **安全性评估**：默认 API Key 为 `runtoai_typesense_key`，有弱口令风险。

---

## 二、本地服务启动指令

在安装有 Docker Desktop / Docker Engine 的机器上运行：
```bash
# 启动所有本地基础设施依赖
pnpm docker:up   # 实际运行：docker compose up -d

# 查看运行状态与健康度
docker compose ps
```
经运行测试，三个基础设施容器在 10 秒内全部转为 `healthy` 状态，本地容器集成测试表现完美。

---

## 三、生产环境就绪差距与关键缺口

> [!WARNING]
> ### 关键缺口 (Production Readiness Gap) — 上线阻碍 (Blocker)
> 
> * **缺少应用容器化配置 (Missing App Dockerfiles)**：
>   * 目前 `apps/api` 和 `apps/web` 目录下**均不包含任何 Dockerfile** 镜像构建文件。
>   * 根目录下的 `docker-compose.yml` 仅包含了数据库和搜索引擎（Postgres, Redis, Typesense），**没有包含 API 服务和 Web 服务容器**。
> * **不适合生产环境直接使用**：
>   * 当前的 `docker-compose.yml` 完全是为本地开发调试而设计的（例如暴露了明文端口，缺少前端/后端负载隔离，未指定生产网络模式）。
>   * 缺乏专门用于生产发布的一键式容器部署文件（如 `docker-compose.prod.yml`）。

---

## 四、就绪改进方案建议

1. **新增 Dockerfile**：在 Phase 10B 中，为 `apps/api` 和 `apps/web` 分别编写多阶段构建（Multi-stage Build）的 `Dockerfile`（例如基于 `node:20-alpine` 减少镜像体积）。
2. **新增 `docker-compose.prod.yml`**：
   * 将 API 和 Web 容器加入容器编排，设置依赖顺序 (`depends_on.healthy`)。
   * **不要向公网直接暴露 5433 和 6379 端口**，仅在 Docker 内部桥接网络进行通信。
   * Redis 容器必须在命令中增加密码鉴权：`--requirepass ${REDIS_PASSWORD}`。
   * Typesense 应取消命令行上的 `--enable-cors` 参数，仅通过 API 反向代理进行搜索通信，收紧安全跨域控制。
