# 环境变量变更说明

配合 `admin:init` 命令的超级管理员安全初始化工作，在 `.env.example` 和本地环境配置文件中补充了以下字段。

## 新增配置字段表

| 变量名称 | 默认/示例值 | 必填性 | 说明与安全建议 |
| :--- | :--- | :--- | :--- |
| `ADMIN_JWT_EXPIRES_IN` | `7d` | 否 | 管理员 JWT 签名的有效期，控制后台登录态的时长。 |
| `ADMIN_INITIAL_EMAIL` | `admin@runtoai.cn` | 运行初始化时必填 | 初始化超级管理员账户所需的注册邮箱地址。 |
| `ADMIN_INITIAL_PASSWORD` | `placeholder_use_strong_password` | 运行初始化时必填 | 初始化超级管理员账户的临时密文密码。在生产环境执行初始化前在终端临时注入，严禁提交到 git。 |
| `ADMIN_INITIAL_NAME` | `RunToAI Super Admin` | 否 | 超级管理员的昵称。 |
| `ADMIN_INITIAL_FORCE_RESET` | `false` | 否 | 为 `true` 时，若超级管理员已存在，会强制使用临时密码覆盖其现有密码哈希。 |

## 安全部署指南

1. **终端临时注入**: 在生产部署的主机上，建议直接在 shell 中临时指定环境变量并执行初始化，避免在本地的持久化 `.env` 中留下管理员明文密码：
   ```bash
   ADMIN_INITIAL_EMAIL=your-prod-email@domain.com \
   ADMIN_INITIAL_PASSWORD=YourProSuperSecurePassword123! \
   ADMIN_INITIAL_FORCE_RESET=true \
   pnpm admin:init
   ```
2. **凭证清除**: 运行成功后，建议立即在控制台中执行清除或回卷 history，防止终端指令日志泄露明文密码。
