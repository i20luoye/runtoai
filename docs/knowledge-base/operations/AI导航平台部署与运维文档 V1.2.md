# AI导航平台部署与运维文档 V1.2

# 一、文档信息

| 项目 | 内容 |
| --- | --- |
| 文档名称 | 部署与运维文档 |
| 英文名称 | Deployment & DevOps Specification |
| 项目名称 | AI导航平台 |
| 当前版本 | V1.2 |
| 更新时间 | 2026-06-17 |
| 技术栈 | Next.js + NestJS + PostgreSQL + Redis + BullMQ + Typesense |
| 部署方式 | Docker Compose + Nginx |
| 新增能力 | 工具采集、AI 提取、Worker 队列、投稿、付费提交、外链检测 |
| 适用对象 | 后端、前端、运维、测试、采集运营、内容审核、SEO/GEO 运营 |

# 二、本次版本更新说明

V1.2 在 V1.1 基础上新增采集与 AI 入库系统运维内容。

| 模块 | V1.1 | V1.2 |
| --- | --- | --- |
| 后端服务 | 单个 backend 服务 | 拆分 backend + worker |
| 队列 | 无完整队列设计 | 增加 BullMQ + Redis |
| 采集系统 | 未部署 | 增加 Crawler / Ingestion Worker |
| AI 提取 | GEO 内容辅助 | 增加工具信息提取、FAQ、SEO、分类标签建议 |
| AI Key | 未涉及 | 加密存储、脱敏展示、调用限额 |
| 自动任务 | Sitemap / llms / 榜单 | 增加自动采集、投稿预处理、外链检测 |
| 监控 | API、DB、Redis、Typesense | 增加队列、AI 调用、采集源、失败任务 |
| 日志 | API / 后台日志 | 增加 crawler\_logs、queue\_job\_logs、ai\_usage\_logs |
| 运维风险 | 常规服务风险 | 增加采集频率、反爬、AI 成本、队列堆积风险 |

# 三、部署目标更新

V1.2 的部署目标不只是让网站可访问，而是要让平台具备：

1. 前台稳定访问；
2. 后台稳定管理；
3. API 稳定服务；
4. Worker 稳定消费队列；
5. 自动采集任务可控运行；
6. AI 提取任务可控运行；
7. 投稿可以自动进入处理链路；
8. 付费提交可以进入优先审核；
9. 搜索索引可以稳定同步；
10. Sitemap 和 llms.txt 可以自动更新；
11. 采集失败可以重试；
12. AI 调用成本可监控；
13. 采集源异常可发现；
14. 外链失效可检测；
15. 数据库可备份与恢复。

最终目标：

让平台既能稳定服务用户，又能每天自动发现、整理和审核新的 AI 工具数据。

# 四、整体部署架构 V1.2

Cloudflare / CDN
 ↓
Nginx
 ↓
Frontend Container
 ↓
Backend API Container
 ↓
PostgreSQL
Redis + BullMQ
Typesense
Object Storage
 ↑
Worker Container
 ↓
External Sources / AI Model APIs

# 五、Docker 服务更新

V1.1 服务：

frontend
backend
postgres
redis
typesense
nginx

V1.2 增加：

worker

最终服务：

frontend
backend
worker
postgres
redis
typesense
nginx

# 六、backend 与 worker 职责区分

## 6.1 backend 服务职责

backend 负责 HTTP API：

* 用户登录注册；
* 前台工具查询；
* 后台管理接口；
* 工具管理；
* 分类标签管理；
* 搜索接口；
* GEO 页面接口；
* 投稿接口；
* 审核接口；
* AI 模型配置接口；
* 采集任务创建接口。

## 6.2 worker 服务职责

worker 负责异步任务：

* crawl\_queue；
* extract\_queue；
* review\_queue；
* sync\_queue；
* link\_check\_queue；
* 自动采集；
* AI 提取；
* 搜索同步；
* Sitemap 更新；
* llms.txt 更新；
* 外链检测；
* 投稿预处理；
* 失败任务重试。

## 6.3 为什么必须拆分 worker

不能把采集和 AI 提取放在 API 请求中同步执行。

原因：

1. 网页抓取耗时不稳定；
2. AI 提取耗时长；
3. 批量采集可能很多 URL；
4. 外部网站可能响应慢；
5. 大模型 API 可能超时；
6. API 服务不能被采集任务拖垮；
7. Worker 后续可以独立扩容；
8. 失败任务可以通过队列重试。

# 七、Docker Compose V1.2 示例

services:
 frontend:
 build:
 context: ./frontend
 container\_name: ai-nav-frontend
 restart: always
 env\_file:
 - .env
 depends\_on:
 - backend

 backend:
 build:
 context: ./backend
 container\_name: ai-nav-backend
 restart: always
 command: pnpm start:prod
 env\_file:
 - .env
 depends\_on:
 - postgres
 - redis
 - typesense

 worker:
 build:
 context: ./backend
 container\_name: ai-nav-worker
 restart: always
 command: pnpm start:worker
 env\_file:
 - .env
 depends\_on:
 - postgres
 - redis
 - typesense

 postgres:
 image: postgres:16
 container\_name: ai-nav-postgres
 restart: always
 volumes:
 - postgres\_data:/var/lib/postgresql/data
 environment:
 POSTGRES\_USER: ${POSTGRES\_USER}
 POSTGRES\_PASSWORD: ${POSTGRES\_PASSWORD}
 POSTGRES\_DB: ${POSTGRES\_DB}

 redis:
 image: redis:7
 container\_name: ai-nav-redis
 restart: always
 volumes:
 - redis\_data:/data

 typesense:
 image: typesense/typesense:latest
 container\_name: ai-nav-typesense
 restart: always
 volumes:
 - typesense\_data:/data
 command: >
 --data-dir /data
 --api-key=${TYPESENSE\_API\_KEY}
 --enable-cors

 nginx:
 image: nginx:latest
 container\_name: ai-nav-nginx
 restart: always
 ports:
 - "80:80"
 - "443:443"
 volumes:
 - ./nginx:/etc/nginx/conf.d
 depends\_on:
 - frontend
 - backend

volumes:
 postgres\_data:
 redis\_data:
 typesense\_data:

# 八、环境变量更新

## 8.1 基础环境变量

NODE\_ENV=production
SITE\_URL=https://www.xxx.com
API\_URL=https://api.xxx.com
PORT=3001

## 8.2 数据库

DATABASE\_URL=postgresql://user:password@postgres:5432/ai\_nav
POSTGRES\_USER=ai\_nav
POSTGRES\_PASSWORD=strong\_password
POSTGRES\_DB=ai\_nav

## 8.3 Redis / BullMQ

REDIS\_URL=redis://redis:6379
QUEUE\_REDIS\_URL=redis://redis:6379
BULLMQ\_PREFIX=ai-nav

说明：

Redis 同时用于：

* 缓存；
* 登录限流；
* BullMQ 队列；
* 热门搜索缓存；
* 页面缓存。

后期流量增长后，可以拆成：

REDIS\_CACHE\_URL
REDIS\_QUEUE\_URL

## 8.4 Typesense

TYPESENSE\_HOST=typesense
TYPESENSE\_PORT=8108
TYPESENSE\_PROTOCOL=http
TYPESENSE\_API\_KEY=strong\_typesense\_key

## 8.5 AI API Key 加密

AI\_CONFIG\_ENCRYPTION\_KEY=32\_bytes\_or\_more\_random\_key
AI\_DEFAULT\_TIMEOUT\_SECONDS=60
AI\_DAILY\_GLOBAL\_LIMIT=5000

要求：

* AI\_CONFIG\_ENCRYPTION\_KEY 必须强随机；
* 生产环境不得泄露；
* 更换该 Key 会导致已加密 API Key 无法解密；
* 必须纳入密钥管理。

## 8.6 Crawler 配置

CRAWLER\_USER\_AGENT=AI-NavBot/1.0 (+https://www.xxx.com/bot)
CRAWLER\_TIMEOUT\_SECONDS=20
CRAWLER\_MAX\_BODY\_LENGTH=200000
CRAWLER\_RESPECT\_ROBOTS=true
CRAWLER\_DEFAULT\_RATE\_LIMIT=10
CRAWLER\_MAX\_REDIRECTS=5
CRAWLER\_BLOCK\_PRIVATE\_IP=true

## 8.7 Worker 并发配置

WORKER\_CONCURRENCY\_CRAWL=5
WORKER\_CONCURRENCY\_EXTRACT=2
WORKER\_CONCURRENCY\_REVIEW=3
WORKER\_CONCURRENCY\_SYNC=3
WORKER\_CONCURRENCY\_LINK\_CHECK=5

建议初期不要设置太高。

原因：

* 避免打爆目标站；
* 避免 AI API 成本失控；
* 避免 Redis 队列堆积；
* 避免数据库写入压力过大。

## 8.8 投稿与审核配置

SUBMISSION\_RATE\_LIMIT\_PER\_IP=10
SUBMISSION\_RATE\_LIMIT\_WINDOW\_MINUTES=60
ENABLE\_AUTO\_SUBMISSION\_PROCESSING=true
ENABLE\_PAID\_SUBMISSION=false

# 九、Nginx 配置更新

Nginx 仍然只暴露：

frontend
backend

不要暴露：

* worker；
* postgres；
* redis；
* typesense；
* BullMQ；
* 内部管理端口。

## 9.1 路由规则

/ → frontend
/api/\* → backend
/admin/\* → frontend admin
/sitemap\*.xml → backend or frontend generated
/robots.txt → backend or frontend generated
/llms.txt → backend or frontend generated
/llms-full.txt → backend or frontend generated
/submit → frontend

# 十、Worker 部署策略

## 10.1 MVP 阶段

一个 worker 容器即可：

worker x 1

适合：

* 少量采集；
* 手动采集为主；
* 批量 URL 不大；
* 每日自动任务较轻。

## 10.2 增长阶段

可以拆分多个 worker：

worker-crawl
worker-extract
worker-sync
worker-link-check

好处：

* 抓取和 AI 提取互不影响；
* 同步任务更稳定；
* AI 提取可单独限流；
* 外链检测可低优先级运行。

## 10.3 Worker 扩容原则

优先扩容顺序：

1. extract worker；
2. crawl worker；
3. sync worker；
4. link-check worker。

通常 AI 提取是瓶颈，因为：

* 成本高；
* 响应慢；
* 有调用额度限制；
* 更容易超时。

# 十一、BullMQ 队列运维

## 11.1 队列清单

| 队列 | 用途 |
| --- | --- |
| crawl\_queue | 网页抓取、API 抓取 |
| extract\_queue | AI 信息提取 |
| review\_queue | 生成审核记录 |
| sync\_queue | Typesense / Sitemap / llms 同步 |
| link\_check\_queue | 外链检测 |

## 11.2 队列优先级

建议：

| 队列 | 优先级 |
| --- | --- |
| sync\_queue | 最高 |
| review\_queue | 高 |
| extract\_queue | 中 |
| crawl\_queue | 中 |
| link\_check\_queue | 低 |

说明：

发布后同步搜索和 Sitemap 不能被长时间阻塞。

## 11.3 队列失败重试

| 队列 | 重试次数 | 策略 |
| --- | --- | --- |
| crawl\_queue | 3 | exponential |
| extract\_queue | 2 | exponential |
| review\_queue | 3 | fixed |
| sync\_queue | 5 | exponential |
| link\_check\_queue | 2 | fixed |

## 11.4 队列报警条件

需要报警：

* crawl\_queue failed > 20；
* extract\_queue failed > 10；
* sync\_queue failed > 3；
* waiting 超过 1000；
* active 长时间不变化；
* 某任务执行超过 10 分钟；
* Redis 连接异常；
* Worker 容器重启频繁。

# 十二、自动采集任务运维

## 12.1 自动采集任务

新增定时任务：

| 任务 | 频率 | 说明 |
| --- | --- | --- |
| 自动采集新工具 | 每日 | 从 crawl\_sources 获取新工具 |
| Hugging Face 同步 | 每日 | 获取模型、Spaces |
| GitHub AI 项目同步 | 每日 | 获取开源 AI 项目 |
| Product Hunt 新品同步 | 每日 | 获取新 AI 产品 |
| AIBase 资讯同步 | 每日 | 获取资讯和新工具线索 |
| 投稿预处理 | 每 30 分钟 | 自动处理新投稿 |
| 付费提交预处理 | 每 10 分钟 | 优先处理付费提交 |
| 搜索无结果分析 | 每日 | 生成缺失工具线索 |
| 外链检测 | 每周 | 检测工具官网 |
| Top100 工具核验 | 每月 | 检查价格、访问、描述 |

## 12.2 自动采集执行窗口

建议低峰期执行：

每日 02:00 - 06:00

避免：

* 白天 API 压力高；
* 用户访问高峰；
* 后台运营高峰；
* AI API 费用不可控。

## 12.3 采集频率控制

不同来源不同频率：

| 来源类型 | 频率 |
| --- | --- |
| 官方 API | 每日 |
| 新工具站 | 每日 |
| 中文导航站 | 每周 |
| 榜单站 | 每周 |
| 官方博客 | 每日 / 每周 |
| 已收录工具官网 | 每月 |
| Top100 工具官网 | 每月 |
| 外链检测 | 每周 |

# 十三、采集源运维

## 13.1 采集源健康指标

每个采集源需要记录：

* last\_crawled\_at；
* last\_success\_at；
* failure\_count；
* success\_rate；
* average\_response\_time；
* detected\_links；
* created\_tasks；
* failed\_tasks。

## 13.2 采集源异常处理

如果某来源连续失败：

| 失败次数 | 动作 |
| --- | --- |
| 3 次 | 后台黄色警告 |
| 5 次 | 暂停该来源 |
| 10 次 | 需要人工复查解析策略 |

## 13.3 采集源变更风险

外部网站可能改版，导致解析失败。

需要：

* 解析失败报警；
* 采集源测试按钮；
* parse\_strategy 可配置；
* 不要把某个采集源写死在代码里。

# 十四、AI 调用运维

## 14.1 AI 调用监控

必须监控：

* 今日调用次数；
* 今日 token 消耗；
* 估算成本；
* 成功率；
* 失败率；
* 平均响应时间；
* 超时次数；
* JSON 解析失败次数；
* 每个 purpose 的调用量；
* 每个 provider 的调用量。

## 14.2 AI 成本控制

必须支持：

* 每个模型 daily\_limit；
* 全局 AI\_DAILY\_GLOBAL\_LIMIT；
* 单任务最大 token；
* raw\_text 最大长度；
* 失败重试次数限制；
* 批量采集限速；
* 高成本模型只用于高价值任务；
* 低成本模型用于初筛。

## 14.3 模型用途建议

| 用途 | 推荐策略 |
| --- | --- |
| 工具信息提取 | 中高质量模型 |
| FAQ 生成 | 中等模型 |
| SEO 生成 | 中等模型 |
| 风险初筛 | 低成本模型 + 规则 |
| 去重判断 | 规则优先，AI 辅助 |
| GEO 页面生成 | 高质量模型 |
| 内容审核 | 中高质量模型 |

# 十五、AI API Key 安全运维

## 15.1 存储原则

API Key 只能加密存储在数据库：

ai\_model\_configs.encrypted\_api\_key

不能：

* 写进代码；
* 写进日志；
* 返回前端；
* 明文存储；
* 放入公开仓库；
* 出现在错误堆栈中。

## 15.2 后台展示

只显示：

sk-\*\*\*\*abcd

## 15.3 轮换策略

建议：

* 每 3-6 个月轮换一次关键 API Key；
* 被怀疑泄露时立即禁用；
* 支持新增新 Key 后再禁用旧 Key；
* 记录修改人和修改时间。

# 十六、外链检测运维

## 16.1 检测对象

需要检测：

* 工具官网；
* 工具提交 URL；
* 采集 URL；
* 资讯来源链接；
* 付费提交链接。

## 16.2 检测频率

| 对象 | 频率 |
| --- | --- |
| Top100 工具 | 每周 |
| 普通工具 | 每月 |
| 付费推广工具 | 每周 |
| 新采集工具 | 入库前检测 |
| 投稿工具 | 投稿后检测 |
| 资讯来源 | 发布前检测 |

## 16.3 检测结果处理

| 结果 | 动作 |
| --- | --- |
| 200 | 正常 |
| 301/302 | 记录 final\_url，必要时更新官网 |
| 403 | 标记需人工复查 |
| 404 | 标记失效 |
| 500 | 稍后重试 |
| timeout | 重试后仍失败则标记异常 |
| DNS error | 标记高风险 |
| SSL error | 标记异常 |

# 十七、日志系统更新

## 17.1 新增日志表

| 表 | 用途 |
| --- | --- |
| crawler\_logs | 采集日志 |
| queue\_job\_logs | 队列任务日志 |
| ai\_usage\_logs | AI 调用日志 |
| link\_check\_logs | 外链检测日志 |
| search\_sync\_logs | 搜索同步日志 |
| admin\_logs | 后台操作日志 |

## 17.2 日志保留周期

| 日志 | 保留周期 |
| --- | --- |
| admin\_logs | 180 天 |
| ai\_usage\_logs | 180 天 |
| crawler\_logs | 90 天 |
| queue\_job\_logs | 30 天 |
| link\_check\_logs | 180 天 |
| search\_sync\_logs | 90 天 |

## 17.3 大体积数据保留

crawled\_pages.html\_snapshot 不建议长期保留。

建议：

| 数据 | 保留周期 |
| --- | --- |
| raw\_text | 长期 |
| html\_snapshot | 30-90 天 |
| screenshot\_url | 30-90 天 |
| AI structured\_data | 长期 |
| source\_url | 长期 |

# 十八、监控系统更新

## 18.1 必须监控的服务

| 服务 | 监控项 |
| --- | --- |
| frontend | 页面可访问、5xx |
| backend | API 健康、错误率 |
| worker | 是否运行、重启次数 |
| postgres | 连接数、慢查询、磁盘 |
| redis | 内存、连接、队列延迟 |
| typesense | 搜索响应、索引数量 |
| nginx | 4xx / 5xx |
| object storage | 上传失败 |
| AI Provider | 调用失败率、耗时、成本 |
| crawl sources | 最近成功时间、失败次数 |
| queues | waiting、failed、active |

## 18.2 新增健康检查接口

GET /api/health
GET /api/health/db
GET /api/health/redis
GET /api/health/typesense
GET /api/health/queue
GET /api/health/worker
GET /api/health/ai-models
GET /api/health/crawler

## 18.3 关键报警

必须报警：

* backend 不可用；
* worker 不可用；
* Redis 不可用；
* PostgreSQL 不可用；
* Typesense 不可用；
* sync\_queue 连续失败；
* AI 调用失败率过高；
* AI 今日成本超过阈值；
* crawl\_queue 堆积；
* extract\_queue 堆积；
* 采集源连续失败；
* Sitemap 生成失败；
* llms.txt 生成失败。

# 十九、备份策略更新

## 19.1 必备份数据

必须备份：

* PostgreSQL；
* 对象存储；
* Prisma migration；
* 系统设置；
* AI 模型配置记录；
* crawl\_sources；
* tools；
* seo\_meta；
* geo\_pages；
* llms\_entries。

## 19.2 不需要重点备份的数据

可从主数据重建：

* Typesense 索引；
* Redis 缓存；
* BullMQ 已完成任务；
* 临时 html\_snapshot。

## 19.3 备份频率

| 数据 | 频率 |
| --- | --- |
| PostgreSQL | 每日 |
| 对象存储 | 每周校验 |
| crawl\_sources | 随数据库备份 |
| ai\_model\_configs | 随数据库备份，但 Key 依赖加密密钥 |
| Typesense | 可重建，必要时快照 |
| Redis | 可不做关键备份 |

# 二十、恢复策略更新

## 20.1 数据库恢复后必须执行

恢复 PostgreSQL
↓
确认 AI\_CONFIG\_ENCRYPTION\_KEY 一致
↓
重新连接 Redis
↓
重建 Typesense 索引
↓
清理 Redis 缓存
↓
恢复 Worker
↓
重新生成 Sitemap
↓
重新生成 llms.txt
↓
检查采集源状态
↓
检查队列状态

## 20.2 如果 AI\_CONFIG\_ENCRYPTION\_KEY 丢失

后果：

ai\_model\_configs.encrypted\_api\_key 无法解密

处理：

* 旧 API Key 失效；
* 需要后台重新配置；
* 不影响工具数据；
* 不影响已生成内容；
* 影响后续 AI 提取任务。

所以该 Key 必须安全备份。

# 二十一、安全策略更新

## 21.1 Worker 安全

Worker 不对公网开放。

要求：

* 不暴露端口；
* 只能访问内部 Redis / DB / Typesense；
* 限制出站请求；
* 抓取时禁止访问内网 IP；
* 禁止抓取 file://、localhost、metadata IP；
* 设置 URL 白/黑名单策略。

## 21.2 防 SSRF

采集 URL 时必须防 SSRF。

禁止访问：

127.0.0.1
localhost
0.0.0.0
10.0.0.0/8
172.16.0.0/12
192.168.0.0/16
169.254.169.254
file://
ftp://

## 21.3 投稿防滥用

投稿接口必须：

* IP 限流；
* 邮箱校验；
* URL 校验；
* honeypot 字段；
* 验证码预留；
* 同邮箱提交频率限制；
* 风险关键词检测。

# 二十二、采集合规要求

采集系统必须遵守：

1. 不绕过登录；
2. 不破解反爬；
3. 不采集隐私数据；
4. 不复制大段版权正文；
5. 不高频请求目标站；
6. 尊重 robots；
7. 保留来源 URL；
8. 使用自己的摘要和结构化内容；
9. 详情内容优先回源工具官网；
10. 采集结果必须审核后发布。

# 二十三、性能策略更新

## 23.1 采集性能

* 限制单次抓取正文长度；
* 限制并发数；
* 限制每个域名请求频率；
* 非 HTML 内容跳过；
* 大文件不下载；
* 图片只保存 URL，不默认下载；
* 批量任务异步处理。

## 23.2 AI 提取性能

* raw\_text 截断；
* Prompt 控制长度；
* 提取失败允许重试；
* 长文本分段策略后置；
* 先提取核心字段，后续补充 FAQ / SEO；
* 高优先级任务优先处理。

## 23.3 数据库性能

新增索引重点：

* crawl\_tasks.status；
* crawl\_tasks.source\_id；
* ingestion\_reviews.review\_status；
* ai\_extraction\_results.confidence\_score；
* tool\_submissions.status；
* queue\_job\_logs.queue\_name；
* ai\_usage\_logs.created\_at。

# 二十四、上线检查清单 V1.2

## 基础服务

* frontend 正常；
* backend 正常；
* worker 正常；
* PostgreSQL 正常；
* Redis 正常；
* BullMQ 正常；
* Typesense 正常；
* Nginx 正常；
* SSL 正常。

## 采集系统

* 单个 URL 采集可用；
* 批量 URL 采集可用；
* 采集任务可创建；
* Worker 能消费 crawl\_queue；
* 抓取结果可保存；
* AI 提取可执行；
* 提取结果可保存；
* 去重检测可执行；
* 风险检测可执行；
* 入库审核队列可用；
* 审核通过能创建工具；
* 审核通过后能同步搜索；
* 审核通过后能更新 Sitemap；
* 审核通过后能更新 llms.txt。

## AI 模型配置

* 可新增模型配置；
* API Key 加密存储；
* API Key 不明文返回；
* 模型测试可用；
* AI 调用日志可记录；
* daily\_limit 生效。

## 投稿系统

* 前台投稿可用；
* 投稿能进入后台；
* 投稿能创建采集任务；
* 投稿可审核；
* 投稿可驳回。

## 队列系统

* crawl\_queue 正常；
* extract\_queue 正常；
* review\_queue 正常；
* sync\_queue 正常；
* link\_check\_queue 正常；
* 失败任务可重试；
* 队列状态可查看。

# 二十五、MVP 部署交付清单 V1.2

MVP 必须交付：

* Docker Compose 增加 worker；
* Worker 启动脚本；
* BullMQ 队列配置；
* Redis 队列配置；
* AI\_CONFIG\_ENCRYPTION\_KEY；
* Crawler 环境变量；
* Worker 并发配置；
* 采集任务日志；
* AI 调用日志；
* 队列健康检查；
* 单个 URL 采集验证；
* 批量 URL 采集验证；
* 投稿链路验证；
* 入库审核链路验证；
* 发布后同步链路验证。

# 二十六、V1.1 运维增强

V1.1 建议继续补：

* 自动定时采集；
* 采集源健康监控；
* 队列失败报警；
* AI 成本报警；
* 外链检测定时任务；
* 采集源解析失败报警；
* Worker 横向扩容；
* 支付回调监控；
* 采集源 parse\_strategy 管理；
* HTML 快照自动清理任务。

# 二十七、最终结论

V1.2 部署架构从普通网站部署升级为：

Web 服务
+
API 服务
+
Worker 服务
+
队列系统
+
搜索系统
+
采集系统
+
AI 提取系统
+
审核发布系统

它的核心价值是：

1. 网站能稳定访问；
2. 后台能稳定管理；
3. Worker 能持续处理采集任务；
4. AI 能持续生成结构化工具草稿；
5. 审核员能控制发布质量；
6. 发布后能自动同步搜索、Sitemap、llms.txt；
7. 平台可以持续增长工具数据资产。

最终部署目标：

让 AI导航平台不只是上线，而是每天自动发现、整理、审核和增长。

# 二十八、版本记录

| 版本 | 日期 | 说明 |
| --- | --- | --- |
| V1.0 | 2026-06-17 | 完成基础部署与运维文档 |
| V1.1 | 2026-06-17 | 增加 Typesense、GEO/AEO、llms.txt、Programmatic SEO、搜索索引同步与 GEO 页面运维 |
| V1.2 | 2026-06-17 | 增加 Worker、BullMQ、自动采集、AI 提取、AI Key 安全、投稿处理、队列监控、外链检测和采集运维 |