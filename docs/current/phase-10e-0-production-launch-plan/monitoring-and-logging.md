# 系统监控与日志观测方案

为保障 RunToAI 上线后的长期稳定性，特制定本方案，包含最低可用（轻量级）监控策略、健康检查机制以及后续的扩展监控架构建议。

---

## 1. 宿主机与容器日常观测指标 (CLI)

运维团队可通过以下系统原生命令进行日常资源巡检：

| 监控维度 | 检测命令 | 关注的核心指标 | 异常标准 |
| :--- | :--- | :--- | :--- |
| **磁盘容量** | `df -h` | 系统盘与数据盘挂载点可用空间 | 可用空间 < 15% (需清理日志或扩容) |
| **内存/CPU** | `docker stats --no-stream` | 各个运行容器的 CPU、内存占用百分比 | 容器内存接近 Limit，或 CPU 持续 100% |
| **服务状态** | `docker compose -f docker-compose.prod.launch.example.yml ps` | 各个服务的 `STATUS` 和健康状态 | 出现 `Exit X` 或 `(unhealthy)` |
| **日志排错** | `docker compose -f docker-compose.prod.launch.example.yml logs -f --tail 100 api` | 最新输出的控制台日志 | 持续出现 `FATAL`, `ERROR` 或未捕获异常 |

---

## 2. 服务级健康度检查清单

### 2.1 API 容器健康度
*   **物理探测**: 通过 Docker 的 `healthcheck`。
*   **应用探测**: 通过外部 HTTP 探测 `/api/health`。
*   **校验命令**:
    ```bash
    curl -I https://api.<your-domain>/api/health
    # 期望返回 HTTP 200 且 body 为 {"status":"ok"}
    ```

### 2.2 Web 容器健康度
*   **应用探测**: 探测网站主域名根路径。
*   **校验命令**:
    ```bash
    curl -I https://<your-domain>/
    # 期望返回 HTTP 200 或 HTTP 307 重定向到主页
    ```

### 2.3 PostgreSQL 数据库健康度
*   **校验方式**: 利用 `pg_isready` 检测容器。
*   **命令**:
    ```bash
    docker exec -it runtoai-prod-postgres pg_isready -U runtoai -d runtoai_production
    # 期望输出: postgres:5432 - accepting connections
    ```

### 2.4 Redis 缓存健康度
*   **校验方式**: 发送 PING 命令。
*   **命令**:
    ```bash
    docker exec -it runtoai-prod-redis redis-cli -a "<your-redis-password>" ping
    # 期望输出: PONG
    ```

### 2.5 Typesense 搜索引擎健康度
*   **校验方式**: 访问 Typesense 专属健康端点。
*   **命令**:
    ```bash
    curl -s http://127.0.0.1:8108/health
    # 期望返回: {"ok":true}
    ```

---

## 3. 日志自动轮转与清理 (Log Rotation)

为防止容器控制台输出过大塞满宿主机磁盘，必须在宿主机 `/etc/docker/daemon.json` 中配置日志旋转策略：

```json
{
  "log-driver": "json-file",
  "log-opts": {
    "max-size": "50m",
    "max-file": "5"
  }
}
```

*   **配置生效命令**:
    ```bash
    sudo systemctl daemon-reload
    sudo systemctl restart docker
    ```
*   **效果**: 单个容器日志最大为 50MB，自动循环保留最多 5 个文件（最大 250MB），防爆效果显著。

---

## 4. 推荐第三方低门槛监控服务 (免自建运维)

对于上线初期的敏捷开发与轻量级运维，强烈建议直接集成以下 SaaS 级监控系统，**避免耗费高昂硬件与时间成本去自建 Prometheus + Grafana 架构**：

1.  **主动拨测与 Uptime 监控: UptimeRobot (推荐)**
    *   *集成方法*: 免费版提供 50 个检测点，配置 2 个 HTTPS 探针分别指向 `https://runtoai.cn` 和 `https://api.runtoai.cn/api/health`，间隔 5 分钟探测一次。
    *   *报警方式*: 支持发信给安全邮箱，或推送到企业微信/钉钉 Webhook。
2.  **错误收集与异常捕获: Sentry (推荐后期接入)**
    *   *集成方法*: 在 NestJS (api) 和 Next.js (web) 代码中注入 Sentry SDK。
    *   *作用*: 运行时若前端组件崩溃或后端抛出致命 500 未捕获异常，Sentry 能第一时间捕获完整的堆栈信息与请求上下文并微信预警。
3.  **云主机监控: 云厂商助手**
    *   *配置*: 开启阿里云/腾讯云的云监控，配置 CPU 占用率 > 85%、内存占用率 > 90% 以及带宽流出异常的短信报警。
