# Docker Compose 运行验证报告

本报告记录了在 Staging 环境中，基于新构建的镜像运行 `docker-compose.prod.example.yml` 的容器编排健康状态及调试过程。

---

## 1. Windows 宿主机端口冲突与规避

在 Windows 10/11 环境下使用 Docker Desktop 时，有时会遇到以下错误导致服务无法拉起：

```text
Error response from daemon: ports are not available: exposing port TCP 0.0.0.0:8108 -> 127.0.0.1:0: bind: An attempt was made to access a socket in a way forbidden by its access permissions.
```

### 原因
通过命令 `netsh interface ipv4 show excludedportrange protocol=tcp` 排查，发现 Windows Hyper-V 宿主网络服务（HNS）将端口范围 `8081 - 8180` 纳入了硬排除列表，导致宿主机无法直接监听默认的 Typesense 端口 `8108`。

### 修复方案
1. 生产编排模板 [docker-compose.prod.example.yml](../../../docker-compose.prod.example.yml) 仍保留标准的 `"8108:8108"` 端口映射。
2. 在本地演练时，如果宿主机发生 `8108` 端口冲突（例如 Hyper-V 端口硬排除范围），我们通过临时（不提交）的本地覆盖文件 `tmp/phase-10d/docker-compose.override.yml` 来将宿主机暴露端口修改为 `8408:8108`：

```yaml
services:
  typesense:
    ports:
      - "8408:8108"
```

*   **容器间通信不受影响**: API 容器在 Docker 桥接网络内仍然通过 `typesense:8108` 互联，不受主机端口映射变化的影响。
*   同时，在启动 Staging 前，我们先通过 `docker stop` 释放了占用了宿主 `5432` 端口与 `6379` 端口的本地开发测试容器，确保服务绑定顺畅。

---

## 2. 编排状态列表 (docker compose ps)

使用新镜像及 `tmp/phase-10d/.env.staging.local` 配置文件启动后的容器状态如下：

```text
$ docker compose -p runtoai-phase10d ps
NAME                     IMAGE                      COMMAND                   SERVICE     STATUS                    PORTS
runtoai-prod-api         runtoai-phase10d-api       "docker-entrypoint.s…"   api         Up 15 minutes             0.0.0.0:3001->3001/tcp
runtoai-prod-postgres    postgres:16                "docker-entrypoint.s…"   postgres    Up 15 minutes (healthy)   5432/tcp
runtoai-prod-redis       redis:7                    "docker-entrypoint.s…"   redis       Up 15 minutes (healthy)   6379/tcp
runtoai-prod-typesense   typesense/typesense:30.1   "/opt/typesense-serv…"   typesense   Up 15 minutes (healthy)   0.0.0.0:8408->8108/tcp
runtoai-prod-web         runtoai-phase10d-web       "docker-entrypoint.s…"   web         Up 15 minutes             0.0.0.0:3000->3000/tcp
```

### 状态分析
*   `postgres`, `redis`, `typesense` 健康检查机制运行正常，状态均为 `healthy`。
*   `api` 容器没有因 "Cannot find module dist/main" 崩溃，正常冷启动并在 NestJS 启动生命周期结束后稳定运行在 Up 状态。
*   `web` 容器启动正常。
