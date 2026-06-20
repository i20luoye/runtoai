# 生产部署架构方案

本方案定义了 RunToAI 正式生产环境的拓扑结构、网络安全边界、外部暴露策略以及持久化方案。

---

## 1. 架构拓扑图 (Mermaid)

```mermaid
graph TD
    User([用户浏览器 Browser]) -- HTTPS: 443 --> RP[Host 反向代理: Caddy / Nginx]
    
    subgraph Host ["宿主机 (ECS / VM) 安全边界"]
        RP -- proxy to 127.0.0.1:3000 --> Web[Next.js Web Container]
        RP -- proxy to 127.0.0.1:3001 --> API[NestJS API Container]
        
        subgraph DockerNet ["Docker 桥接内网 (runtoai-network)"]
            Web -- SSR 内部解析: http://api:3001 --> API
            API -- Internal TCP --> DB[(Postgres Container)]
            API -- Internal TCP --> Cache[(Redis Container)]
            API -- Internal TCP --> Search[(Typesense Container)]
        end
        
        %% 宿主机本地环回运维通道 (WAN 防火墙阻断，仅限 127.0.0.1)
        HostPortDB[127.0.0.1:5432] <--> DB
        HostPortRedis[127.0.0.1:6379] <--> Cache
        HostPortTypesense[127.0.0.1:8108] <--> Search
    end
    
    %% 持久化卷
    DB -.-> VolDB[(postgres_prod_data)]
    Cache -.-> VolRedis[(redis_prod_data)]
    Search -.-> VolTypesense[(typesense_prod_data)]
```

---

## 2. 服务边界与端口暴露策略

为了最大程度保证生产环境的安全性，采取**“最小化外部暴露”**的端口策略：

| 服务名称 | 容器内端口 | 宿主机绑定端口 | WAN (外网) 暴露策略 | 作用与安全考虑 |
| :--- | :--- | :--- | :--- | :--- |
| **反向代理 (Host)** | 80 / 443 | 80 / 443 (直接暴露) | **公开暴露** | 唯一的系统外网入口，负责 SSL 卸载与子域名转发。 |
| **Next.js Web** | 3000 | `127.0.0.1:3000` | **禁止外网访问** | 仅允许宿主机本地的反向代理 (Caddy/Nginx) 进行转发。 |
| **NestJS API** | 3001 | `127.0.0.1:3001` | **禁止外网访问** | 仅允许反向代理转发以 `api.<domain>` 入口的 API 请求。 |
| **PostgreSQL** | 5432 | `127.0.0.1:5432` | **禁止外网访问** | 仅绑定到 `127.0.0.1` 环回接口。供宿主机本地的备份脚本或 SSH 隧道运维，杜绝公网爆破风险。 |
| **Redis** | 6379 | `127.0.0.1:6379` | **禁止外网访问** | 仅绑定到 `127.0.0.1`。外部无法直接连接，要求配置强密码以防御 Redis 提权。 |
| **Typesense** | 8108 | `127.0.0.1:8108` | **禁止外网访问** | 仅绑定到 `127.0.0.1`。禁止公网直接读取，防止搜索索引被批量拉取。 |

> [!IMPORTANT]
> 外部云服务器防火墙 (安全组) 必须仅开放 `80/tcp` (HTTP) 和 `443/tcp` (HTTPS) 端口。
> 所有其他用于内网或数据库的端口在安全组层面必须一律拒绝公网流量。

---

## 3. 数据卷持久化设计

所有有状态服务必须通过 Docker Volume 映射到宿主机文件系统，防止容器重建导致数据丢失：

```yaml
volumes:
  postgres_prod_data:
    # 宿主机映射位置通常为: /var/lib/docker/volumes/runtoai-prod-postgres/_data
  redis_prod_data:
    # 宿主机映射位置通常为: /var/lib/docker/volumes/runtoai-prod-redis/_data
  typesense_prod_data:
    # 宿主机映射位置通常为: /var/lib/docker/volumes/runtoai-prod-typesense/_data
```

数据卷的持久化参数和写盘机制需调优：
1.  **PostgreSQL**: 保持默认的 WAL (Write-Ahead Logging) 开启，配置合理的 `shared_buffers` 和 `work_mem`。
2.  **Redis**: 容器命令中已开启 AOF (Append Only File) 持久化：`redis-server --requirepass ${REDIS_PASSWORD} --appendonly yes`。AOF 会秒级同步，相较于 RDB 快照，在容器突发崩溃时丢失数据最少。
3.  **Typesense**: 指定数据目录 `--data-dir /data`。Typesense 会将内存中的索引数据持久化在 `/data` 目录中的存储引擎中。

---

## 4. 日志保存与备份策略

### 4.1 日志保存
*   所有的容器日志统一输出到 `stdout` / `stderr`，由 Docker daemon 集中接管。
*   宿主机必须配置 Docker Daemon 的 `log-driver`，开启 **json-file** 旋转机制，限制单个日志大小，防止系统磁盘爆满：
    ```json
    {
      "log-driver": "json-file",
      "log-opts": {
        "max-size": "50m",
        "max-file": "5"
      }
    }
    ```

### 4.2 备份与导出
*   **PostgreSQL**: 每天凌晨通过 `pg_dump` 备份，保留最近 30 天，备份包进行 gzip 压缩后同步至安全的备份存储目录或远程云对象存储。
*   **Typesense**: 使用 Typesense 的 Snapshot 机制定时将内存和数据导出为快照文件。
*   **Redis**: 开启 AOF 即可，额外备份可以在备份期直接打包 `redis_prod_data` volume 中的 `appendonly.aof` 文件。

详细脚本与操作见专题：[数据库备份与故障回滚方案](./database-backup-and-rollback.md)。
