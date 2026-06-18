# AI导航平台部署与运维文档 V1.1

# 一、文档信息

| 项目 | 内容 |
| --- | --- |
| 文档名称 | 部署与运维文档 |
| 英文名称 | Deployment & DevOps Specification |
| 项目名称 | AI导航平台 |
| 当前版本 | V1.1 |
| 更新时间 | 2026-06-17 |
| 技术栈 | Next.js + NestJS + PostgreSQL + Redis + Typesense |
| 部署方式 | Docker Compose + Nginx |
| 增强能力 | SEO + Programmatic SEO + GEO / AEO + llms.txt |

# 二、本次版本更新说明

V1.1 相比 V1.0 的核心更新：

| 模块 | V1.0 | V1.1 |
| --- | --- | --- |
| 搜索服务 | 未独立部署 | 增加 Typesense 容器 |
| GEO / AEO | 未涉及 | 增加 GEO 页面、AI 问题库、llms.txt 运维 |
| Sitemap | 基础 Sitemap | 拆分多类型 Sitemap |
| llms.txt | 无 | 增加 llms.txt / llms-full.txt 生成与监控 |
| 定时任务 | 榜单、备份、Sitemap | 增加 GEO 健康检查、Typesense 索引校验、llms 更新 |
| 监控 | API、服务器 | 增加 Typesense、GEO 页面、Sitemap、llms.txt 监控 |
| 部署容器 | frontend、backend、postgres、redis、nginx | 增加 typesense |
| SEO 运维 | robots、sitemap | 增加 Programmatic SEO 页面健康检查 |
| 数据同步 | 无 | 增加 PostgreSQL → Typesense 同步监控 |

# 三、部署目标

本项目部署目标不是简单让网站跑起来，而是让平台具备长期运营能力。

系统必须满足：

1. 前台访问稳定；
2. 后台管理稳定；
3. 搜索服务稳定；
4. SEO 页面可正常收录；
5. GEO 页面可正常访问；
6. Sitemap 可自动生成；
7. llms.txt 可正常生成；
8. Typesense 索引可同步；
9. Redis 缓存可用；
10. 数据库可备份与恢复；
11. 监控与报警可用；
12. 后期可扩容。

最终目标：

支撑一个可被搜索引擎收录、可被 AI 引擎理解、可持续运营的 AI 工具知识库平台。

# 四、环境规划

系统分为三个环境。

## 4.1 Development 开发环境

用途：

* 本地开发；
* 功能调试；
* 数据库迁移测试；
* Typesense 同步测试；
* Sitemap / llms.txt 生成测试。

域名：

localhost

建议端口：

| 服务 | 端口 |
| --- | --- |
| Next.js | 3000 |
| NestJS | 3001 |
| PostgreSQL | 5432 |
| Redis | 6379 |
| Typesense | 8108 |

## 4.2 Staging 测试环境

用途：

* 功能测试；
* SEO 页面测试；
* GEO 页面测试；
* 搜索测试；
* 上线前预览；
* 数据导入验证。

建议域名：

staging.xxx.com
staging-api.xxx.com

要求：

* 使用独立数据库；
* 使用独立 Typesense 索引；
* 禁止搜索引擎收录；
* robots.txt 设置 noindex；
* 可测试 Sitemap 与 llms.txt，但不提交搜索引擎。

## 4.3 Production 生产环境

用途：

* 正式访问；
* SEO 收录；
* GEO 页面曝光；
* 用户注册收藏；
* 后台运营；
* 商业化。

建议域名：

www.xxx.com
api.xxx.com
admin.xxx.com
cdn.xxx.com

生产环境必须启用：

* HTTPS；
* CDN；
* 数据库备份；
* 日志监控；
* Sentry；
* Uptime 监控；
* Sitemap；
* robots.txt；
* llms.txt；
* llms-full.txt。

# 五、推荐部署架构

MVP 阶段采用单机 Docker Compose 部署。

生产结构：

Cloudflare / CDN
 ↓
Nginx
 ↓
Next.js Frontend
 ↓
NestJS Backend
 ↓
PostgreSQL
Redis
Typesense
Object Storage

# 六、服务器配置建议

## 6.1 MVP 最低配置

适合早期验证。

CPU: 4 Core
RAM: 8GB
Disk: 100GB SSD
Bandwidth: 5Mbps+

适合：

* 1000-5000 日 IP；
* 1000-5000 工具；
* 少量 GEO 页面；
* 基础搜索。

## 6.2 推荐生产配置

适合正式运营。

CPU: 8 Core
RAM: 16GB
Disk: 200GB SSD
Bandwidth: 10Mbps+

适合：

* 1万-5万日 IP；
* 1万+ 工具；
* 大量 GEO 页面；
* Typesense 搜索；
* 后台多人运营。

## 6.3 后期扩容配置

当流量增长后拆分：

| 服务 | 部署建议 |
| --- | --- |
| Next.js | 独立前端服务器 / Vercel / CDN |
| NestJS | 独立 API 服务器 |
| PostgreSQL | 独立数据库服务器 / 云数据库 |
| Redis | 独立 Redis 服务 |
| Typesense | 独立搜索服务器 |
| Object Storage | 云对象存储 |

# 七、Docker Compose 服务清单

MVP 容器：

nginx
frontend
backend
postgres
redis
typesense

外部服务：

object storage
sentry
cdn
email service

# 八、Docker Compose 示例结构

项目目录：

project-root/
├── frontend/
├── backend/
├── nginx/
├── docker/
├── docker-compose.yml
├── docker-compose.prod.yml
├── .env
└── README.md

# 九、docker-compose.yml 服务设计

核心服务：

services:
 frontend:
 build: ./frontend
 container\_name: ai-nav-frontend
 restart: always
 env\_file:
 - .env
 depends\_on:
 - backend

 backend:
 build: ./backend
 container\_name: ai-nav-backend
 restart: always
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
 depends\_on:
 - frontend
 - backend

volumes:
 postgres\_data:
 redis\_data:
 typesense\_data:

# 十、Nginx 配置目标

Nginx 负责：

* HTTPS；
* 反向代理；
* gzip / brotli 压缩；
* 静态资源缓存；
* API 转发；
* 图片 CDN 转发；
* 安全 Header；
* robots.txt / sitemap / llms.txt 访问。

# 十一、Nginx 路由规则

建议：

/ → frontend
/api/\* → backend
/admin/\* → frontend admin
/sitemap\*.xml → frontend or backend generated
/robots.txt → frontend or backend generated
/llms.txt → frontend or backend generated
/llms-full.txt → frontend or backend generated

# 十二、环境变量配置

## 12.1 基础环境变量

NODE\_ENV=production
SITE\_URL=https://www.xxx.com
API\_URL=https://api.xxx.com
PORT=3001

## 12.2 数据库

DATABASE\_URL=postgresql://user:password@postgres:5432/ai\_nav
POSTGRES\_USER=ai\_nav
POSTGRES\_PASSWORD=strong\_password
POSTGRES\_DB=ai\_nav

## 12.3 Redis

REDIS\_URL=redis://redis:6379

## 12.4 Typesense

TYPESENSE\_HOST=typesense
TYPESENSE\_PORT=8108
TYPESENSE\_PROTOCOL=http
TYPESENSE\_API\_KEY=strong\_typesense\_key

## 12.5 JWT

JWT\_SECRET=strong\_user\_jwt\_secret
ADMIN\_JWT\_SECRET=strong\_admin\_jwt\_secret
JWT\_EXPIRES\_IN=7d
ADMIN\_JWT\_EXPIRES\_IN=1d

## 12.6 对象存储

S3\_ENDPOINT=
S3\_BUCKET=
S3\_ACCESS\_KEY=
S3\_SECRET\_KEY=
S3\_REGION=
CDN\_URL=

## 12.7 监控

SENTRY\_DSN=
SENTRY\_ENVIRONMENT=production

## 12.8 GEO / SEO

ENABLE\_SITEMAP=true
ENABLE\_LLMS=true
ENABLE\_GEO\_CHECK=true
DEFAULT\_ROBOTS=index,follow

# 十三、数据库部署与运维

## 13.1 PostgreSQL 版本

推荐：

PostgreSQL 16+

## 13.2 数据库命名

ai\_nav

## 13.3 数据库用户

生产环境建议使用最小权限账号：

ai\_nav\_app

不建议使用 postgres 超级用户连接业务应用。

## 13.4 Prisma Migration

开发流程：

npx prisma migrate dev

生产流程：

npx prisma migrate deploy

部署前必须：

* 备份数据库；
* 检查 migration；
* 禁止直接手改生产数据库；
* 记录上线版本。

# 十四、Redis 运维

Redis 用途：

* 首页缓存；
* 工具详情缓存；
* 分类页缓存；
* 榜单缓存；
* GEO 页面缓存；
* 热门搜索；
* 登录限流。

缓存 Key：

home:data
tool:{slug}
category:{slug}
tag:{slug}
rank:{slug}
geo:{type}:{slug}
search:hot
rate:login:{ip}

Redis 异常时：

* 前台不应整体崩溃；
* API 回源 PostgreSQL；
* 记录缓存异常；
* Sentry 报警。

# 十五、Typesense 部署与运维

## 15.1 Typesense 用途

Typesense 负责：

* 工具搜索；
* GEO 页面搜索；
* 资讯搜索；
* 搜索建议；
* 多字段筛选；
* 模糊匹配；
* 搜索排序。

## 15.2 Collection

必须创建：

tools
geo\_pages
news

## 15.3 索引同步

数据流：

PostgreSQL 内容变更
↓
SearchSyncService
↓
Typesense Document Upsert
↓
search\_sync\_logs

## 15.4 索引重建

后台需要支持：

POST /admin/search/reindex

可重建：

* tools；
* geo\_pages；
* news。

## 15.5 Typesense 备份

Typesense 数据可通过 PostgreSQL 重建。

因此：

* PostgreSQL 是主数据源；
* Typesense 是可重建索引；
* 生产环境仍需保留 typesense\_data volume；
* 每次大规模导入后建议执行索引状态检查。

## 15.6 Typesense 故障降级

当 Typesense 异常：

1. 搜索接口降级 PostgreSQL ILIKE；
2. 返回基础搜索结果；
3. 后台显示搜索服务异常；
4. 触发 Sentry；
5. 记录 search\_sync\_logs 或系统日志。

# 十六、对象存储部署

对象存储存放：

* 工具 Logo；
* 工具截图；
* 新闻封面；
* 专题封面；
* GEO 页面封面；
* 广告图；
* OG Image。

推荐：

国内：

* 阿里云 OSS；
* 腾讯云 COS；
* 七牛云。

海外：

* Cloudflare R2；
* AWS S3；
* Backblaze B2。

要求：

* 图片走 CDN；
* 上传后转换 WebP；
* 文件名使用 UUID；
* 禁止业务文件长期存本地磁盘。

# 十七、CDN 策略

CDN 缓存：

/\_next/static/\*
/images/\*
/uploads/\*
\*.webp
\*.png
\*.jpg
\*.css
\*.js

不缓存：

/api/\*
/admin/\*
/auth/\*

可短缓存：

/sitemap\*.xml
/llms.txt
/llms-full.txt

建议：

* Sitemap 缓存 10-30 分钟；
* llms.txt 缓存 10-30 分钟；
* 静态资源缓存 30 天；
* 图片缓存 30 天。

# 十八、SSL / HTTPS

生产必须启用 HTTPS。

推荐：

* Let’s Encrypt；
* Cloudflare SSL；
* 云厂商证书。

必须开启：

* HTTP 自动跳转 HTTPS；
* HSTS；
* 管理后台强制 HTTPS；
* API 强制 HTTPS。

# 十九、CI/CD 流程

推荐使用 GitHub Actions。

部署流程：

push main
↓
install dependencies
↓
lint
↓
test
↓
build frontend
↓
build backend
↓
docker build
↓
docker push / server build
↓
ssh deploy
↓
docker compose pull / build
↓
prisma migrate deploy
↓
restart services
↓
health check
↓
notify

# 二十、分支策略

main → production
develop → staging
feature/\* → development
hotfix/\* → emergency fix

规则：

* main 只能通过 PR 合并；
* develop 用于测试环境；
* feature 分支开发功能；
* hotfix 用于生产紧急修复；
* 重要上线必须打 tag。

# 二十一、部署前检查

上线前必须检查：

* .env 完整；
* 数据库备份完成；
* Prisma migration 无错误；
* Docker 镜像构建成功；
* Next.js build 成功；
* NestJS build 成功；
* Typesense 连接成功；
* Redis 连接成功；
* Sentry 配置成功；
* Sitemap 生成成功；
* llms.txt 生成成功；
* robots.txt 正常；
* 后台登录正常。

# 二十二、定时任务运维

## 22.1 任务清单

| 任务 | 频率 | 说明 |
| --- | --- | --- |
| Sitemap 生成 | 每日 01:00 | 生成所有 Sitemap |
| llms.txt 生成 | 每日 01:20 | 生成 llms.txt 与 llms-full.txt |
| 榜单生成 | 每日 02:00 | 生成 Top / 周榜 / 月榜 |
| 热门搜索统计 | 每小时 | 根据 search\_logs 汇总 |
| 热门工具统计 | 每小时 | 根据 view/click/favorite 汇总 |
| Typesense 索引校验 | 每日 03:00 | 检查索引数量与数据库是否一致 |
| GEO 健康检查 | 每日 03:30 | 扫描低分 GEO 页面 |
| 外链检测 | 每周一次 | 检查工具官网可访问性 |
| 数据库备份 | 每日 04:00 | 备份 PostgreSQL |

# 二十三、Sitemap 运维

必须生成：

sitemap.xml
sitemap-tools.xml
sitemap-categories.xml
sitemap-tags.xml
sitemap-news.xml
sitemap-topics.xml
sitemap-ranks.xml
sitemap-geo.xml
sitemap-scenes.xml
sitemap-compare.xml
sitemap-alternatives.xml
sitemap-best.xml
sitemap-guides.xml

要求：

* 只收录 published 页面；
* 不收录草稿；
* 不收录下架页面；
* 每个 URL 有 lastmod；
* 根据页面类型设置 priority；
* 大量 URL 时分片；
* 生成失败必须报警。

# 二十四、llms.txt 运维

## 24.1 文件

必须提供：

/llms.txt
/llms-full.txt

## 24.2 llms.txt 内容

包含：

* 网站简介；
* 核心页面；
* 重点分类；
* 重点榜单；
* 重点 GEO 页面；
* 推荐引用页面；
* 更新时间；
* 联系方式；
* 使用说明。

## 24.3 llms-full.txt 内容

包含更完整的：

* 工具入口；
* 分类入口；
* 标签入口；
* 场景页；
* 对比页；
* 替代品页；
* 最佳工具页；
* 指南页；
* 资讯入口；
* 专题入口。

## 24.4 更新触发

以下操作需要触发 llms 更新：

* 发布工具；
* 发布分类；
* 发布榜单；
* 发布 GEO 页面；
* 发布专题；
* 下架页面；
* 修改重点页面；
* 后台手动重新生成。

## 24.5 监控要求

必须监控：

* /llms.txt 是否可访问；
* /llms-full.txt 是否可访问；
* 文件是否为空；
* 更新时间是否超过 48 小时；
* 是否包含核心页面入口。

# 二十五、GEO 页面运维

## 25.1 GEO 页面类型

包含：

scene
compare
alternative
best
faq
guide
industry
persona
pricing

## 25.2 GEO 页面发布检查

发布前必须检查：

* 有一句话结论；
* 有目标问题；
* 有推荐工具；
* 有推荐理由；
* 有 FAQ；
* 有 SEO Title；
* 有 SEO Description；
* 有 JSON-LD；
* 有更新时间；
* 已加入 Sitemap；
* 已加入 llms\_entries。

低于 70 分不建议发布。

## 25.3 GEO 健康检查

每日自动检查：

* geo\_score < 70 的页面；
* 缺少 FAQ 的页面；
* 缺少关联工具的页面；
* 缺少 JSON-LD 的页面；
* 长期未更新的页面；
* 已发布但未加入 Sitemap 的页面；
* 已发布但未加入 llms.txt 的页面。

# 二十六、robots.txt 运维

生产环境：

User-agent: \*
Allow: /

Sitemap: https://www.xxx.com/sitemap.xml

测试环境：

User-agent: \*
Disallow: /

注意：

* staging 必须禁止收录；
* production 必须允许重要页面收录；
* 不应屏蔽 CSS / JS；
* 不应屏蔽 Sitemap；
* 不应屏蔽 llms.txt。

# 二十七、监控系统

## 27.1 应用监控

使用：

* Sentry；
* UptimeRobot；
* 云服务器监控。

## 27.2 必须监控的服务

| 服务 | 监控项 |
| --- | --- |
| frontend | 页面是否可访问 |
| backend | API 健康状态 |
| postgres | 连接数、磁盘、慢查询 |
| redis | 连接、内存、命中率 |
| typesense | 搜索响应、索引状态 |
| nginx | 5xx、4xx、流量 |
| object storage | 上传失败率 |
| sitemap | 是否生成成功 |
| llms.txt | 是否可访问 |
| GEO 页面 | 发布状态、健康分 |

## 27.3 健康检查接口

建议提供：

GET /api/health
GET /api/health/db
GET /api/health/redis
GET /api/health/typesense
GET /api/health/sitemap
GET /api/health/llms

# 二十八、日志系统

必须记录：

| 日志类型 | 内容 |
| --- | --- |
| API 日志 | 请求路径、状态码、耗时 |
| 错误日志 | 异常、堆栈、接口 |
| 后台操作日志 | 管理员操作 |
| 搜索日志 | 搜索词、结果数量、点击 |
| 索引同步日志 | Typesense 同步状态 |
| GEO 检查日志 | GEO 页面健康检查 |
| 登录日志 | 登录成功/失败 |
| 安全日志 | 越权、频率限制、异常访问 |

日志保留：

30 天

# 二十九、备份策略

## 29.1 PostgreSQL 备份

MVP：

每日全量备份
保留 30 天

推荐时间：

每天 04:00

备份内容：

* 数据库；
* migration 状态；
* 重要配置；
* admin\_logs；
* geo\_pages；
* tools。

## 29.2 文件备份

对象存储数据：

* 每周校验；
* 重要文件开启版本控制；
* 误删可恢复。

## 29.3 Typesense 备份

Typesense 可以从 PostgreSQL 重建。

策略：

* 不作为唯一数据源；
* 保留 volume；
* 提供一键 reindex；
* 重建索引前确认 PostgreSQL 数据完整。

## 29.4 Redis 备份

Redis 主要作为缓存，不作为关键持久数据源。

策略：

* 可不开启强持久化；
* 关键数据不依赖 Redis；
* Redis 丢失后可自动重建缓存。

# 三十、恢复策略

## 30.1 数据库恢复

恢复流程：

停止写入
↓
确认备份文件
↓
恢复 PostgreSQL
↓
执行 Prisma migration 检查
↓
重建 Typesense 索引
↓
刷新 Redis 缓存
↓
重新生成 Sitemap
↓
重新生成 llms.txt
↓
检查前台和后台

## 30.2 RPO / RTO

MVP 目标：

| 指标 | 目标 |
| --- | --- |
| RPO | 24 小时 |
| RTO | 2 小时 |

V2 目标：

| 指标 | 目标 |
| --- | --- |
| RPO | 1 小时 |
| RTO | 30 分钟 |

# 三十一、安全策略

## 31.1 系统安全

* 全站 HTTPS；
* 禁止明文密码；
* JWT Secret 强随机；
* 后台 Token 与用户 Token 分离；
* 环境变量不提交 Git；
* 生产数据库不开放公网；
* Redis 不开放公网；
* Typesense 不开放公网；
* Nginx 限制敏感路径；
* 文件上传限制 MIME 和大小。

## 31.2 后台安全

后台要求：

* 独立登录；
* 管理员权限控制；
* 登录失败限制；
* 敏感操作二次确认；
* 操作日志不可删除；
* 超级管理员权限独立；
* 后续支持 2FA。

## 31.3 API 安全

* 请求限流；
* 防暴力登录；
* 防 SQL 注入；
* 防 XSS；
* 防 CSRF；
* 参数校验；
* 管理员接口必须鉴权；
* 文件上传接口必须鉴权。

# 三十二、性能优化策略

## 32.1 前端

* Next.js SSR / ISR；
* 图片 WebP；
* 静态资源 CDN；
* Lazy Load；
* 组件按需加载；
* 减少首屏 JS；
* 使用缓存 Header。

## 32.2 后端

* Redis 缓存；
* 数据库索引；
* 分页查询；
* 避免 N+1；
* 慢查询日志；
* Typesense 搜索；
* 批量写入；
* 后台大数据操作异步化。

## 32.3 SEO / GEO 页面

* ISR 静态化；
* 页面 HTML 可完整渲染；
* FAQ 直接出现在页面；
* JSON-LD 直接输出；
* 避免核心内容依赖客户端异步加载；
* 保证移动端速度。

# 三十三、上线检查清单

上线前必须检查：

## 基础服务

* frontend 正常；
* backend 正常；
* PostgreSQL 正常；
* Redis 正常；
* Typesense 正常；
* Nginx 正常；
* SSL 正常。

## 功能

* 首页正常；
* 工具列表正常；
* 工具详情正常；
* 搜索正常；
* 分类页正常；
* 标签页正常；
* 榜单页正常；
* GEO 页面正常；
* 登录注册正常；
* 收藏正常；
* 后台正常。

## SEO / GEO

* robots.txt 正常；
* sitemap.xml 正常；
* sitemap-geo.xml 正常；
* llms.txt 正常；
* llms-full.txt 正常；
* JSON-LD 正常；
* Canonical 正常；
* OG 正常；
* 404 页面正常；
* Staging 未被收录；
* Production 允许收录。

## 数据

* 数据库有备份；
* Typesense 索引数量正确；
* Redis 缓存可清理；
* 默认管理员已创建；
* 初始分类已导入；
* 初始标签已导入；
* 初始工具已导入；
* 初始 GEO 页面已导入。

# 三十四、MVP 部署交付清单

MVP 必须交付：

* Docker Compose；
* Nginx 配置；
* PostgreSQL；
* Redis；
* Typesense；
* Next.js 前端；
* NestJS 后端；
* Prisma migration；
* 对象存储配置；
* SSL；
* CDN；
* Sentry；
* GitHub Actions；
* 数据库备份脚本；
* Sitemap 生成任务；
* llms.txt 生成任务；
* Typesense 重建索引脚本；
* 健康检查接口；
* 上线检查清单。

# 三十五、扩容路线

## 阶段 1：单机部署

适合 MVP。

frontend + backend + postgres + redis + typesense

## 阶段 2：数据库独立

适合流量增长。

frontend/backend
+
independent PostgreSQL
+
Redis
+
Typesense

## 阶段 3：搜索独立

当搜索压力上升：

Typesense 独立服务器

## 阶段 4：前后端拆分

Next.js 独立部署
NestJS 独立部署

## 阶段 5：Kubernetes

当服务复杂度明显增加后再考虑。

MVP 不上 Kubernetes。

# 三十六、最终结论

V1.1 部署架构为：

Docker Compose
+
Nginx
+
Next.js
+
NestJS
+
PostgreSQL
+
Redis
+
Typesense
+
Object Storage
+
Sitemap
+
llms.txt
+
Sentry

这套部署方案的核心价值：

1. 部署简单；
2. 成本可控；
3. 支持 SEO；
4. 支持 GEO；
5. 支持高质量搜索；
6. 支持后台长期运营；
7. 支持未来扩容。

最终目标：

让 AI导航平台不仅能被用户访问，也能被搜索引擎收录，被 AI 引擎理解，并在长期运营中稳定增长。

# 三十七、版本记录

| 版本 | 日期 | 说明 |
| --- | --- | --- |
| V1.0 | 2026-06-17 | 完成基础部署与运维文档 |
| V1.1 | 2026-06-17 | 增加 Typesense、GEO/AEO、llms.txt、Programmatic SEO、搜索索引同步与 GEO 页面运维 |