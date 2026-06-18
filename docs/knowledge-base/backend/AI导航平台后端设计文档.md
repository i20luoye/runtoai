# AI导航平台后端设计文档（Backend Design Specification）V1.0

# 一、文档信息

| 项目 | 内容 |
| --- | --- |
| 文档名称 | Backend Design Specification |
| 项目名称 | AI导航平台 |
| 当前版本 | V1.0 |
| 更新时间 | 2026-06-17 |
| 后端框架 | NestJS |
| ORM | Prisma |
| 数据库 | PostgreSQL |
| 缓存 | Redis |
| 接口规范 | RESTful API |

# 二、后端目标

后端负责：

* 用户认证；
* 工具管理；
* 分类管理；
* 标签管理；
* 收藏系统；
* 搜索系统；
* 榜单系统；
* 资讯系统；
* SEO系统；
* 后台管理；
* 文件上传；
* 数据统计。

目标：

### 高性能

### 高扩展

### 易维护

### SEO友好

# 三、整体架构

采用：

### Modular Monolith

即：

模块化单体架构。

结构：

```text id=“m7l2hg” Controller

↓

Service

↓

Repository

↓

Prisma

↓

PostgreSQL

---

# 四、项目目录结构

```text id="g7i2xk"
src

├── modules
│
├── common
│
├── config
│
├── database
│
├── shared
│
├── jobs
│
├── cache
│
├── upload
│
└── main.ts

# 五、模块划分

MVP 模块：

```text id=“t3hf1q” AuthModule

UserModule

ToolModule

CategoryModule

TagModule

FavoriteModule

RankModule

NewsModule

SEO Module

UploadModule

SettingModule

AdminModule

---

# 六、认证模块

AuthModule

---

功能：

注册

登录

JWT

权限验证

---

接口：

```text id="2cbn0w"
POST /auth/register

POST /auth/login

GET /auth/me

POST /auth/logout

Service：

```text id=“a1z6pv” register()

login()

validateUser()

generateToken()

---

# 七、用户模块

UserModule

---

功能：

用户信息

收藏

浏览记录

设置

---

接口：

```text id="gmhh73"
GET /user/profile

PATCH /user/profile

GET /user/favorites

# 八、工具模块

核心模块。

ToolModule

职责：

工具 CRUD

工具详情

工具搜索

工具统计

工具推荐

接口：

```text id=“vcqtmy” GET /tools

GET /tools/:slug

POST /admin/tools

PATCH /admin/tools/:id

DELETE /admin/tools/:id

---

Service：

```text id="jz4iwm"
createTool()

updateTool()

deleteTool()

publishTool()

getToolDetail()

getToolList()

searchTool()

# 九、分类模块

CategoryModule

功能：

分类管理

分类查询

分类 SEO

接口：

```text id=“v2fj1v” GET /categories

GET /categories/:slug

POST /admin/categories

---

# 十、标签模块

TagModule

---

功能：

标签管理

标签查询

SEO 页面

---

接口：

```text id="hf6nnd"
GET /tags

GET /tags/:slug

POST /admin/tags

# 十一、收藏模块

FavoriteModule

功能：

添加收藏

取消收藏

收藏列表

接口：

```text id=“o5w7v5” POST /user/favorites

DELETE /user/favorites/:toolId

GET /user/favorites

---

Service：

```text id="prqqx9"
addFavorite()

removeFavorite()

getFavoriteList()

# 十二、资讯模块

NewsModule

功能：

资讯发布

资讯查询

资讯关联工具

接口：

```text id=“6l0h6e” GET /news

GET /news/:slug

POST /admin/news

---

# 十三、榜单模块

RankModule

---

功能：

榜单管理

榜单查询

榜单计算

---

接口：

```text id="6p9s8z"
GET /ranks

GET /ranks/:slug

POST /admin/ranks

Service：

```text id=“m9j4te” generateWeeklyRank()

generateMonthlyRank()

updateRank()

---

# 十四、SEO模块

SeoModule

---

功能：

管理：

Title

Description

Keywords

OG

JSON-LD

---

接口：

```text id="ic7j0z"
GET /admin/seo

PUT /admin/seo

# 十五、上传模块

UploadModule

功能：

Logo

截图

封面

广告图

接口：

text id="0wt4j0" POST /admin/upload/image

支持：

jpg

png

webp

gif

# 十六、设置模块

SettingModule

功能：

系统配置

SEO默认配置

友情链接

统计代码

ICP备案

接口：

```text id=“2xt0xu” GET /admin/settings

PUT /admin/settings

---

# 十七、管理员模块

AdminModule

---

功能：

后台登录

管理员权限

日志管理

---

接口：

```text id="12vdwq"
POST /admin/auth/login

GET /admin/auth/me

# 十八、Repository层

每个模块：

独立 Repository。

示例：

ToolRepository

CategoryRepository

UserRepository

职责：

数据库访问。

禁止：

业务逻辑。

# 十九、Service层

职责：

业务逻辑。

示例：

```typescript id=“67mx0y” ToolService

CategoryService

RankService

---

负责：

权限

校验

统计

缓存

事务

---

# 二十、Controller层

职责：

接收请求。

返回响应。

---

禁止：

复杂业务逻辑。

---

示例：

```typescript id="hmbjhc"
ToolController

# 二十一、DTO设计

所有请求：

必须 DTO。

示例：

```typescript id=“7q37f2” CreateToolDto

UpdateToolDto

LoginDto

RegisterDto

---

验证：

class-validator

---

# 二十二、缓存设计

Redis。

---

缓存：

首页

工具详情

排行榜

热门搜索

新闻

---

Key设计：

```text id="p14mxu"
home

tool:{slug}

rank:{slug}

news:list

TTL：

首页：

30分钟

工具：

24小时

榜单：

1小时

# 二十三、搜索设计

MVP：

PostgreSQL Full Text Search。

字段：

name

description

tags

categories

Service：

typescript id="5mbdwa" searchTool()

V2：

Typesense。

# 二十四、事务设计

使用：

Prisma Transaction。

场景：

创建工具

修改工具

删除工具

收藏

榜单更新

示例：

typescript id="m4hrcl" prisma.$transaction()

# 二十五、日志设计

记录：

登录

新增工具

编辑工具

删除工具

发布工具

修改SEO

修改设置

表：

admin\_logs

# 二十六、定时任务

使用：

NestJS Schedule。

任务：

Sitemap更新

榜单生成

热门工具统计

缓存刷新

外链检测

Cron：

text id="s5kt9v" 每天凌晨2点

# 二十七、异常处理

统一异常：

typescript id="5m7eol" BusinessException

返回：

json id="1qv4nd" { "success": false, "code": 40001, "message": "" }

# 二十八、权限设计

角色：

Guest

User

Admin

SuperAdmin

Guard：

```typescript id=“bx1u4m” JwtAuthGuard

AdminGuard

RoleGuard

---

# 二十九、Swagger设计

路径：

```text id="4nydz5"
/api/docs

自动生成：

OpenAPI。

# 三十、监控设计

Sentry。

监控：

异常

接口

性能

数据库

# 三十一、未来扩展

V1.1：

专题模块

评论模块

评分模块

工具提交

邮件订阅

V2：

会员

支付

联盟返佣

API平台

推荐系统

# 三十二、后端验收标准

必须满足：

✅ JWT认证

✅ RBAC权限

✅ 工具CRUD

✅ 分类管理

✅ 标签管理

✅ 收藏

✅ 榜单

✅ SEO

✅ 文件上传

✅ Redis缓存

✅ Prisma事务

✅ Swagger

✅ 日志记录

✅ 定时任务

# 三十三、技术结论

最终后端方案：

NestJS

Prisma

PostgreSQL

Redis

Swagger

Sentry

Docker

形成：

高性能

高扩展

SEO友好的 AI导航平台后端架构。