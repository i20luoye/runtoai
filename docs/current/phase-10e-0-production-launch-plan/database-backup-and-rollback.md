# 数据库备份与故障回滚方案

本方案规划了 RunToAI 生产环境的数据持久化、每日备份逻辑、备份恢复演练机制以及系统级故障时的多维度回滚策略。

---

## 1. 备份方案

为防止误操作、硬件损坏或黑客勒索导致生产数据丢失，必须配置自动化定时备份。

### 1.1 PostgreSQL 备份方案
每天凌晨 2:00 自动执行 `pg_dump` 备份，生成压缩的 SQL 脚本文件：
*   **备份命令模板**:
    ```bash
    # 宿主机备份执行命令
    docker exec -t runtoai-prod-postgres pg_dumpall -c -U runtoai > /data/backup/postgres/db_backup_$(date +%Y%m%d_%H%M%S).sql
    
    # 压缩备份
    gzip /data/backup/postgres/db_backup_*.sql
    ```
*   **保留策略**: 本地保留最近 30 天，超过 30 天的自动删除；同时将备份上传至云端冷归档存储，保留 180 天。

### 1.2 Typesense 备份与快照方案
Typesense 内存数据需要定期触发快照导出：
*   **快照命令模板**:
    ```bash
    # 触发 Typesense 创快照 (通过 curl 调用内部端口)
    curl -X POST "http://127.0.0.1:8108/snapshots?snapshot_path=/data/snapshots" \
         -H "X-TYPESENSE-API-KEY: <your-production-secret>"
    ```
*   **保留策略**: 每天凌晨 3:00 执行，快照目录挂载于容器卷中，自动归档压缩。

### 1.3 Redis 备份方案
因 Redis 仅用作 BullMQ 和应用缓存，且已配置秒级 AOF 持久化，每日仅需将 Redis 数据目录下的 AOF 文件进行打包备份即可：
```bash
tar -czf /data/backup/redis/redis_backup_$(date +%Y%m%d).tar.gz /var/lib/docker/volumes/runtoai-prod-redis/_data
```

### 1.4 `.env` 与系统配置备份
*   **方式**: 绝不可将 `.env` 传到公共存储。必须加密并离线保存在安全介质中（如团队的密码管理器或 1Password 等离线加密 Vault）。
*   **同步**: 任何一次环境变量变更，都必须同步更新加密库中的 `.env`。

### 1.5 Git 标签与 Docker 镜像标签规范
*   **Git 提交**: 上线成功的 main 分支必须打上 `v1.0.0-release` 的 Git Tag：
    ```bash
    git tag -a v1.0.0-release -m "Production Release Version 1.0.0"
    git push origin v1.0.0-release
    ```
*   **Docker 镜像**: 禁止在生产环境直接使用 `:latest`。构建的镜像必须包含具体的时间戳和 commit-hash 作为 Tag，例如 `runtoai-api:20260620-801c74b`。

---

## 2. 备份恢复演练 (Restoration Drill)

备份如果不经过还原校验，则等同于“没有备份”。运维团队应每季度在隔离的环境中执行一次备份恢复演练：

### 2.1 PostgreSQL 恢复步骤
1.  拉起一台干净的临时 Postgres 容器。
2.  解压备份文件：`gunzip db_backup_xxxxxxxx.sql.gz`。
3.  通过 `psql` 导入还原：
    ```bash
    cat db_backup_xxxxxxxx.sql | docker exec -i temp-postgres psql -U runtoai -d runtoai
    ```
4.  检查数据完整性，比对记录数。

### 2.2 Typesense 恢复步骤
1.  若 Typesense 数据彻底损坏，可以直接拉起一个空卷的 Typesense 容器。
2.  通过 API 重新导入或者通过后端 `/api/admin/search/reindex-tools` 一键发起全量同步重建。

---

## 3. 回滚方案 (Rollback)

在上线过程中或上线后发现致命 Blocker，必须在最短时间内执行回滚，以最大程度减少服务中断时间。

```mermaid
graph TD
    Start[发现严重线上故障] --> Decision{是否涉及表结构变更?}
    Decision -- 否: 仅代码缺陷 --> CodeRollback[执行容器回滚]
    Decision -- 是: 涉及DB DDL --> DBRollback[执行数据库还原]
    
    CodeRollback --> RunPreviousImage[启动前一个版本的 Docker 镜像]
    CodeRollback --> GitReset[Git 回滚到上一个 Release Tag]
    
    DBRollback --> StopTraffic[反向代理切换到只读维护页]
    DBRollback --> DropDB[Drop 现有损坏的库]
    DBRollback --> RestoreDB[从备份的 sql.gz 文件导入恢复]
    DBRollback --> StartPreviousImage[启动前一个镜像]
```

### 3.1 容器与 Git 回滚
*   **操作**: 当新版 NestJS/Next.js 运行报错且不涉及数据库结构变化时，直接修改 `docker-compose` 中的镜像标签，修改为上一个稳定发布版本（例如 `runtoai-api:v0.9.0`），重运行 `docker compose up -d` 即可。

### 3.2 数据库回滚原则
*   **回滚原则**: 严禁直接在生产环境运行 `prisma migrate dev` 或 `prisma db push`。
*   **DDL 失败处理**:
    *   如果 `db:migrate:deploy` 运行中发生中断或报错，可能导致数据库处于“脏状态”（部分 DDL 已执行，部分未执行，导致表锁或 Prisma 迁移记录锁死）。
    *   *处理方式*: 立即在反向代理侧切换到**只读维护页**；在宿主机登录数据库，使用 `pg_dump` 备份当前受损库作为现场存留；接着 Drop 整个数据库并新建；最后导入上线前 2:00 备份的 `db_backup.sql.gz`；最后使用旧版代码容器提供服务。

### 3.3 Admin 初始化误操作处理
*   如果执行 `admin:init` 时配错了初始超管密码，或由于 `ADMIN_INITIAL_FORCE_RESET` 被设为 `true` 误重写了某管理员，直接登录数据库执行还原 SQL：
    ```sql
    DELETE FROM "Admin" WHERE "email" = 'initial_wrong_email@runtoai.cn';
    ```
    并重启 `admin:init` 重新写入正确的管理员。

### 3.4 反向代理与 SSL 回滚
*   如果反向代理配置导致 SSL 握手失败，立即重命名备份的 Caddyfile/nginx.conf 并重载配置：
    ```bash
    cp /etc/caddy/Caddyfile.bak /etc/caddy/Caddyfile
    systemctl reload caddy
    ```

### 3.5 只读维护页方案 (Fallback Maintenance Page)
在发生重大数据库恢复或网络阻断需要停机维护时，不能让用户看到浏览器报错。
*   **实现方式**: 在反向代理侧配置一条特定的规则，将所有流量临时指向一个预置的静态 HTML（如 `/var/www/maintenance.html`），并返回 **HTTP 503 Service Unavailable** 状态码：
    ```caddy
    # Caddyfile 维护模式配置示例
    <your-domain> {
        root * /var/www/html
        file_server
        rewrite * /maintenance.html
        header * Retry-After "3600" # 建议搜索引擎 1 小时后再来爬取
    }
    ```
