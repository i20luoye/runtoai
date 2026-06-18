# AI导航平台系统架构设计文档 V1.0

# 一、文档信息

| 项目 | 内容 |
| --- | --- |
| 文档名称 | System Architecture Design |
| 项目名称 | AI导航平台 |
| 当前版本 | V1.0 |
| 更新时间 | 2026-06-17 |
| 适用阶段 | MVP |
| 服务对象 | 前端、后端、数据库、运维 |

# 二、架构目标

本项目不是一次性导航模板，而是长期运营型 AI 内容平台。

架构设计目标：

### 高性能

首页速度快。

### SEO 友好

支持 SSR。

### 可扩展

未来支持：

* 会员；
* AI 推荐；
* API；
* 多语言；
* 广告系统。

### 易维护

降低后期维护成本。

### 易部署

支持：

* Vercel；
* Docker；
* 国内云服务器。

# 三、整体架构

采用：

### 前后端分离 + 单体服务架构

不是微服务。

原因：

MVP 阶段：

* 人员少；
* 功能集中；
* 运维简单；
* 开发效率最高。

整体结构：

用户

↓

Next.js 前端

↓

NestJS API

↓

PostgreSQL

↓

Redis

↓

对象存储

# 四、技术栈

## 前端

Next.js 15

React 19

TypeScript

Tailwind CSS

shadcn/ui

## 后端

NestJS

TypeScript

Prisma ORM

## 数据库

PostgreSQL

## 缓存

Redis

## 文件存储

S3 兼容对象存储

## 搜索

MVP：

PostgreSQL Full Text Search。

V2：

Typesense。

## 日志

Sentry。

## 部署

Docker。

# 五、为什么不用 WordPress？

原因：

### SEO 不够灵活；

### 数据结构受限制；

### 扩展困难；

### 后期性能差；

### 后台臃肿；

### API 不够优雅。

因此：

完全独立开发。

# 六、为什么不用微服务？

目前：

工具数量有限。

用户数量有限。

团队规模有限。

微服务会增加：

* 部署复杂度；
* 运维成本；
* 开发成本。

因此：

采用：

### Modular Monolith。

即：

单体 + 模块化。

# 七、前端架构

目录：

app/

components/

hooks/

lib/

services/

types/

store/

styles/

## 页面层

负责：

页面渲染。

## 组件层

负责：

复用 UI。

## Services

负责：

API 请求。

## Store

负责：

状态管理。

# 八、后端架构

采用：

NestJS Module。

模块：

AuthModule；

ToolModule；

CategoryModule；

TagModule；

RankModule；

NewsModule；

TopicModule；

UserModule；

FavoriteModule；

AdminModule；

SEO Module；

System Module。

# 九、数据库架构

核心实体：

Tool；

Category；

Tag；

User；

Favorite；

Rank；

Topic；

News；

Setting；

Banner；

AdminLog。

关系：

Tool

↓

Category

↓

Tag

↓

User

↓

Favorite。

# 十、缓存架构

Redis 用于：

### 热门工具；

### 首页缓存；

### 排行榜；

### 热门搜索；

### Session；

### 新闻缓存。

缓存时间：

首页：

30 分钟。

工具详情：

24 小时。

排行榜：

1 小时。

新闻：

30 分钟。

# 十一、搜索架构

MVP：

PostgreSQL Full Text。

支持：

名称；

简介；

标签；

分类。

V2：

Typesense。

支持：

拼写纠错；

联想搜索；

高亮。

# 十二、SEO 架构

使用：

Next.js SSR。

支持：

Metadata；

Open Graph；

JSON-LD；

Canonical；

Sitemap；

Robots。

SEO 页面：

工具；

分类；

标签；

专题；

资讯；

场景。

# 十三、文件架构

对象存储：

Logo；

截图；

封面；

新闻图片。

文件命名：

UUID。

支持：

WebP。

自动压缩。

# 十四、认证架构

JWT。

Access Token。

角色：

游客；

用户；

管理员；

超级管理员。

# 十五、后台架构

独立 Admin。

模块：

Dashboard；

工具管理；

分类管理；

标签管理；

资讯管理；

专题管理；

广告位管理；

SEO；

系统设置。

# 十六、日志架构

记录：

登录；

错误；

后台操作；

内容变更；

安全事件。

# 十七、监控架构

Sentry。

服务器监控。

数据库监控。

API 错误率。

# 十八、部署架构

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

对象存储

支持：

Docker Compose。

未来：

Kubernetes。

# 十九、备份策略

数据库：

每日备份。

文件：

每周备份。

保留：

30 天。

# 二十、未来扩展

V2：

Typesense。

评论系统。

评分系统。

工具提交。

邮件订阅。

V3：

会员。

广告系统。

AI 推荐。

多语言。

API 平台。

# 二十一、最终架构结论

采用：

### Next.js + NestJS + PostgreSQL + Redis

配合：

SSR + SEO + Redis 缓存 + Docker。

目标：

在保持开发效率的同时，支撑未来数十万页面规模。

版本：

V1.0。