# Deployment Runbook Draft — 生产上线与部署操作手册 (草案)

本运维手册面向系统运维人员与开发负责人，规定了 RunToAI 项目在正式上线及滚动更新时的标准步骤与操作日志记录。

---

## 阶段一：上线前准备

1. **确定发布版本**：记录合并到 `main` 分支的发布 commit hash 以及需要上线的版本号标签。
2. **确认环境配置**：检查即将挂载到容器集群（如 Docker Compose / Kubernetes）的生产 `.env` 配置文件。
3. **域名与证书**：确保 `runtoai.cn` 与 `api.runtoai.cn` 的 SSL 证书已成功挂载到 nginx 或外部反向代理（如 Cloudflare / 腾讯云负载均衡）。

---

## 阶段二：部署步骤

### 1. 配置环境变量
确保生产服务器上已配置以下高强度环境变量：
```text
NODE_ENV=production
DATABASE_URL=postgresql://<user>:<strong-pwd>@<prod-host>:5432/<db>
REDIS_URL=redis://:<strong-pwd>@<prod-host>:6379
TYPESENSE_API_KEY=<strong-random-key>
ADMIN_JWT_SECRET=<strong-random-key-32-bytes>
AI_CONFIG_ENCRYPTION_KEY=<strong-random-key-32-bytes>
```

### 2. 启动核心依赖服务
使用容器或云盘托管实例启动 Postgres、Redis 和 Typesense，检查健康状态：
```bash
docker compose up -d postgres redis typesense
```

### 3. 执行数据库物理备份
（针对滚动升级场景）在应用新代码前执行数据库备份：
```bash
pg_dump -h <host> -U <user> -d <database> -F c -b -v -f /backups/before_release.bak
```

### 4. 执行 Prisma DDL 迁移
运行只读部署命令，在数据库中创建或升级最新字段：
```bash
pnpm --filter api prisma migrate deploy
```
*确认：控制台无报错输出且返回 "No pending migrations to apply" 或成功应用迁移日志。*

### 5. 生成 Prisma 客户端并构建编译
```bash
# 生成最新的 Prisma TS Client
pnpm --filter api prisma generate

# 构建前端与后端
pnpm build
```

### 6. 启动 API 后端服务
```bash
pnpm --filter api start:prod
```
*检查：访问 `http://<prod-api-domain>/api/health` 以确认服务运行状态健康。*

### 7. 启动 Web 前端服务
```bash
pnpm --filter web start
```

### 8. 初始化或确认超级管理员账号
若为全新部署环境，运行后台初始超级管理员覆盖脚本（见 Phase 10B 规划，暂由人工登录数据库 upsert 初始 super_admin 替代）。

### 9. 触发 Typesense 索引全量重构
首次部署需手动重构一次 Typesense 全量索引。运行全量重索引脚本（见 10B 规划，暂由人工对发布工具做一次微小保存保存触发增量同步）。

---

## 阶段三：上线后走查与日志监控

1. **执行 Smoke Test 冒烟测试**：
   按照 [smoke-test-checklist.md](./smoke-test-checklist.md) 顺次操作一遍。
2. **监听 API 日志**：
   观察 API 容器的输出日志，确保没有出现 `ERROR` 或 `PrismaClientKnownRequestError` 等与数据库迁移字段不存在相关的报错。
3. **监听搜索引擎同步**：
   观察 Typesense 的 Docker 容器日志，检查有无 `401 Unauthorized` 鉴权错误或同步报错。

---

## 阶段四：紧急回滚通道

* **回滚触发条件**： smoke test 中发生 API 500、数据库连接死锁或 Typesense 索引错乱导致前台无法正常加载，且无法在 10 分钟内解决。
* **回滚路径**：
  1. 立即停止新容器，并将前端/后端容器镜像回滚到上一次正常上线的版本。
  2. 如果 DDL 升级发生了破坏性报错（本次升级无破坏性，向前兼容，故一般无需回滚 DDL），才需要挂载 `before_release.bak` 进行数据库快照恢复。
