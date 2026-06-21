# 生产部署 Runbook 执行手册

本 Runbook 详细描述了从零配置服务器到完成上线验证的 21 步标准操作命令。

> [!WARNING]
> 本文档中的所有命令均为模板，请在上线窗口期由运维人员严格遵循顺序手动执行，任何一步失败必须停止并按照“失败处理”与“回滚方式”操作。

---

## 步骤 1：准备云服务器
*   **操作描述**: 在云服务商处购买并初始化一台满足规格的云主机（推荐 Ubuntu 22.04 LTS, 4核8G）。
*   **危险级别**: Low
*   **可否重试**: 是
*   **命令模板**: 无（云控制台交互）
*   **期望输出**: 获得服务器公网 IP，能够通过 SSH 成功登录。
*   **失败处理**: 检查 SSH 密钥或密码，确认云主机状态为“运行中”。
*   **回滚方式**: 释放云主机。

---

## 步骤 2：设置安全组与防火墙
*   **操作描述**: 配置外部防火墙，只对公网暴露 80 和 443 端口。对于 22 (SSH) 端口，只允许内网或特定堡垒机 IP 访问。
*   **危险级别**: Low
*   **可否重试**: 是
*   **命令模板**: 无（云防火墙/安全组配置）
*   **期望输出**: 安全组入站规则仅允许：`80/tcp`, `443/tcp`；其他端口（5432, 6379, 8108, 3000, 3001）公网一律不通。
*   **失败处理**: 检查规则优先级与掩码。
*   **回滚方式**: 重置安全组为默认全封锁状态。

---

## 步骤 3：安装 Docker 与 Docker Compose
*   **操作描述**: SSH 登录服务器，安装 Docker 社区版及 Docker Compose。
*   **危险级别**: Low
*   **可否重试**: 是
*   **命令模板**:
    ```bash
    sudo apt-get update
    sudo apt-get install -y ca-certificates curl gnupg
    sudo install -m 0755 -d /etc/apt/keyrings
    curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
    sudo chmod a+r /etc/apt/keyrings/docker.gpg
    echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
    sudo apt-get update
    sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
    ```
*   **期望输出**:
    ```bash
    docker --version # 期望 >= 24.0.0
    docker compose version # 期望 >= 2.20.0
    ```
*   **失败处理**: 检查 APT 安装源，手动配置代理或镜像源。
*   **回滚方式**: `apt-get purge docker-ce` 卸载。

---

## 步骤 4：创建项目根目录
*   **操作描述**: 在挂载的数据盘（如 `/data`）下创建项目工作目录。
*   **危险级别**: Low
*   **可否重试**: 是
*   **命令模板**:
    ```bash
    sudo mkdir -p /data/runtoai
    sudo chown -R $USER:$USER /data/runtoai
    ```
*   **期望输出**: 目录 `/data/runtoai` 创建成功，当前 SSH 用户拥有读写权限。
*   **失败处理**: 使用 `ls -la /data` 查看权限并用 `chmod` 调整。
*   **回滚方式**: `rm -rf /data/runtoai`。

---

## 步骤 5：克隆 main 分支代码
*   **操作描述**: 拉取正式发布版本代码（已合入 Phase 10D 修复包的 main 分支）。
*   **危险级别**: Low
*   **可否重试**: 是
*   **命令模板**:
    ```bash
    cd /data/runtoai
    git clone -b main https://github.com/i20luoye/runtoai.git .
    ```
*   **期望输出**: 成功拉取最新 main 分支代码，且工作区干净。
*   **失败处理**: 检查 SSH Key 或 Token，确认网络连通性。
*   **回滚方式**: `rm -rf /data/runtoai/*` 重新清理目录。

---

## 步骤 6：创建生产 `.env` 配置文件
*   **操作描述**: 基于模版创建真实的生产环境变量配置文件。
*   **危险级别**: **High** (涉及敏感机密生成)
*   **可否重试**: 是
*   **命令模板**:
    ```bash
    # 拷贝模板
    cp .env.production.example .env
    
    # 使用随机生成器产生强口令
    openssl rand -base64 18 # 生成 PG 密码
    openssl rand -base64 20 # 生成 Redis 密码
    openssl rand -base64 24 # 生成 Typesense API Key
    openssl rand -hex 32    # 生成 JWT Secret
    
    # 使用 vim 编辑 .env，填入以上强密码、正式域名和超管初始邮箱/密码
    vi .env
    ```
*   **期望输出**: `.env` 文件创建完成，包含了所有变量，且权限为只读 `chmod 600 .env`。
*   **失败处理**: 重新生成并校对所有必需字段。
*   **回滚方式**: 删除 `.env` 文件。

---

## 步骤 7：校验 Docker Compose 配置
*   **操作描述**: 执行语法校验，确保 Compose 能够正常解析 `.env`。
*   **危险级别**: Low
*   **可否重试**: 是
*   **命令模板**:
    ```bash
    docker compose -f docker-compose.prod.launch.example.yml config
    ```
*   **期望输出**: 正确打印合并了环境变量后的 YAML 配置文件，无 Warning 或 Error 提示。
*   **失败处理**: 检查 `.env` 文件语法或 Compose 文件缩进。
*   **回滚方式**: 无需回滚。

---

## 步骤 8：构建生产容器镜像
*   **操作描述**: 触发本地 Docker 镜像构建。
*   **危险级别**: Medium (占用大量 CPU 与内存)
*   **可否重试**: 是
*   **命令模板**:
    ```bash
    docker compose -f docker-compose.prod.launch.example.yml build --no-cache
    ```
*   **期望输出**: API 和 Web 镜像 100% 成功构建，无编译错误。
    > [!IMPORTANT]
    > 如果 Next.js 对 `NEXT_PUBLIC_*` 变量在 build time 读取，则生产构建阶段也必须通过 build args 或服务器本地 `.env` 确保变量可用；Phase 10E-1 执行前需要验证前端实际请求的 API 地址是否为生产域名。
*   **失败处理**: 检查错误日志，若是内存溢出，可先在宿主机配置 2G 以上的 SWAP 交换分区。
*   **回滚方式**: 运行 `docker rmi` 清理未完成的构建缓存。

---

## 步骤 9：拉起基础依赖容器 (DB / Cache / Search)
*   **操作描述**: 优先启动有状态的基础依赖容器。
*   **危险级别**: Medium
*   **可否重试**: 是
*   **命令模板**:
    ```bash
    docker compose -f docker-compose.prod.launch.example.yml up -d postgres redis typesense
    ```
*   **期望输出**:
    *   `postgres`, `redis`, `typesense` 容器成功启动。
    *   通过以下命令验证健康状态：
        ```bash
        docker compose -f docker-compose.prod.launch.example.yml ps
        # 期望三者状态均为 (healthy)
        ```
*   **失败处理**: 使用 `docker compose -f docker-compose.prod.launch.example.yml logs postgres` 查看底层服务崩溃原因。
*   **回滚方式**: `docker compose -f docker-compose.prod.launch.example.yml down -v` 清空卷并重置。

---

## 步骤 10：执行生产数据库迁移 (db:migrate:deploy)
*   **操作描述**: 在 API 容器中运行 DDL 迁移。
*   **危险级别**: **High** (涉及表结构变更)
*   **可否重试**: 是 (Prisma 迁移为幂等)
*   **命令模板**:
    ```bash
    docker compose -f docker-compose.prod.launch.example.yml run --rm api pnpm db:migrate:deploy
    ```
*   **期望输出**:
    ```text
    Prisma schema loaded from prisma/schema.prisma
    Datasource "db": PostgreSQL database...
    1 migration found in prisma/migrations
    Applying migration "2026xxxxxx_xxx"
    The migrations have been successfully applied.
    ```
*   **失败处理**: 若由于连接数据库超时，检查 `.env` 中的 `DATABASE_URL` 是否使用了 `postgres` 主机名，并确认 postgres 容器健康检查已过。
*   **回滚方式**: 针对首次上线，可直接 drop 数据库重新开始；若是存量升级上线，需执行备份的 SQL Dump 恢复数据库。

---

## 步骤 11：执行超级管理员初始化 (admin:init)
*   **操作描述**: 写入首个超管账号。
*   **危险级别**: Medium
*   **可否重试**: 是 (具备幂等跳过保护)
*   **命令模板**:
    ```bash
    docker compose -f docker-compose.prod.launch.example.yml run --rm api pnpm admin:init
    ```
*   **期望输出**:
    ```text
    Connecting to database...
    Creating new super admin with email "superadmin@<your-domain>"...
    Super admin created successfully.
    ```
*   **失败处理**: 检查是否缺少 `ADMIN_INITIAL_EMAIL` / `ADMIN_INITIAL_PASSWORD`，或者密码强度不符。
*   **回滚方式**: 运行 SQL 删除写入的 `Admin` 记录。

---

## 步骤 12：拉起核心业务容器 (API / Web)
*   **操作描述**: 启动主干应用服务。
*   **危险级别**: Medium
*   **可否重试**: 是
*   **命令模板**:
    ```bash
    docker compose -f docker-compose.prod.launch.example.yml up -d api web
    ```
*   **期望输出**:
    *   `api` 和 `web` 启动成功。
    *   `docker compose -f docker-compose.prod.launch.example.yml ps` 显示所有 5 个容器状态均为 Up / Healthy。
*   **失败处理**: `docker compose logs api` 查看启动故障。
*   **回滚方式**: `docker compose -f docker-compose.prod.launch.example.yml stop api web`。

---

## 步骤 13：配置宿主机反向代理 (Caddy/Nginx)
*   **操作描述**: 在宿主机配置 Caddy/Nginx，载入反向代理规则。
*   **危险级别**: Medium
*   **可否重试**: 是
*   **命令模板 (以 Caddy 为例)**:
    ```bash
    # 安装 Caddy
    sudo apt install -y debian-keyring debian-archive-keyring apt-transport-https
    curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | sudo gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
    curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' | sudo tee /etc/apt/sources.list.d/caddy-stable.list
    sudo apt update
    sudo apt install caddy
    
    # 写入配置
    sudo vi /etc/caddy/Caddyfile # 贴入 reverse-proxy-plan 中的 Caddyfile 模板
    
    # 重载配置
    sudo systemctl reload caddy
    ```
*   **期望输出**: Caddy 服务正常运行，解析加载配置文件成功。
*   **失败处理**: `journalctl -u caddy --no-pager` 查看 Caddyfile 语法错误。
*   **回滚方式**: `systemctl stop caddy`。

---

## 步骤 14：申请与配置 SSL 证书
*   **操作描述**: 依赖反向代理自动完成证书签署。
*   **危险级别**: Low
*   **可否重试**: 是
*   **命令模板 (以 Caddy 观测命令为例)**:
    ```bash
    # 观察 Caddy 日志以确认 ACME 握手与证书写入
    tail -n 100 /var/log/syslog | grep caddy
    ```
*   **期望输出**: 日志显示 `certificate obtained successfully`。
*   **失败处理**: 检查 80/443 端口在外部安全组是否打开，确认公网域名解析已完全生效指向本服务器 IP。
*   **回滚方式**: 使用云控制台的手动证书（PEM格式）作为替换。

---

## 步骤 15：执行健康检查 (Health Check)
*   **操作描述**: 通过外部公网进行接口连通性验证。
*   **危险级别**: Low
*   **可否重试**: 是
*   **命令模板**:
    ```bash
    curl -v https://api.<your-domain>/api/health
    curl -I https://<your-domain>
    ```
*   **期望输出**:
    *   API 健康检查应返回 HTTP 200，内容为 `{"status":"ok"}`。
    *   Web 页面应返回 HTTP 200，并包含 HTML 响应。
*   **失败处理**: 确认反向代理的 `proxy_pass` 或 `reverse_proxy` 目标端口与 compose 中一致。
*   **回滚方式**: 暂停公网流量解析。

---

## 步骤 16：登录管理员后台
*   **操作描述**: 访问 `https://<your-domain>/admin/login` 并登录验证。
*   **危险级别**: Low
*   **可否重试**: 是
*   **命令模板**: 浏览器手动访问交互。
*   **期望输出**: 成功加载登录表单，输入 `ADMIN_INITIAL_EMAIL` / `ADMIN_INITIAL_PASSWORD` 后成功进入后台 Dashboard，且 Cookie 写入正常。
*   **失败处理**: 检查 API 侧控制台日志，确认是否有 JWT 加密或 Hash 校验错误。
*   **回滚方式**: 无需回滚。

---

## 步骤 17：执行上线后冒烟测试 (Smoke Test)
*   **操作描述**: 按 20 步生产冒烟清单进行功能校验。
*   **危险级别**: Low
*   **可否重试**: 是
*   **命令模板**: 参照 [生产上线后冒烟测试清单](./production-smoke-test-checklist.md) 逐步手动测试。
*   **期望输出**: 所有 20 个测试项 100% 成功通过。
*   **失败处理**: 针对失败模块进行日志回溯，决定是否需要回滚。
*   **回滚方式**: 见回滚专题。

---

## 步骤 18：配置定时备份策略
*   **操作描述**: 写入 `cron` 脚本定时备份 PostgreSQL 和 Typesense。
*   **危险级别**: Low
*   **可否重试**: 是
*   **命令模板**:
    ```bash
    # 写入宿主机 crontab
    crontab -e
    # 贴入备份策略（每天凌晨 2:00 自动备份，具体见 backup 专题文档）
    ```
*   **期望输出**: 备份脚本注册成功，手动执行一次备份测试成功且能产生压缩文件。
*   **失败处理**: 检查备份目录权限及 pg_dump 工具路径。
*   **回滚方式**: 清理 crontab。

---

## 步骤 19：配置监控与日志轮转
*   **操作描述**: 配置主机资源监控与外部报警通道。
*   **危险级别**: Low
*   **可否重试**: 是
*   **命令模板**: 部署 uptime 监控探针。
*   **期望输出**: 监控服务商后台显示探测点正常。
*   **失败处理**: 检查探针配置。
*   **回滚方式**: 卸载探针。

---

## 步骤 20：冻结部署窗口
*   **操作描述**: 清除服务器历史命令记录，移除非必须的环境变量，设置只读文件保护权限。
*   **危险级别**: Low
*   **可否重试**: 否
*   **命令模板**:
    ```bash
    history -c # 清除 SSH 历史记录中的敏感密码
    chmod 600 .env
    ```
*   **期望输出**: 权限设置妥当。
*   **失败处理**: 手动用 `chmod` / `rm` 清理敏感缓存。
*   **回滚方式**: 无需回滚。

---

## 步骤 21：Go / No-Go 最终评审
*   **操作描述**: 召集开发、运维及产品负责人，根据判定表给出最终放行决策。
*   **危险级别**: Low
*   **可否重试**: 否
*   **决策机制**: 详见 [Go / No-Go 判定标准](./go-no-go-checklist.md)。
*   **期望输出**: 所有检查项全数通过，正式放行流量。
*   **失败处理 / 回滚方式**: 立即启动整体系统回滚，通知相关人员。
