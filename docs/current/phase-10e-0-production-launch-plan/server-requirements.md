# 云服务器配置建议

为保障 RunToAI 正式上线的平稳运行，并满足 NestJS + Next.js + Postgres + Redis + Typesense 的内存和计算开销，特提供此云主机硬件及环境配置建议。

---

## 1. 推荐硬件规格

因 Next.js (Web) 在服务端渲染 (SSR) 和 Docker 构建阶段会有短暂的 CPU/内存峰值，且 Typesense 为内存型搜索引擎，推荐以下规格：

| 规格档位 | 硬件配置 (CPU / 内存 / 磁盘) | 适用场景 | 预估最大并发能力 |
| :--- | :--- | :--- | :--- |
| **最低配置** | **2 核 (vCPU) / 4 GB 内存**<br>50 GB SSD 系统盘 | 首次上线、极低流量、小规模试运行。运行构建时可能需要配置 swap 分区。 | 50 ~ 100 QPS |
| **推荐配置** | **4 核 (vCPU) / 8 GB 内存**<br>50 GB SSD 系统盘 + 100 GB SSD 数据盘 | **标准正式生产环境**。平稳应对日常流量，Docker 编译顺畅无内存溢出风险。 | 300 ~ 500 QPS |
| **高配规格** | **8 核 (vCPU) / 16 GB 内存**<br>100 GB SSD 系统盘 + 200 GB NVMe 数据盘 | 高并发推广期、百万级数据检索、BullMQ 队列高并发执行时。 | 1000+ QPS |

---

## 2. 操作系统与内核参数

*   **推荐系统**: **Ubuntu 22.04 LTS** 或 **Ubuntu 24.04 LTS (64位 Server)**。
    *   *原因*: 社区活跃度最高，Docker 引擎和底层组件兼容性最佳。
*   **内核配置要求**:
    *   **最大文件句柄限制 (File Descriptors)**: Typesense 和反向代理需要处理大量的长连接和文件句柄，需修改 `/etc/security/limits.conf`：
        ```text
        * soft nofile 65535
        * hard nofile 65535
        ```
    *   **虚拟内存区域限制 (Virtual Memory Limits)**: 建议调大，保障 Redis 和 Typesense 的内存写盘映射顺利：
        ```bash
        sudo sysctl -w vm.max_map_count=262144
        ```

---

## 3. Docker 与 Docker Compose 版本要求

宿主机必须安装官方推荐的 Docker 社区版 (Docker Engine)，不要使用发行版系统自带的精简版 Docker。

*   **Docker Engine**: `24.0.0` 或更高版本。
*   **Docker Compose**: `2.20.0` 或更高版本 (支持 V2 命令行格式 `docker compose`)。
*   **安装方法**: 参照官方 [Docker Install Guide for Ubuntu](https://docs.docker.com/engine/install/ubuntu/)，通过 Docker 官方 APT 源安装。
*   **Docker 存储目录迁移**:
    *   如果配有独立数据盘，默认 Docker 数据目录 `/var/lib/docker` 会很快占满系统盘，建议修改 `/etc/docker/daemon.json` 将其迁移到挂载于数据盘的目录（如 `/data/docker`）：
        ```json
        {
          "data-root": "/data/docker",
          "log-driver": "json-file",
          "log-opts": {
            "max-size": "50m",
            "max-file": "5"
          }
        }
        ```

---

## 4. 磁盘分区与挂载建议

若使用云服务商提供的块存储挂载，建议进行如下划分：

```text
/ (系统盘, SSD, 50GB)
  ├── 运行基本 OS
  └── 常用系统工具

/data (数据盘, SSD, 100GB+)
  ├── /data/docker        <-- Docker 运行根目录 (所有镜像、容器、卷均在此)
  └── /data/backup        <-- 存放 PostgreSQL 每日 Dump 压缩包与 Typesense 镜像快照
```

> [!TIP]
> 每天凌晨的备份必须拷贝或转移到离线的安全存储（例如阿里云 OSS，腾讯云 COS 或独立的对象存储中），不建议在生产 ECS 本地长期保留过多历史备份包，以防宿主机物理损坏或被侵入后面临全量丢失的灾难。
