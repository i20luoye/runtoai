# 超级管理员安全初始化报告

本报告记录了对超级管理员账户初始化脚本（`apps/api/prisma/init-super-admin.ts`）的安全验证，覆盖首次创建、重复执行（幂等性）及强制重置三种场景。

由于容器内缺乏 `ts-node` 环境，初始化脚本通过宿主机配置 Staging 环境变量运行验证。

---

## 验证步骤与输出

### 1. 首次创建 (First-time Creation)
*   **命令**:
    ```bash
    $env:DATABASE_URL="postgresql://runtoai:runtoai_staging_password@localhost:5434/runtoai_staging?schema=public"; $env:ADMIN_INITIAL_EMAIL="admin@example.com"; $env:ADMIN_INITIAL_PASSWORD="ChangeMe123456"; $env:ADMIN_INITIAL_NAME="Staging Admin"; $env:ADMIN_INITIAL_FORCE_RESET="false"; pnpm --filter api admin:init
    ```
*   **控制台输出**:
    ```text
    Connecting to database...
    Creating new super admin with email "admin@example.com"...
    Super admin created successfully.
    ```
*   **校验点**: 数据库中成功写入 `admin` 记录，密码使用 `bcryptjs` 安全加密存储，角色标识为 `super_admin`。

### 2. 幂等性校验 (Idempotent Run)
*   **命令**: 同上（`ADMIN_INITIAL_FORCE_RESET=false`）。
*   **控制台输出**:
    ```text
    Connecting to database...
    Admin user with email "admin@example.com" already exists. Skipping initialization. (Use ADMIN_INITIAL_FORCE_RESET=true to force update)
    ```
*   **校验点**: 系统检测到邮箱冲突并主动跳过，未抛出数据库唯一键冲突报错，数据记录未改变，确保脚本可多次安全重复拉起。

### 3. 强制覆盖密码 (Force Reset Override)
*   **命令**: 将 `ADMIN_INITIAL_FORCE_RESET` 设为 `true` 并更新密码。
*   **控制台输出**:
    ```text
    Connecting to database...
    Admin user with email "admin@example.com" already exists. Force reset is enabled. Updating password...
    Super admin password updated successfully.
    ```
*   **校验点**: 用户记录更新成功，在后续的冒烟测试中验证新密码登录正常。

---

## 结论与建议

*   **结论**: 初始化脚本符合方案 A 的全部幂等性与安全性设计要求，不存在明文密码漏洞，能够有效抵御数据库唯一索引重复写入风险。
*   **建议**: 在真实生产部署时，**务必**将初始密码配置为高强度的随机字符串，并在部署完成后立即关闭该环境变量或将其置空。
