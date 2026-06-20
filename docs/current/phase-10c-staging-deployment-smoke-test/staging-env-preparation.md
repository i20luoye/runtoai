# Staging 环境变量准备报告

为了避免与本地开发端口冲突以及规避 Windows 平台特有的 Hyper-V 端口保留问题，本次 Staging 演练设计并使用了专用的隔离环境变量配置。

## 环境变量配置简表 (`tmp/phase-10c/.env.staging.local`)

以下展示演练所用的临时环境变量文件结构，敏感信息已替换为假值/占位符：

```ini
# Staging Database Configurations
POSTGRES_USER=runtoai
POSTGRES_PASSWORD=<redacted-postgres-password>
POSTGRES_DB=runtoai_staging

# Staging Redis Configurations
REDIS_PASSWORD=<redacted-redis-password>

# Staging Typesense Configurations
TYPESENSE_API_KEY=<redacted-typesense-api-key>

# Staging Admin JWT configurations
ADMIN_JWT_SECRET=<redacted-admin-jwt-secret>
ADMIN_JWT_EXPIRES_IN=7d

# Super Admin Initial Credentials (Fake)
ADMIN_INITIAL_EMAIL=admin@example.com
ADMIN_INITIAL_PASSWORD=<redacted-admin-initial-password>
ADMIN_INITIAL_NAME=Staging Admin
ADMIN_INITIAL_FORCE_RESET=false
```

## 网络与服务隔离设计

1. **数据库端口隔离**: 将 PostgreSQL 的对外端口从默认的 `5432` 调整为 `5434`，防止与本地开发容器中的 PG (使用 `5433` 或 `5432`) 发生冲突。
2. **Redis 端口隔离**: 将 Redis 对外端口从默认的 `6379` 调整为 `6380`，隔离本地正在运行的 `runtoai-redis` 缓存。
3. **Typesense 端口隔离**: 将 Typesense 对外端口从默认的 `8108` 调整为 `9208`（Windows 默认保留了 `8108` 作为 Hyper-V 排除端口，因此必须使用非保留的高端口）。
4. **数据库连接串隔离**: 
   - 宿主机（测试脚本）连接串: `postgresql://runtoai:<redacted-postgres-password>@localhost:5434/runtoai_staging?schema=public`
   - 容器内部服务连接串: `postgresql://runtoai:<redacted-postgres-password>@postgres:5432/runtoai_staging?schema=public`
5. **安全校验**: 该 `.env.staging.local` 临时文件符合项目 `.gitignore` 的排除规则（被 `*.local` 和 `.env.*.local` 覆盖），经 `git check-ignore` 验证，不会被提交至远端 Git 仓库。
