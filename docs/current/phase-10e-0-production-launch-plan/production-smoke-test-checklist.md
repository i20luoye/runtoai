# 生产上线后冒烟测试清单

本清单定义了 RunToAI 部署至生产环境后必须进行的 20 步功能与基础架构冒烟测试。测试必须严格按顺序手动或调用脚本执行，确保核心链路畅通。

---

## 1. 20 步冒烟测试操作指南

### 1. 首页公网访问
*   **操作**: 在浏览器中清除缓存，访问 `https://runtoai.cn`。
*   **预期输出**: 首页快速渲染成功，没有白屏，所有预置的静态内容加载正常。

### 2. API 健康端点校验
*   **操作**: 访问 `https://api.runtoai.cn/api/health`。
*   **预期输出**: 返回 HTTP 200，内容为 `{"status":"ok"}`。

### 3. 管理员登录验证
*   **操作**: 访问管理后台 `https://runtoai.cn/admin/login`，输入部署时指定的超管邮箱与密码。
*   **预期输出**: 登录成功，顺利跳转至后台主页，浏览器成功写入 Cookie。

### 4. 分类与标签读取
*   **操作**: 登录后台后，点击“分类管理”和“标签管理”页面。
*   **预期输出**: 分类和标签列表成功加载显示，内容对应生产初始化脚本或为空列表但不报 500 错误。

### 5. 新建工具草稿 (Create Draft Tool)
*   **操作**: 在后台管理页面点击“新建工具”，填入名称 `Smoke Test Tool`，标识符 `smoke-test-tool`，网址 `https://smoke.test`，选择分类与标签，保存为 `draft` 状态。
*   **预期输出**: 工具草稿保存成功，跳转到详情页，提示“创建成功”。

### 6. 发布前质量检查 (Publish QC)
*   **操作**: 进入刚刚创建的草稿详情页，点击“质量检查 (QC)”页签。
*   **预期输出**: 界面正常显示 passed checks 列表。无 blocker 拦截。若有 Warning 提示需要填写 `reviewNotes`，说明规则引擎运行正常。

### 7. 工具正式发布 (Publish Tool)
*   **操作**: 在 QC 检测通过后，点击“正式发布”按钮，输入二次确认信息，保存。
*   **预期输出**: 工具状态变更为 `published`，并且带有 `publishedAt` 时间戳。

### 8. 搜索引擎检索验证
*   **操作**: 访问前台主页 `https://runtoai.cn`，在搜索框中输入 `Smoke Test Tool`。
*   **预期输出**: 搜索提示或搜索结果列表能够实时检索到该新建工具，且点击链接能够访问其详情页。

### 9. 修改已发布工具自动触发复核标记
*   **操作**: 在后台编辑已发布的 `Smoke Test Tool`，修改其 tagline，然后点击保存。
*   **预期输出**: 工具保持 `published` 状态，但后台界面黄色警示横幅拉起，标记为 `reviewRequired = true`（待复核）。

### 10. 管理员人工复核清除标记 (Mark Reviewed)
*   **操作**: 管理员进入 `Smoke Test Tool` 后台详情页的待复核面板，点击“确认复核通过”按钮。
*   **预期输出**: 黄色警示横幅消失，数据库中的 `reviewRequired` 变回 `false`，审计日志写入 `review_tool_edit` 记录。

### 11. 工具人工下架 (Unpublish Tool)
*   **操作**: 进入详情页，点击“人工下架”，输入下架原因，勾选二次确认，保存。
*   **预期输出**: 工具状态从 `published` 变更为 `archived`，`publishedAt` 设为 `null`，且生成 `unpublish_tool` 审计日志。

### 12. 下架后搜索索引同步清理
*   **操作**: 重新在前台主页搜索框输入 `Smoke Test Tool`。
*   **预期输出**: 搜索结果显示未找到该工具，前台通过 slug 直连详情页返回 404，表明 Typesense 索引已同步删除。

### 13. 系统审计日志核对 (AdminLog Check)
*   **操作**: 登录后台，进入“审计日志”页面（或通过数据库查询 `AdminLog` 表）。
*   **预期输出**: 能够清晰查看到本次冒烟过程中产生的 `create_tool`, `publish_tool`, `edit_tool_published`, `review_tool_edit`, `unpublish_tool` 的流水记录，且 metadata 包含 searchSyncStatus 等元数据。

### 14. 容器控制台日志排查
*   **操作**: 在服务器终端执行 `docker compose logs --tail=200 api`。
*   **预期输出**: 日志无任何致命异常（FATAL），数据库连接和 Typesense 同步请求均返回正常状态码。

### 15. Postgres 卷映射校验
*   **操作**: 运行 `docker volume inspect runtoai_postgres_prod_data`，检查对应的宿主机目录。
*   **预期输出**: 宿主机目录存在，且其下包含了 PostgreSQL 数据库文件（如 `base`, `pg_wal` 目录等），证明持久化挂载成功。

### 16. Redis 读写连接测试
*   **操作**: 在宿主机连接 redis 运行 ping。
*   **预期输出**: `redis-cli -a "<password>" ping` 响应 `PONG`。

### 17. Typesense 搜素集合校验
*   **操作**: 请求 Typesense 内网 `curl http://127.0.0.1:8108/collections`。
*   **预期输出**: 返回 `tools` 集合数据，字段映射（name, slug, tagline 等）与模式匹配。

### 18. SSL 证书有效期与配置校验
*   **操作**: 浏览器点击地址栏锁标志，检查 `https://runtoai.cn` 证书详情。
*   **预期输出**: 证书由 Let's Encrypt / ZeroSSL 颁发，有效期为 90 天，且加密套件支持 TLS 1.2 或 TLS 1.3。

### 19. 域名重定向校验 (Apex/WWW)
*   **操作**: 在终端运行 `curl -I http://www.runtoai.cn`。
*   **预期输出**: 返回 `HTTP/1.1 301 Moved Permanently` 并且 `Location` 头部为 `https://runtoai.cn/`。

### 20. 异常路由与错误页面校验 (404/500)
*   **操作**: 访问一个公网不存在的随机页面（例如 `https://runtoai.cn/not-exists-page-xyz`）。
*   **预期输出**: 页面友好地展示自定义 404 错误页，而不是浏览器默认报错或 NestJS 后端原始 JSON 错误。
