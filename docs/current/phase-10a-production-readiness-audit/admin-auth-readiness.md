# Admin Authentication Readiness — 管理员鉴权与安全审计报告

本报告审计了管理后台账户体系的角色划分、初始账号创建、JWT 签名校验安全性、密码防暴力破解强度及权限最小化就绪程度。

---

## 一、角色划分与核心行为约束

系统正确实现了三级管理员角色的权限隔离，通过 `@Roles(...)` 拦截：
1. **`editor` (编辑者)**：仅允许创建和修改工具基本信息，无发布 (publish)、下架 (unpublish) 和复核确认 (mark-reviewed) 权。
2. **`admin` (主管)**：拥有 editor 的全部编辑权限，同时**允许**执行已发布工具编辑后的“待复核确认”操作，无发布下架权。
3. **`super_admin` (超级管理员)**：最高权限，可执行全部发布、下架、复核动作。

---

## 二、关键安全风险审计

### 1. 默认超级管理员弱口令风险 (Blocker - Default Credentials)
* **表现**：在 `seed.ts` 中硬编码了默认超级管理员密码哈希，对应的登录账号为 `superadmin@runtoai.cn`。
* **漏洞影响**：上线部署时如果不小心运行了全量 seed 脚本且没有手工去改数据库密码，黑客只要利用此默认账号就能控制整个系统的所有工具。
* **整改建议**：在 Phase 10B 中，重构 seed 脚本，将其重构为“非 upsert 数据”式独立初始化脚本；且初始密码哈希应当使用 `ADMIN_INITIAL_PASSWORD` 等环境变量注入，防止将任何密码哈希硬编码进代码版本管理。

### 2. JWT 签名与过期审计 (JWT Secret & Token Expiration)
* **API 配置**：后端从环境变量 `ADMIN_JWT_SECRET` 加载签名私钥，且 `ADMIN_JWT_EXPIRES_IN` 控制会话有效期。
* **漏洞防范**：`ADMIN_JWT_SECRET` 的 fallback 默认值为 `'change_me'`。
  * **风险**：若线上未配置此变量，默认密钥可能被黑客破解并伪造 Token。
  * **整改建议**：确认 `env.validation.ts` 中已增加强制拦截限制。在生产环境（`NODE_ENV = 'production'`）启动时，如果未显式配置 `ADMIN_JWT_SECRET` 变量，API 服务将立即抛错并崩溃，从而阻断了弱签名上线，设计合理。

### 3. 后台登录接口缺乏限流与防暴破 (No Rate Limit / Brute Force Risk)
* **漏洞表现**：`POST /api/admin/auth/login` 接口未绑定任何访问速率限制 (Rate Limit)。
* **漏洞影响**：黑客可以使用字典对管理员账号进行无限次密码暴力破解尝试。
* **整改建议**：建议引入 NestJS 官方的 `ThrottlerModule`，限制登录接口每分钟同一 IP 只能尝试 5~10 次登录。

---

## 三、最小权限原则 (Least Privilege) 运维建议

1. **严格限制 super_admin 的创建**：在生产环境，`super_admin` 应当仅作为灾备账号，日常采编和复核应分配专门的 `editor` 或 `admin` 账号。
2. **禁用默认邮箱**：系统上线后，在执行完第一次登录确认后，必须通过 SQL 将 `superadmin@runtoai.cn` 的用户名及密码全部更换。
3. **定期更换 JWT Secret**：配置好 JWT 签名有效期为 `7d` 或更短，定期轮转 `ADMIN_JWT_SECRET` 可强制注销所有未过期的后台登录会话。
