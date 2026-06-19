# AI导航平台部署与运维文档（Deployment & DevOps Specification）V1.0

# 一、文档信息

| 项目 | 内容 |
| --- | --- |
| 文档名称 | Deployment & DevOps Specification |
| 项目名称 | AI导航平台 |
| 当前版本 | V1.0 |
| 更新时间 | 2026-06-17 |
| 适用对象 | 后端开发、前端开发、运维、测试 |
| 技术栈 | Next.js + NestJS + PostgreSQL + Redis |

# 二、部署目标

系统必须满足：

### 开发方便

### 部署简单

### 成本可控

### SEO友好

### 后期可扩容

### 支持国内备案

# 三、环境规划

共三个环境。

## Development

开发环境

用途：

本地开发。

域名：

text id="9gk6tv" localhost

部署：

本地 Docker。

## Staging

测试环境

用途：

测试。

预发布。

域名：

text id="1gwx5s" staging.xxx.com

## Production

生产环境

域名：

text id="yv7p7y" www.xxx.com

# 四、服务器规划

MVP阶段：

推荐：

## 方案A

国内云服务器

推荐：

entity[“company”,“Alibaba Cloud”,“Cloud Computing Provider”] ECS

或

entity[“company”,“Tencent Cloud”,“Cloud Computing Provider”] CVM

配置：

```text id=“cydj55” 4 Core

8GB RAM

100GB SSD

---

成本：

约：

¥1500~3000/年

---

## 方案B

海外服务器

---

适合：

Google SEO。

---

推荐：

entity["company","Vultr","Cloud Hosting Provider"]

entity["company","Hetzner","Cloud Hosting Provider"]

---

# 五、域名规划

推荐：

主域名：

```text id="tcc0q7"
xxxxx.com

国内备案：

text id="6t3kxh" xxxxx.cn

环境：

```text id=“d56rse” www.xxx.com

api.xxx.com

admin.xxx.com

cdn.xxx.com

staging.xxx.com

---

# 六、DNS规划

解析：

```text id="tbqjgi"
A

AAAA

CNAME

TXT

推荐：

entity[“company”,“Cloudflare”,“Internet Infrastructure Company”]

作用：

CDN

SSL

DNS

防攻击

缓存

# 七、Nginx架构

生产：

```text id=“6r5yrx” Nginx

↓

Next.js

↓

NestJS

↓

PostgreSQL

↓

Redis

---

职责：

SSL

反向代理

缓存

静态资源

压缩

---

# 八、Docker架构

全部容器化。

---

容器：

```text id="d2j8du"
frontend

backend

postgres

redis

nginx

目录：

```text id=“ykewnl” docker

docker-compose.yml

.env

---

# 九、Docker Compose

服务：

```yaml id="4dywwp"
frontend

backend

postgres

redis

nginx

启动：

bash id="6tm3zt" docker compose up -d

# 十、数据库部署

PostgreSQL

版本：

text id="gghjxf" 16+

数据库：

text id="j85xgq" ai\_directory

用户：

text id="i40d1r" app\_user

原则：

最小权限。

# 十一、Redis部署

用途：

首页缓存

工具缓存

排行榜缓存

Session

热门搜索

推荐：

text id="h7uow6" Redis 7+

# 十二、对象存储

存储：

Logo

截图

封面

广告图

推荐：

国内：

entity[“company”,“Alibaba Cloud”,“Cloud Computing Provider”] OSS

entity[“company”,“Tencent Cloud”,“Cloud Computing Provider”] COS

海外：

entity[“company”,“Cloudflare”,“Internet Infrastructure Company”] R2

# 十三、SSL证书

必须：

HTTPS

推荐：

text id="gzw2h3" Let's Encrypt

自动续期。

# 十四、CDN策略

推荐：

Cloudflare CDN。

缓存：

```text id=“ktgn2n” images

css

js

fonts

---

不缓存：

API。

---

# 十五、CI/CD

推荐：

entity["company","GitHub","Code Hosting Platform"] Actions

---

流程：

```text id="zpmrxo"
Push

↓

Build

↓

Test

↓

Docker Build

↓

Deploy

# 十六、分支策略

```text id=“pbv3yt” main

develop

feature/\*

---

规则：

main：

生产

---

develop：

测试

---

feature：

开发

---

# 十七、环境变量

分类：

```text id="l2sjlwm"
DATABASE\_URL

REDIS\_URL

JWT\_SECRET

S3\_KEY

S3\_SECRET

SENTRY\_DSN

禁止：

写死代码。

# 十八、日志系统

记录：

API

错误

登录

后台操作

位置：

text id="8i1czz" /logs

保留：

30天。

# 十九、监控系统

推荐：

entity[“company”,“Sentry”,“Application Monitoring Platform”]

监控：

500错误

接口异常

性能问题

服务器：

CPU

内存

磁盘

# 二十、备份策略

数据库：

每日凌晨：

text id="0r2mjt" 02:00

保留：

30天。

文件：

每周备份。

# 二十一、恢复策略

目标：

RPO：

text id="wlh5ub" 24小时

RTO：

text id="f3kdxr" 2小时

# 二十二、安全策略

后台：

text id="suw3z0" /admin

限制：

登录失败：

5次。

JWT：

过期：

text id="j46f3n" 7天

密码：

Argon2。

# 二十三、SEO运维

定时任务：

Sitemap生成。

时间：

text id="i9kr41" 每天凌晨1点

生成：

```text id=“3knn0u” sitemap.xml

sitemap-tools.xml

sitemap-news.xml

sitemap-topics.xml

---

# 二十四、定时任务

NestJS Schedule。

---

任务：

热门榜单

缓存刷新

外链检测

Sitemap

统计同步

---

# 二十五、扩容策略

阶段1：

单机。

---

阶段2：

读写分离。

---

阶段3：

Redis集群。

---

阶段4：

Kubernetes。

---

# 二十六、生产环境推荐架构

```text id="b8mh9g"
Cloudflare

↓

Nginx

↓

Next.js

↓

NestJS

↓

PostgreSQL

↓

Redis

↓

Object Storage

# 二十七、MVP部署清单

必须：

✅ Docker

✅ PostgreSQL

✅ Redis

✅ Nginx

✅ SSL

✅ CDN

✅ CI/CD

✅ 日志

✅ 监控

✅ 备份

✅ 自动部署

# 二十八、上线检查清单

上线前检查：

* HTTPS正常；
* robots.txt正常；
* sitemap正常；
* Redis正常；
* PostgreSQL备份正常；
* 图片上传正常；
* CDN正常；
* 监控正常；
* 邮件正常；
* SEO正常；
* 404正常；
* 500页面正常。

# 二十九、最终结论

MVP采用：

Next.js

NestJS

PostgreSQL

Redis

Docker

Nginx

Cloudflare

GitHub Actions

形成：

低成本

高SEO

易扩展

的 AI导航平台部署架构。