# AI导航平台数据库设计文档 V1.0

# 一、文档信息

| 项目 | 内容 |
| --- | --- |
| 文档名称 | 数据库设计文档 |
| 项目名称 | AI导航平台 |
| 当前版本 | V1.0 |
| 更新时间 | 2026-06-17 |
| 数据库 | PostgreSQL |
| ORM | Prisma |
| 适用阶段 | MVP + V1.1 扩展 |

# 二、设计目标

数据库需要支撑：

* AI 工具收录；
* 分类体系；
* 标签体系；
* 工具详情页；
* 搜索；
* 排行榜；
* 用户注册登录；
* 用户收藏；
* AI 资讯；
* 专题内容；
* 后台管理；
* SEO；
* 广告位；
* 系统设置；
* 后续评论、评分、会员、工具提交扩展。

数据库设计原则：

1. Slug 唯一，便于 SEO；
2. 分类、标签与工具多对多；
3. 内容状态可控，支持草稿、发布、下架；
4. 支持后台运营；
5. 支持后续数据增长；
6. 支持搜索和排行榜；
7. 支持软删除；
8. 支持审计字段。

# 三、核心实体关系

主要实体：

* User 用户；
* Admin 管理员；
* Tool 工具；
* Category 分类；
* Tag 标签；
* Favorite 收藏；
* News 资讯；
* Topic 专题；
* Rank 榜单；
* SeoMeta SEO 信息；
* Banner 广告位；
* Setting 系统设置；
* AdminLog 后台操作日志。

# 四、ER 图

erDiagram
 User ||--o{ Favorite : creates
 Tool ||--o{ Favorite : collected\_by

 Tool }o--o{ Category : belongs\_to
 Tool }o--o{ Tag : has

 Tool ||--o{ ToolScreenshot : has
 Tool ||--o{ ToolAlternative : has
 Tool ||--o{ ToolVisitLog : visited\_by

 News }o--o{ Tool : related\_to
 Topic }o--o{ Tool : contains

 Rank ||--o{ RankItem : includes
 Tool ||--o{ RankItem : ranked

 Admin ||--o{ AdminLog : writes

 SeoMeta ||--|| Tool : seo\_for
 SeoMeta ||--|| Category : seo\_for
 SeoMeta ||--|| Tag : seo\_for
 SeoMeta ||--|| News : seo\_for
 SeoMeta ||--|| Topic : seo\_for

 User {
 uuid id PK
 string email
 string passwordHash
 string nickname
 string avatar
 string role
 datetime createdAt
 datetime updatedAt
 }

 Tool {
 uuid id PK
 string name
 string slug
 string logo
 string website
 string shortDescription
 text description
 string pricingType
 boolean isFree
 boolean supportChinese
 boolean needVpn
 string status
 int viewCount
 int favoriteCount
 datetime createdAt
 datetime updatedAt
 }

 Category {
 uuid id PK
 string name
 string slug
 string description
 uuid parentId
 int sortOrder
 string status
 }

 Tag {
 uuid id PK
 string name
 string slug
 string description
 }

 Favorite {
 uuid id PK
 uuid userId FK
 uuid toolId FK
 datetime createdAt
 }

 News {
 uuid id PK
 string title
 string slug
 text content
 string source
 string status
 datetime publishedAt
 }

 Topic {
 uuid id PK
 string title
 string slug
 text content
 string status
 }

 Rank {
 uuid id PK
 string name
 string slug
 string type
 }

 RankItem {
 uuid id PK
 uuid rankId FK
 uuid toolId FK
 int position
 int score
 }

 SeoMeta {
 uuid id PK
 string entityType
 uuid entityId
 string title
 string description
 string keywords
 string canonicalUrl
 }

# 五、表清单

| 表名 | 说明 | MVP |
| --- | --- | --- |
| users | 用户表 | 是 |
| admins | 管理员表 | 是 |
| tools | 工具主表 | 是 |
| categories | 分类表 | 是 |
| tags | 标签表 | 是 |
| tool\_categories | 工具-分类关联表 | 是 |
| tool\_tags | 工具-标签关联表 | 是 |
| favorites | 收藏表 | 是 |
| tool\_screenshots | 工具截图表 | 是 |
| tool\_alternatives | 替代工具表 | 是 |
| tool\_visit\_logs | 工具访问日志 | 是 |
| news | 资讯表 | 是 |
| news\_tools | 资讯-工具关联表 | 是 |
| topics | 专题表 | V1.1 |
| topic\_tools | 专题-工具关联表 | V1.1 |
| ranks | 榜单表 | 是 |
| rank\_items | 榜单明细表 | 是 |
| seo\_meta | SEO 信息表 | 是 |
| banners | 广告位表 | V1.1 |
| settings | 系统设置表 | 是 |
| admin\_logs | 后台日志表 | 是 |

# 六、用户表 users

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | UUID | PK | 用户 ID |
| email | VARCHAR(255) | UNIQUE, NOT NULL | 邮箱 |
| password\_hash | VARCHAR(255) | NOT NULL | 密码哈希 |
| nickname | VARCHAR(100) | NULL | 昵称 |
| avatar | TEXT | NULL | 头像 |
| role | VARCHAR(30) | DEFAULT user | 用户角色 |
| status | VARCHAR(30) | DEFAULT active | 用户状态 |
| last\_login\_at | TIMESTAMP | NULL | 最后登录时间 |
| created\_at | TIMESTAMP | NOT NULL | 创建时间 |
| updated\_at | TIMESTAMP | NOT NULL | 更新时间 |
| deleted\_at | TIMESTAMP | NULL | 软删除时间 |

索引：

* email unique；
* status；
* created\_at。

# 七、管理员表 admins

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | UUID | PK | 管理员 ID |
| email | VARCHAR(255) | UNIQUE | 管理员邮箱 |
| password\_hash | VARCHAR(255) | NOT NULL | 密码哈希 |
| name | VARCHAR(100) | NULL | 管理员名称 |
| role | VARCHAR(30) | DEFAULT admin | 管理员角色 |
| status | VARCHAR(30) | DEFAULT active | 状态 |
| last\_login\_at | TIMESTAMP | NULL | 最后登录 |
| created\_at | TIMESTAMP | NOT NULL | 创建时间 |
| updated\_at | TIMESTAMP | NOT NULL | 更新时间 |

角色：

* admin；
* super\_admin。

# 八、工具表 tools

核心表。

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | UUID | PK | 工具 ID |
| name | VARCHAR(150) | NOT NULL | 工具名称 |
| slug | VARCHAR(180) | UNIQUE, NOT NULL | SEO URL |
| logo | TEXT | NULL | Logo |
| website | TEXT | NOT NULL | 官网 |
| short\_description | VARCHAR(300) | NOT NULL | 短描述 |
| description | TEXT | NULL | 详情介绍 |
| pricing\_type | VARCHAR(50) | DEFAULT unknown | 定价类型 |
| is\_free | BOOLEAN | DEFAULT false | 是否免费 |
| support\_chinese | BOOLEAN | DEFAULT false | 是否支持中文 |
| need\_vpn | BOOLEAN | DEFAULT false | 是否需要科学上网 |
| company | VARCHAR(150) | NULL | 公司 |
| country | VARCHAR(100) | NULL | 国家 |
| launch\_year | INT | NULL | 发布时间 |
| status | VARCHAR(30) | DEFAULT draft | 状态 |
| is\_featured | BOOLEAN | DEFAULT false | 是否推荐 |
| view\_count | INT | DEFAULT 0 | 浏览量 |
| click\_count | INT | DEFAULT 0 | 官网点击量 |
| favorite\_count | INT | DEFAULT 0 | 收藏数 |
| score | DECIMAL(5,2) | DEFAULT 0 | 综合分 |
| published\_at | TIMESTAMP | NULL | 发布时间 |
| created\_at | TIMESTAMP | NOT NULL | 创建时间 |
| updated\_at | TIMESTAMP | NOT NULL | 更新时间 |
| deleted\_at | TIMESTAMP | NULL | 软删除 |

pricing\_type：

* free；
* freemium；
* paid；
* trial；
* unknown。

status：

* draft；
* published；
* archived；
* rejected。

索引：

* slug unique；
* status；
* is\_featured；
* is\_free；
* support\_chinese；
* need\_vpn；
* view\_count；
* favorite\_count；
* created\_at；
* published\_at。

# 九、分类表 categories

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | UUID | PK | 分类 ID |
| name | VARCHAR(100) | NOT NULL | 分类名称 |
| slug | VARCHAR(120) | UNIQUE, NOT NULL | 分类 URL |
| description | TEXT | NULL | 分类说明 |
| icon | TEXT | NULL | 图标 |
| parent\_id | UUID | NULL | 父级分类 |
| sort\_order | INT | DEFAULT 0 | 排序 |
| status | VARCHAR(30) | DEFAULT active | 状态 |
| created\_at | TIMESTAMP | NOT NULL | 创建时间 |
| updated\_at | TIMESTAMP | NOT NULL | 更新时间 |

支持一级、二级分类。

# 十、标签表 tags

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | UUID | PK | 标签 ID |
| name | VARCHAR(80) | NOT NULL | 标签名称 |
| slug | VARCHAR(100) | UNIQUE, NOT NULL | 标签 URL |
| description | TEXT | NULL | 标签说明 |
| color | VARCHAR(30) | NULL | 标签颜色 |
| status | VARCHAR(30) | DEFAULT active | 状态 |
| created\_at | TIMESTAMP | NOT NULL | 创建时间 |
| updated\_at | TIMESTAMP | NOT NULL | 更新时间 |

# 十一、工具分类关联表 tool\_categories

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| tool\_id | UUID | FK | 工具 ID |
| category\_id | UUID | FK | 分类 ID |
| created\_at | TIMESTAMP | NOT NULL | 创建时间 |

联合唯一：

tool\_id + category\_id。

# 十二、工具标签关联表 tool\_tags

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| tool\_id | UUID | FK | 工具 ID |
| tag\_id | UUID | FK | 标签 ID |
| created\_at | TIMESTAMP | NOT NULL | 创建时间 |

联合唯一：

tool\_id + tag\_id。

# 十三、收藏表 favorites

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | UUID | PK | 收藏 ID |
| user\_id | UUID | FK | 用户 ID |
| tool\_id | UUID | FK | 工具 ID |
| created\_at | TIMESTAMP | NOT NULL | 收藏时间 |

联合唯一：

user\_id + tool\_id。

# 十四、工具截图表 tool\_screenshots

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | UUID | PK | 截图 ID |
| tool\_id | UUID | FK | 工具 ID |
| image\_url | TEXT | NOT NULL | 图片地址 |
| alt | VARCHAR(255) | NULL | Alt 文本 |
| sort\_order | INT | DEFAULT 0 | 排序 |
| created\_at | TIMESTAMP | NOT NULL | 创建时间 |

# 十五、替代工具表 tool\_alternatives

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | UUID | PK | ID |
| tool\_id | UUID | FK | 当前工具 |
| alternative\_tool\_id | UUID | FK | 替代工具 |
| reason | VARCHAR(255) | NULL | 替代理由 |
| sort\_order | INT | DEFAULT 0 | 排序 |

联合唯一：

tool\_id + alternative\_tool\_id。

# 十六、访问日志表 tool\_visit\_logs

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | UUID | PK | 访问记录 |
| tool\_id | UUID | FK | 工具 |
| user\_id | UUID | NULL | 用户 |
| ip | VARCHAR(100) | NULL | IP |
| user\_agent | TEXT | NULL | UA |
| referrer | TEXT | NULL | 来源 |
| created\_at | TIMESTAMP | NOT NULL | 访问时间 |

用途：

* 统计热度；
* 排行榜计算；
* 工具趋势。

# 十七、资讯表 news

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | UUID | PK | 资讯 ID |
| title | VARCHAR(200) | NOT NULL | 标题 |
| slug | VARCHAR(220) | UNIQUE | URL |
| summary | VARCHAR(500) | NULL | 摘要 |
| content | TEXT | NOT NULL | 正文 |
| cover | TEXT | NULL | 封面 |
| source\_name | VARCHAR(100) | NULL | 来源名称 |
| source\_url | TEXT | NULL | 来源链接 |
| status | VARCHAR(30) | DEFAULT draft | 状态 |
| published\_at | TIMESTAMP | NULL | 发布时间 |
| created\_at | TIMESTAMP | NOT NULL | 创建时间 |
| updated\_at | TIMESTAMP | NOT NULL | 更新时间 |

# 十八、资讯工具关联表 news\_tools

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| news\_id | UUID | FK | 资讯 |
| tool\_id | UUID | FK | 工具 |
| created\_at | TIMESTAMP | NOT NULL | 创建时间 |

# 十九、专题表 topics

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | UUID | PK | 专题 ID |
| title | VARCHAR(200) | NOT NULL | 标题 |
| slug | VARCHAR(220) | UNIQUE | URL |
| summary | VARCHAR(500) | NULL | 摘要 |
| content | TEXT | NULL | 正文 |
| cover | TEXT | NULL | 封面 |
| status | VARCHAR(30) | DEFAULT draft | 状态 |
| published\_at | TIMESTAMP | NULL | 发布时间 |
| created\_at | TIMESTAMP | NOT NULL | 创建时间 |
| updated\_at | TIMESTAMP | NOT NULL | 更新时间 |

# 二十、专题工具关联表 topic\_tools

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| topic\_id | UUID | FK | 专题 |
| tool\_id | UUID | FK | 工具 |
| sort\_order | INT | DEFAULT 0 | 排序 |

# 二十一、榜单表 ranks

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | UUID | PK | 榜单 ID |
| name | VARCHAR(100) | NOT NULL | 榜单名称 |
| slug | VARCHAR(120) | UNIQUE | URL |
| type | VARCHAR(50) | NOT NULL | 榜单类型 |
| description | TEXT | NULL | 说明 |
| status | VARCHAR(30) | DEFAULT active | 状态 |
| created\_at | TIMESTAMP | NOT NULL | 创建时间 |
| updated\_at | TIMESTAMP | NOT NULL | 更新时间 |

type：

* top100；
* week；
* month；
* free；
* china；
* video；
* code；
* agent。

# 二十二、榜单明细表 rank\_items

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | UUID | PK | 明细 ID |
| rank\_id | UUID | FK | 榜单 |
| tool\_id | UUID | FK | 工具 |
| position | INT | NOT NULL | 排名 |
| score | DECIMAL(8,2) | DEFAULT 0 | 分数 |
| reason | VARCHAR(255) | NULL | 上榜理由 |
| created\_at | TIMESTAMP | NOT NULL | 创建时间 |

联合唯一：

rank\_id + tool\_id。

# 二十三、SEO 表 seo\_meta

通用 SEO 表。

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | UUID | PK | SEO ID |
| entity\_type | VARCHAR(50) | NOT NULL | 实体类型 |
| entity\_id | UUID | NOT NULL | 实体 ID |
| title | VARCHAR(255) | NULL | SEO Title |
| description | VARCHAR(500) | NULL | SEO Description |
| keywords | VARCHAR(500) | NULL | SEO Keywords |
| canonical\_url | TEXT | NULL | Canonical |
| og\_title | VARCHAR(255) | NULL | OG Title |
| og\_description | VARCHAR(500) | NULL | OG Description |
| og\_image | TEXT | NULL | OG Image |
| json\_ld | JSONB | NULL | 结构化数据 |
| created\_at | TIMESTAMP | NOT NULL | 创建时间 |
| updated\_at | TIMESTAMP | NOT NULL | 更新时间 |

联合唯一：

entity\_type + entity\_id。

# 二十四、广告位表 banners

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | UUID | PK | 广告 ID |
| title | VARCHAR(150) | NOT NULL | 广告标题 |
| image | TEXT | NULL | 图片 |
| link\_url | TEXT | NULL | 跳转地址 |
| position | VARCHAR(80) | NOT NULL | 广告位 |
| status | VARCHAR(30) | DEFAULT active | 状态 |
| start\_at | TIMESTAMP | NULL | 开始时间 |
| end\_at | TIMESTAMP | NULL | 结束时间 |
| sort\_order | INT | DEFAULT 0 | 排序 |

position：

* home\_hero；
* home\_sidebar；
* category\_top；
* tool\_detail；
* news\_detail。

# 二十五、系统设置表 settings

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | UUID | PK | 设置 ID |
| key | VARCHAR(100) | UNIQUE | 配置键 |
| value | TEXT | NULL | 配置值 |
| type | VARCHAR(30) | DEFAULT text | 类型 |
| group | VARCHAR(50) | NULL | 分组 |
| description | VARCHAR(255) | NULL | 说明 |
| updated\_at | TIMESTAMP | NOT NULL | 更新时间 |

# 二十六、后台日志表 admin\_logs

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | UUID | PK | 日志 ID |
| admin\_id | UUID | FK | 管理员 |
| action | VARCHAR(100) | NOT NULL | 操作 |
| entity\_type | VARCHAR(50) | NULL | 对象类型 |
| entity\_id | UUID | NULL | 对象 ID |
| detail | JSONB | NULL | 详情 |
| ip | VARCHAR(100) | NULL | IP |
| user\_agent | TEXT | NULL | UA |
| created\_at | TIMESTAMP | NOT NULL | 创建时间 |

# 二十七、搜索设计

MVP：

PostgreSQL Full Text Search。

搜索字段：

* tools.name；
* tools.short\_description；
* tools.description；
* categories.name；
* tags.name。

建议增加搜索向量字段：

search\_vector tsvector

并建立 GIN 索引。

# 二十八、核心索引设计

必须索引：

tools.slug
tools.status
tools.is\_free
tools.support\_chinese
tools.need\_vpn
tools.view\_count
tools.favorite\_count
categories.slug
tags.slug
news.slug
topics.slug
users.email
favorites.user\_id
favorites.tool\_id

# 二十九、数据状态规范

常用 status：

draft
published
archived
rejected
active
inactive
deleted

# 三十、软删除规范

重要表建议支持：

deleted\_at。

包括：

* users；
* tools；
* news；
* topics。

# 三十一、MVP 必建表

MVP 阶段必须实现：

* users；
* admins；
* tools；
* categories；
* tags；
* tool\_categories；
* tool\_tags；
* favorites；
* tool\_screenshots；
* tool\_alternatives；
* tool\_visit\_logs；
* news；
* news\_tools；
* ranks；
* rank\_items；
* seo\_meta；
* settings；
* admin\_logs。

# 三十二、后续扩展表

V1.1：

* topics；
* topic\_tools；
* banners；
* comments；
* ratings；
* tool\_submissions；
* email\_subscriptions。

V2：

* memberships；
* payments；
* affiliate\_links；
* api\_keys；
* api\_usage\_logs；
* recommendation\_logs。

# 三十三、验收标准

数据库设计通过标准：

* 所有 MVP 功能均有对应数据表；
* 工具、分类、标签支持多对多；
* Slug 唯一；
* 收藏不能重复；
* 工具可软删除；
* SEO 信息可配置；
* 后台操作可追踪；
* 支持排行榜；
* 支持资讯关联工具；
* 支持搜索索引；
* 支持未来评论、评分、会员扩展。

# 三十四、版本记录

| 版本 | 日期 | 说明 |
| --- | --- | --- |
| V1.0 | 2026-06-17 | 完成 AI导航平台数据库设计初稿 |