# AI导航平台数据库设计文档 V1.1

# 一、文档信息

| 项目 | 内容 |
| --- | --- |
| 文档名称 | 数据库设计文档 |
| 项目名称 | AI导航平台 |
| 当前版本 | V1.1 |
| 更新时间 | 2026-06-17 |
| 数据库 | PostgreSQL |
| ORM | Prisma |
| 搜索引擎 | Typesense |
| 缓存 | Redis |
| 适用阶段 | MVP + GEO 增强版 |

# 二、本次版本更新说明

V1.1 相比 V1.0 的核心变化：

| 模块 | V1.0 | V1.1 |
| --- | --- | --- |
| 搜索 | PostgreSQL Full Text Search | Typesense 为主，PostgreSQL 为备份 |
| 工具详情 | 基础工具字段 | 增加内容化字段、GEO 字段、评分字段 |
| SEO | seo\_meta 表 | 增加 Programmatic SEO 页面支持 |
| GEO | 无 | 增加 AI 问题库、GEO 页面、AI 提及记录 |
| 页面类型 | 工具、分类、标签、资讯、专题、榜单 | 增加场景页、对比页、替代品页、最佳工具页、FAQ页、指南页 |
| 内容结构 | 工具导航数据 | 工具知识库数据 |
| AI 适配 | 无 | 支持 llms.txt、llms-full.txt、结构化答案 |
| 排行榜 | 手动榜单 | 增加混合评分字段 |
| 收藏 | 登录收藏 | 预留匿名收藏 |
| 后台运营 | 常规 CRUD | 增加 GEO 页面管理、AI 问题库管理、GEO 健康检查 |

# 三、数据库设计目标

数据库需要同时支撑：

1. AI 工具导航；
2. AI 工具详情页；
3. 分类与标签；
4. 工具搜索；
5. 用户登录与收藏；
6. 后台运营；
7. SEO；
8. Programmatic SEO；
9. GEO / AEO；
10. AI 问题库；
11. 场景页；
12. 对比页；
13. 替代品页；
14. 最佳工具页；
15. FAQ；
16. llms.txt；
17. Typesense 同步；
18. 排行榜；
19. 资讯；
20. 专题；
21. 商业化预留。

最终目标：

数据库不是只存“网址”，而是存“AI 工具知识资产”。

# 四、核心设计原则

## 4.1 Slug 优先

所有可公开访问页面必须有 slug。

包括：

* 工具；
* 分类；
* 标签；
* 资讯；
* 专题；
* 场景页；
* 对比页；
* 替代品页；
* 最佳工具页；
* 指南页；
* FAQ 页。

## 4.2 内容结构化

每个页面不只存正文，还要存：

* 摘要；
* 结论；
* FAQ；
* 推荐理由；
* 对比数据；
* 适合人群；
* 使用场景；
* 更新时间；
* SEO 信息；
* GEO 信息。

## 4.3 搜索独立索引

PostgreSQL 负责主数据。

Typesense 负责搜索。

Redis 负责缓存。

## 4.4 GEO 页面独立管理

GEO 页面不能完全依附工具表。

必须独立建表，支持：

* 场景页；
* 对比页；
* 替代品页；
* 最佳工具页；
* 指南页；
* FAQ页。

## 4.5 后台可运营

所有重要内容必须能在后台管理。

禁止所有内容都写死在代码里。

# 五、核心表清单 V1.1

| 表名 | 说明 | MVP |
| --- | --- | --- |
| users | 用户表 | 是 |
| admins | 管理员表 | 是 |
| tools | 工具主表 | 是 |
| tool\_contents | 工具内容扩展表 | 是 |
| tool\_faqs | 工具 FAQ 表 | 是 |
| tool\_screenshots | 工具截图表 | 是 |
| tool\_alternatives | 工具替代关系表 | 是 |
| categories | 分类表 | 是 |
| tags | 标签表 | 是 |
| tool\_categories | 工具-分类关联表 | 是 |
| tool\_tags | 工具-标签关联表 | 是 |
| favorites | 收藏表 | 是 |
| anonymous\_favorites | 匿名收藏预留表 | V1.1 |
| ranks | 榜单表 | 是 |
| rank\_items | 榜单明细表 | 是 |
| news | 资讯表 | 是 |
| news\_tools | 资讯-工具关联表 | 是 |
| topics | 专题表 | 是 |
| topic\_tools | 专题-工具关联表 | 是 |
| geo\_questions | AI 问题库 | 是 |
| geo\_pages | GEO 页面表 | 是 |
| geo\_page\_tools | GEO 页面-工具关联表 | 是 |
| geo\_page\_faqs | GEO 页面 FAQ 表 | 是 |
| geo\_mentions | AI 平台提及记录 | V1.1 |
| seo\_meta | SEO 元信息表 | 是 |
| search\_sync\_logs | Typesense 同步日志 | 是 |
| llms\_entries | llms.txt 内容索引表 | 是 |
| banners | 广告位表 | V1.1 |
| settings | 系统设置表 | 是 |
| admin\_logs | 后台操作日志 | 是 |
| tool\_visit\_logs | 工具访问日志 | 是 |
| search\_logs | 搜索日志 | 是 |

# 六、ER 图 V1.1

erDiagram
 User ||--o{ Favorite : creates
 Tool ||--o{ Favorite : collected\_by

 Tool ||--|| ToolContent : has
 Tool ||--o{ ToolFAQ : has
 Tool ||--o{ ToolScreenshot : has

 Tool }o--o{ Category : belongs\_to
 Tool }o--o{ Tag : has

 Tool ||--o{ ToolAlternative : has
 Tool ||--o{ ToolVisitLog : visited\_by

 Rank ||--o{ RankItem : includes
 Tool ||--o{ RankItem : ranked

 News }o--o{ Tool : related\_to
 Topic }o--o{ Tool : contains

 GeoQuestion ||--o{ GeoPage : generates
 GeoPage }o--o{ Tool : recommends
 GeoPage ||--o{ GeoPageFAQ : has

 SeoMeta ||--|| Tool : seo\_for
 SeoMeta ||--|| Category : seo\_for
 SeoMeta ||--|| Tag : seo\_for
 SeoMeta ||--|| News : seo\_for
 SeoMeta ||--|| Topic : seo\_for
 SeoMeta ||--|| GeoPage : seo\_for

 Admin ||--o{ AdminLog : writes

# 七、用户表 users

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

users.email unique
users.status
users.created\_at

# 八、管理员表 admins

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | UUID | PK | 管理员 ID |
| email | VARCHAR(255) | UNIQUE, NOT NULL | 管理员邮箱 |
| password\_hash | VARCHAR(255) | NOT NULL | 密码哈希 |
| name | VARCHAR(100) | NULL | 管理员名称 |
| role | VARCHAR(30) | DEFAULT admin | 管理员角色 |
| status | VARCHAR(30) | DEFAULT active | 状态 |
| last\_login\_at | TIMESTAMP | NULL | 最后登录 |
| created\_at | TIMESTAMP | NOT NULL | 创建时间 |
| updated\_at | TIMESTAMP | NOT NULL | 更新时间 |

角色：

admin
super\_admin
editor
reviewer

# 九、工具主表 tools

tools 表只放工具核心字段，避免过于臃肿。

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | UUID | PK | 工具 ID |
| name | VARCHAR(150) | NOT NULL | 工具名称 |
| slug | VARCHAR(180) | UNIQUE, NOT NULL | SEO URL |
| logo | TEXT | NULL | Logo |
| website | TEXT | NOT NULL | 官网 |
| short\_description | VARCHAR(300) | NOT NULL | 一句话简介 |
| pricing\_type | VARCHAR(50) | DEFAULT unknown | 定价类型 |
| is\_free | BOOLEAN | DEFAULT false | 是否免费 |
| support\_chinese | BOOLEAN | DEFAULT false | 是否支持中文 |
| need\_vpn | BOOLEAN | DEFAULT false | 是否需要科学上网 |
| is\_open\_source | BOOLEAN | DEFAULT false | 是否开源 |
| company | VARCHAR(150) | NULL | 公司 |
| country | VARCHAR(100) | NULL | 国家 |
| launch\_year | INT | NULL | 发布时间 |
| platforms | JSONB | NULL | Web / iOS / Android / API 等 |
| integrations | JSONB | NULL | 可集成平台 |
| ai\_models | JSONB | NULL | 底层模型，如 GPT、Claude、SD |
| target\_users | JSONB | NULL | 目标用户 |
| use\_cases | JSONB | NULL | 使用场景 |
| status | VARCHAR(30) | DEFAULT draft | 状态 |
| is\_featured | BOOLEAN | DEFAULT false | 是否推荐 |
| editor\_score | DECIMAL(5,2) | DEFAULT 0 | 编辑评分 |
| rating\_score | DECIMAL(5,2) | DEFAULT 0 | 用户评分预留 |
| popularity\_score | DECIMAL(8,2) | DEFAULT 0 | 热度分 |
| geo\_score | DECIMAL(8,2) | DEFAULT 0 | GEO 内容完整度分 |
| view\_count | INT | DEFAULT 0 | 浏览量 |
| click\_count | INT | DEFAULT 0 | 官网点击量 |
| favorite\_count | INT | DEFAULT 0 | 收藏数 |
| published\_at | TIMESTAMP | NULL | 发布时间 |
| created\_at | TIMESTAMP | NOT NULL | 创建时间 |
| updated\_at | TIMESTAMP | NOT NULL | 更新时间 |
| deleted\_at | TIMESTAMP | NULL | 软删除 |

## 9.1 pricing\_type 枚举

free
freemium
paid
trial
open\_source
unknown

## 9.2 status 枚举

draft
published
archived
rejected
pending\_review

## 9.3 tools 表核心索引

tools.slug unique
tools.status
tools.is\_free
tools.support\_chinese
tools.need\_vpn
tools.is\_open\_source
tools.is\_featured
tools.popularity\_score
tools.geo\_score
tools.view\_count
tools.click\_count
tools.favorite\_count
tools.created\_at
tools.published\_at

# 十、工具内容扩展表 tool\_contents

工具详情的长内容单独放表，避免 tools 表过大。

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | UUID | PK | 内容 ID |
| tool\_id | UUID | UNIQUE, FK | 工具 ID |
| description | TEXT | NULL | 详细介绍 |
| what\_is | TEXT | NULL | 什么是该工具 |
| features | JSONB | NULL | 核心功能 |
| pros | JSONB | NULL | 优点 |
| cons | JSONB | NULL | 缺点 |
| pricing\_summary | TEXT | NULL | 价格说明 |
| best\_for | JSONB | NULL | 最适合人群 |
| not\_for | JSONB | NULL | 不适合人群 |
| usage\_tips | TEXT | NULL | 使用建议 |
| alternatives\_text | TEXT | NULL | 替代品说明 |
| seo\_content | TEXT | NULL | SEO 长文内容 |
| geo\_summary | TEXT | NULL | GEO 一句话结论 |
| answer\_snippet | TEXT | NULL | AEO 直接答案 |
| source\_notes | TEXT | NULL | 数据来源说明 |
| last\_verified\_at | TIMESTAMP | NULL | 最近核验时间 |
| created\_at | TIMESTAMP | NOT NULL | 创建时间 |
| updated\_at | TIMESTAMP | NOT NULL | 更新时间 |

说明：

tool\_contents 是工具页 GEO/AEO 的核心表。

每个工具详情页应优先生成：

* geo\_summary；
* answer\_snippet；
* FAQ；
* pros / cons；
* best\_for；
* alternatives\_text。

# 十一、工具 FAQ 表 tool\_faqs

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | UUID | PK | FAQ ID |
| tool\_id | UUID | FK | 工具 ID |
| question | VARCHAR(255) | NOT NULL | 问题 |
| answer | TEXT | NOT NULL | 答案 |
| sort\_order | INT | DEFAULT 0 | 排序 |
| is\_geo\_question | BOOLEAN | DEFAULT false | 是否用于 GEO |
| status | VARCHAR(30) | DEFAULT active | 状态 |
| created\_at | TIMESTAMP | NOT NULL | 创建时间 |
| updated\_at | TIMESTAMP | NOT NULL | 更新时间 |

常见问题示例：

ChatGPT 免费吗？
ChatGPT 支持中文吗？
ChatGPT 有哪些替代品？
ChatGPT 适合国内用户吗？

# 十二、分类表 categories

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | UUID | PK | 分类 ID |
| name | VARCHAR(100) | NOT NULL | 分类名称 |
| slug | VARCHAR(120) | UNIQUE, NOT NULL | 分类 URL |
| description | TEXT | NULL | 分类说明 |
| intro\_content | TEXT | NULL | 分类介绍内容 |
| choosing\_guide | TEXT | NULL | 选择指南 |
| icon | TEXT | NULL | 图标 |
| parent\_id | UUID | NULL | 父级分类 |
| sort\_order | INT | DEFAULT 0 | 排序 |
| tool\_count | INT | DEFAULT 0 | 工具数量 |
| status | VARCHAR(30) | DEFAULT active | 状态 |
| created\_at | TIMESTAMP | NOT NULL | 创建时间 |
| updated\_at | TIMESTAMP | NOT NULL | 更新时间 |

说明：

分类页不仅是列表页，还应支持 GEO 内容：

* 分类定义；
* 适合人群；
* 选择建议；
* FAQ；
* 推荐工具。

# 十三、标签表 tags

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | UUID | PK | 标签 ID |
| name | VARCHAR(80) | NOT NULL | 标签名称 |
| slug | VARCHAR(100) | UNIQUE, NOT NULL | 标签 URL |
| description | TEXT | NULL | 标签说明 |
| intro\_content | TEXT | NULL | 标签介绍 |
| color | VARCHAR(30) | NULL | 标签颜色 |
| tool\_count | INT | DEFAULT 0 | 工具数量 |
| status | VARCHAR(30) | DEFAULT active | 状态 |
| created\_at | TIMESTAMP | NOT NULL | 创建时间 |
| updated\_at | TIMESTAMP | NOT NULL | 更新时间 |

# 十四、工具分类关联表 tool\_categories

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| tool\_id | UUID | FK | 工具 ID |
| category\_id | UUID | FK | 分类 ID |
| is\_primary | BOOLEAN | DEFAULT false | 是否主分类 |
| created\_at | TIMESTAMP | NOT NULL | 创建时间 |

联合唯一：

tool\_id + category\_id

# 十五、工具标签关联表 tool\_tags

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| tool\_id | UUID | FK | 工具 ID |
| tag\_id | UUID | FK | 标签 ID |
| created\_at | TIMESTAMP | NOT NULL | 创建时间 |

联合唯一：

tool\_id + tag\_id

# 十六、收藏表 favorites

登录用户收藏。

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | UUID | PK | 收藏 ID |
| user\_id | UUID | FK | 用户 ID |
| tool\_id | UUID | FK | 工具 ID |
| created\_at | TIMESTAMP | NOT NULL | 收藏时间 |

联合唯一：

user\_id + tool\_id

# 十七、匿名收藏预留表 anonymous\_favorites

V1.1 或 V2 开启。

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | UUID | PK | 收藏 ID |
| device\_id | VARCHAR(255) | NOT NULL | 设备标识 |
| tool\_id | UUID | FK | 工具 ID |
| user\_id | UUID | NULL | 登录合并后的用户 |
| created\_at | TIMESTAMP | NOT NULL | 创建时间 |
| merged\_at | TIMESTAMP | NULL | 合并时间 |

用途：

* 未登录用户可先收藏；
* 登录后合并收藏；
* 降低用户使用门槛。

# 十八、工具截图表 tool\_screenshots

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | UUID | PK | 截图 ID |
| tool\_id | UUID | FK | 工具 ID |
| image\_url | TEXT | NOT NULL | 图片地址 |
| alt | VARCHAR(255) | NULL | Alt 文本 |
| caption | VARCHAR(255) | NULL | 图片说明 |
| sort\_order | INT | DEFAULT 0 | 排序 |
| created\_at | TIMESTAMP | NOT NULL | 创建时间 |

# 十九、工具替代关系表 tool\_alternatives

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | UUID | PK | ID |
| tool\_id | UUID | FK | 当前工具 |
| alternative\_tool\_id | UUID | FK | 替代工具 |
| reason | VARCHAR(255) | NULL | 替代理由 |
| comparison\_note | TEXT | NULL | 对比说明 |
| sort\_order | INT | DEFAULT 0 | 排序 |
| created\_at | TIMESTAMP | NOT NULL | 创建时间 |

联合唯一：

tool\_id + alternative\_tool\_id

# 二十、访问日志表 tool\_visit\_logs

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | UUID | PK | 访问记录 |
| tool\_id | UUID | FK | 工具 |
| user\_id | UUID | NULL | 用户 |
| ip | VARCHAR(100) | NULL | IP |
| user\_agent | TEXT | NULL | UA |
| referrer | TEXT | NULL | 来源 |
| event\_type | VARCHAR(50) | DEFAULT view | view / click |
| created\_at | TIMESTAMP | NOT NULL | 访问时间 |

用途：

* 热门工具；
* 排行榜；
* 趋势分析；
* GEO 页面推荐。

# 二十一、搜索日志表 search\_logs

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | UUID | PK | 搜索记录 |
| keyword | VARCHAR(255) | NOT NULL | 搜索词 |
| user\_id | UUID | NULL | 用户 |
| ip | VARCHAR(100) | NULL | IP |
| result\_count | INT | DEFAULT 0 | 结果数量 |
| clicked\_tool\_id | UUID | NULL | 点击工具 |
| created\_at | TIMESTAMP | NOT NULL | 搜索时间 |

用途：

* 热门搜索；
* AI 问题库来源；
* GEO 页面选题；
* 搜索优化。

# 二十二、资讯表 news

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
| original\_url | TEXT | NULL | 原始链接 |
| status | VARCHAR(30) | DEFAULT draft | 状态 |
| is\_imported | BOOLEAN | DEFAULT false | 是否采集 |
| reviewed\_by | UUID | NULL | 审核人 |
| published\_at | TIMESTAMP | NULL | 发布时间 |
| created\_at | TIMESTAMP | NOT NULL | 创建时间 |
| updated\_at | TIMESTAMP | NOT NULL | 更新时间 |

# 二十三、资讯工具关联表 news\_tools

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| news\_id | UUID | FK | 资讯 |
| tool\_id | UUID | FK | 工具 |
| created\_at | TIMESTAMP | NOT NULL | 创建时间 |

# 二十四、专题表 topics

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

# 二十五、专题工具关联表 topic\_tools

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| topic\_id | UUID | FK | 专题 |
| tool\_id | UUID | FK | 工具 |
| sort\_order | INT | DEFAULT 0 | 排序 |
| reason | VARCHAR(255) | NULL | 推荐理由 |

# 二十六、榜单表 ranks

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | UUID | PK | 榜单 ID |
| name | VARCHAR(100) | NOT NULL | 榜单名称 |
| slug | VARCHAR(120) | UNIQUE | URL |
| type | VARCHAR(50) | NOT NULL | 榜单类型 |
| description | TEXT | NULL | 说明 |
| ranking\_rule | TEXT | NULL | 排名规则说明 |
| status | VARCHAR(30) | DEFAULT active | 状态 |
| updated\_rank\_at | TIMESTAMP | NULL | 最近计算时间 |
| created\_at | TIMESTAMP | NOT NULL | 创建时间 |
| updated\_at | TIMESTAMP | NOT NULL | 更新时间 |

# 二十七、榜单明细表 rank\_items

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | UUID | PK | 明细 ID |
| rank\_id | UUID | FK | 榜单 |
| tool\_id | UUID | FK | 工具 |
| position | INT | NOT NULL | 排名 |
| score | DECIMAL(8,2) | DEFAULT 0 | 综合分 |
| view\_score | DECIMAL(8,2) | DEFAULT 0 | 浏览分 |
| click\_score | DECIMAL(8,2) | DEFAULT 0 | 点击分 |
| favorite\_score | DECIMAL(8,2) | DEFAULT 0 | 收藏分 |
| editor\_score | DECIMAL(8,2) | DEFAULT 0 | 编辑分 |
| reason | VARCHAR(255) | NULL | 上榜理由 |
| created\_at | TIMESTAMP | NOT NULL | 创建时间 |

联合唯一：

rank\_id + tool\_id

# 二十八、AI 问题库 geo\_questions

GEO 的核心数据源。

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | UUID | PK | 问题 ID |
| question | VARCHAR(500) | NOT NULL | 用户可能向 AI 提出的问题 |
| slug | VARCHAR(220) | UNIQUE | 问题 slug |
| intent | VARCHAR(80) | NULL | 意图 |
| category\_id | UUID | NULL | 关联分类 |
| tag\_id | UUID | NULL | 关联标签 |
| priority | INT | DEFAULT 0 | 优先级 |
| source | VARCHAR(80) | NULL | 来源 |
| answer\_page\_url | TEXT | NULL | 对应落地页 |
| search\_volume | INT | NULL | 搜索热度 |
| ai\_query\_heat | INT | NULL | AI 提问热度 |
| status | VARCHAR(30) | DEFAULT draft | 状态 |
| created\_at | TIMESTAMP | NOT NULL | 创建时间 |
| updated\_at | TIMESTAMP | NOT NULL | 更新时间 |

intent 示例：

recommendation
comparison
alternative
how\_to
pricing
free\_tools
domestic\_tools

# 二十九、GEO 页面表 geo\_pages

统一承载：

* 场景页；
* 对比页；
* 替代品页；
* 最佳工具页；
* FAQ页；
* 指南页。

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | UUID | PK | 页面 ID |
| type | VARCHAR(50) | NOT NULL | 页面类型 |
| title | VARCHAR(220) | NOT NULL | 页面标题 |
| slug | VARCHAR(220) | UNIQUE | URL slug |
| summary | VARCHAR(500) | NULL | 摘要 |
| conclusion | TEXT | NULL | 一句话结论 |
| content | TEXT | NULL | Markdown 正文 |
| target\_question | VARCHAR(500) | NULL | 目标问题 |
| question\_id | UUID | NULL | 来源问题 |
| category\_id | UUID | NULL | 关联分类 |
| tag\_id | UUID | NULL | 关联标签 |
| comparison\_data | JSONB | NULL | 对比表数据 |
| recommendation\_logic | TEXT | NULL | 推荐逻辑 |
| data\_sources | JSONB | NULL | 数据来源 |
| status | VARCHAR(30) | DEFAULT draft | 状态 |
| geo\_score | DECIMAL(8,2) | DEFAULT 0 | GEO 健康分 |
| published\_at | TIMESTAMP | NULL | 发布时间 |
| last\_reviewed\_at | TIMESTAMP | NULL | 最近审核 |
| created\_at | TIMESTAMP | NOT NULL | 创建时间 |
| updated\_at | TIMESTAMP | NOT NULL | 更新时间 |

## 29.1 geo\_pages.type 枚举

scene
compare
alternative
best
faq
guide
industry
persona
pricing

URL 对应：

/scene/short-video
/compare/chatgpt-vs-claude
/alternative/chatgpt
/best/free-ai-video-tools
/guide/how-to-use-ai-video-tools

# 三十、GEO 页面工具关联表 geo\_page\_tools

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| geo\_page\_id | UUID | FK | GEO 页面 |
| tool\_id | UUID | FK | 工具 |
| role | VARCHAR(80) | NULL | 工具在页面中的角色 |
| reason | VARCHAR(255) | NULL | 推荐理由 |
| sort\_order | INT | DEFAULT 0 | 排序 |
| score | DECIMAL(8,2) | DEFAULT 0 | 页面内评分 |
| created\_at | TIMESTAMP | NOT NULL | 创建时间 |

role 示例：

best\_overall
free\_option
domestic\_option
beginner\_friendly
professional
alternative
comparison\_target

联合唯一：

geo\_page\_id + tool\_id

# 三十一、GEO 页面 FAQ 表 geo\_page\_faqs

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | UUID | PK | FAQ ID |
| geo\_page\_id | UUID | FK | GEO 页面 |
| question | VARCHAR(255) | NOT NULL | 问题 |
| answer | TEXT | NOT NULL | 答案 |
| sort\_order | INT | DEFAULT 0 | 排序 |
| created\_at | TIMESTAMP | NOT NULL | 创建时间 |
| updated\_at | TIMESTAMP | NOT NULL | 更新时间 |

# 三十二、AI 平台提及记录表 geo\_mentions

V1.1 可手动记录，V2 做自动监测。

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | UUID | PK | 记录 ID |
| platform | VARCHAR(80) | NOT NULL | AI 平台 |
| question | VARCHAR(500) | NOT NULL | 提问问题 |
| brand\_keyword | VARCHAR(100) | NULL | 品牌词 |
| mentioned | BOOLEAN | DEFAULT false | 是否提及本站 |
| rank\_position | INT | NULL | 提及位置 |
| answer\_excerpt | TEXT | NULL | 答案片段 |
| source\_urls | JSONB | NULL | AI 引用的来源 |
| competitors | JSONB | NULL | 出现的竞品 |
| checked\_at | TIMESTAMP | NOT NULL | 检查时间 |
| created\_at | TIMESTAMP | NOT NULL | 创建时间 |

platform 示例：

chatgpt
claude
gemini
perplexity
doubao
deepseek
kimi
qwen
wenxin
yuanbao

# 三十三、SEO 表 seo\_meta

通用 SEO 表，支持所有实体。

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
| robots | VARCHAR(80) | DEFAULT index,follow | robots |
| priority | DECIMAL(2,1) | DEFAULT 0.8 | sitemap priority |
| change\_freq | VARCHAR(30) | DEFAULT weekly | sitemap changefreq |
| created\_at | TIMESTAMP | NOT NULL | 创建时间 |
| updated\_at | TIMESTAMP | NOT NULL | 更新时间 |

entity\_type：

tool
category
tag
news
topic
rank
geo\_page
home

联合唯一：

entity\_type + entity\_id

# 三十四、Typesense 同步日志表 search\_sync\_logs

用于排查搜索索引同步问题。

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | UUID | PK | 同步 ID |
| entity\_type | VARCHAR(50) | NOT NULL | 实体类型 |
| entity\_id | UUID | NOT NULL | 实体 ID |
| action | VARCHAR(30) | NOT NULL | create/update/delete |
| status | VARCHAR(30) | NOT NULL | success/failed |
| error\_message | TEXT | NULL | 错误信息 |
| synced\_at | TIMESTAMP | NULL | 同步时间 |
| created\_at | TIMESTAMP | NOT NULL | 创建时间 |

# 三十五、llms.txt 内容索引表 llms\_entries

用于生成 /llms.txt 和 /llms-full.txt。

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | UUID | PK | 条目 ID |
| title | VARCHAR(200) | NOT NULL | 标题 |
| url | TEXT | NOT NULL | 页面 URL |
| description | VARCHAR(500) | NULL | 简短说明 |
| entity\_type | VARCHAR(50) | NULL | 实体类型 |
| entity\_id | UUID | NULL | 实体 ID |
| priority | INT | DEFAULT 0 | 优先级 |
| include\_in\_llms | BOOLEAN | DEFAULT true | 是否加入 llms.txt |
| include\_in\_full | BOOLEAN | DEFAULT true | 是否加入 llms-full.txt |
| created\_at | TIMESTAMP | NOT NULL | 创建时间 |
| updated\_at | TIMESTAMP | NOT NULL | 更新时间 |

优先加入：

* 重点分类；
* 榜单；
* 最佳工具页；
* 替代品页；
* 对比页；
* 工具详情页；
* 指南页。

# 三十六、广告位表 banners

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
| click\_count | INT | DEFAULT 0 | 点击量 |
| created\_at | TIMESTAMP | NOT NULL | 创建时间 |
| updated\_at | TIMESTAMP | NOT NULL | 更新时间 |

# 三十七、系统设置表 settings

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | UUID | PK | 设置 ID |
| key | VARCHAR(100) | UNIQUE | 配置键 |
| value | TEXT | NULL | 配置值 |
| type | VARCHAR(30) | DEFAULT text | 类型 |
| group | VARCHAR(50) | NULL | 分组 |
| description | VARCHAR(255) | NULL | 说明 |
| updated\_at | TIMESTAMP | NOT NULL | 更新时间 |

常用设置：

site\_name
site\_logo
site\_description
default\_seo\_title
default\_seo\_description
icp\_number
analytics\_code
llms\_intro
llms\_contact

# 三十八、后台日志表 admin\_logs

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

# 三十九、Typesense Collection 设计

## 39.1 tools collection

{
 "name": "tools",
 "fields": [
 { "name": "id", "type": "string" },
 { "name": "name", "type": "string" },
 { "name": "slug", "type": "string" },
 { "name": "shortDescription", "type": "string" },
 { "name": "description", "type": "string", "optional": true },
 { "name": "categories", "type": "string[]", "facet": true },
 { "name": "tags", "type": "string[]", "facet": true },
 { "name": "pricingType", "type": "string", "facet": true },
 { "name": "isFree", "type": "bool", "facet": true },
 { "name": "supportChinese", "type": "bool", "facet": true },
 { "name": "needVpn", "type": "bool", "facet": true },
 { "name": "isOpenSource", "type": "bool", "facet": true },
 { "name": "useCases", "type": "string[]", "facet": true },
 { "name": "targetUsers", "type": "string[]", "facet": true },
 { "name": "popularityScore", "type": "float" },
 { "name": "geoScore", "type": "float" },
 { "name": "createdAt", "type": "int64" },
 { "name": "updatedAt", "type": "int64" }
 ],
 "default\_sorting\_field": "popularityScore"
}

## 39.2 geo\_pages collection

{
 "name": "geo\_pages",
 "fields": [
 { "name": "id", "type": "string" },
 { "name": "title", "type": "string" },
 { "name": "slug", "type": "string" },
 { "name": "type", "type": "string", "facet": true },
 { "name": "summary", "type": "string" },
 { "name": "content", "type": "string" },
 { "name": "targetQuestion", "type": "string" },
 { "name": "relatedTools", "type": "string[]", "facet": true },
 { "name": "geoScore", "type": "float" },
 { "name": "publishedAt", "type": "int64" }
 ],
 "default\_sorting\_field": "geoScore"
}

## 39.3 news collection

{
 "name": "news",
 "fields": [
 { "name": "id", "type": "string" },
 { "name": "title", "type": "string" },
 { "name": "slug", "type": "string" },
 { "name": "summary", "type": "string" },
 { "name": "content", "type": "string" },
 { "name": "publishedAt", "type": "int64" }
 ],
 "default\_sorting\_field": "publishedAt"
}

# 四十、核心索引设计

必须创建：

tools.slug unique
tools.status
tools.is\_free
tools.support\_chinese
tools.need\_vpn
tools.is\_open\_source
tools.popularity\_score
tools.geo\_score

categories.slug unique
categories.status

tags.slug unique
tags.status

geo\_questions.slug unique
geo\_questions.intent
geo\_questions.priority
geo\_questions.status

geo\_pages.slug unique
geo\_pages.type
geo\_pages.status
geo\_pages.geo\_score
geo\_pages.published\_at

favorites.user\_id
favorites.tool\_id
favorites.user\_id + favorites.tool\_id unique

seo\_meta.entity\_type + seo\_meta.entity\_id unique

search\_logs.keyword
search\_logs.created\_at

search\_sync\_logs.entity\_type
search\_sync\_logs.entity\_id
search\_sync\_logs.status

llms\_entries.priority
llms\_entries.include\_in\_llms

# 四十一、数据状态规范

通用 status：

draft
published
archived
rejected
pending\_review
active
inactive
deleted

# 四十二、软删除规范

建议支持 deleted\_at 的表：

* users；
* tools；
* news；
* topics；
* geo\_pages。

# 四十三、MVP 必建表 V1.1

MVP 阶段必须实现：

users
admins
tools
tool\_contents
tool\_faqs
categories
tags
tool\_categories
tool\_tags
favorites
tool\_screenshots
tool\_alternatives
tool\_visit\_logs
search\_logs
news
news\_tools
topics
topic\_tools
ranks
rank\_items
geo\_questions
geo\_pages
geo\_page\_tools
geo\_page\_faqs
seo\_meta
search\_sync\_logs
llms\_entries
settings
admin\_logs

# 四十四、V1.1 / V2 扩展表

V1.1：

anonymous\_favorites
geo\_mentions
banners
comments
ratings
tool\_submissions
email\_subscriptions

V2：

memberships
payments
affiliate\_links
api\_keys
api\_usage\_logs
recommendation\_logs
geo\_monitoring\_tasks
geo\_reports

# 四十五、数据库与页面关系

| 页面 | 主表 | 关联表 |
| --- | --- | --- |
| 工具详情页 | tools | tool\_contents、tool\_faqs、tool\_tags、tool\_categories、seo\_meta |
| 分类页 | categories | tool\_categories、seo\_meta |
| 标签页 | tags | tool\_tags、seo\_meta |
| 资讯页 | news | news\_tools、seo\_meta |
| 专题页 | topics | topic\_tools、seo\_meta |
| 榜单页 | ranks | rank\_items、seo\_meta |
| 场景页 | geo\_pages | geo\_page\_tools、geo\_page\_faqs、seo\_meta |
| 对比页 | geo\_pages | geo\_page\_tools、geo\_page\_faqs、seo\_meta |
| 替代品页 | geo\_pages | geo\_page\_tools、geo\_page\_faqs、seo\_meta |
| 最佳工具页 | geo\_pages | geo\_page\_tools、geo\_page\_faqs、seo\_meta |
| llms.txt | llms\_entries | settings |

# 四十六、Prisma Schema 实施建议

建议模型分组：

User Models
Admin Models
Tool Models
Taxonomy Models
Content Models
Geo Models
Seo Models
Analytics Models
System Models

Prisma 开发顺序：

1. User / Admin；
2. Tool / Category / Tag；
3. ToolContent / ToolFAQ；
4. Favorites；
5. News / Topic；
6. Rank；
7. GeoQuestion / GeoPage；
8. SeoMeta；
9. SearchSyncLog / LlmsEntry；
10. Settings / AdminLog。

# 四十七、数据迁移策略

由于 V1.1 比 V1.0 增加大量字段，建议：

1. 新项目直接按 V1.1 建表；
2. 不再先实现 V1.0 再迁移；
3. MVP 可以部分字段暂时为空，但表结构一次性设计到位；
4. Typesense 同步可以后置，但字段必须预留；
5. GEO 页面可以先做少量模板页，但表必须提前建好。

# 四十八、验收标准

数据库设计通过标准：

* 支持工具、分类、标签、详情、FAQ；
* 支持工具多分类、多标签；
* 支持登录收藏；
* 支持匿名收藏预留；
* 支持资讯、专题、榜单；
* 支持 GEO 问题库；
* 支持 GEO 页面；
* 支持场景页、对比页、替代品页、最佳工具页；
* 支持 SEO 元信息；
* 支持 JSON-LD；
* 支持 llms.txt；
* 支持 Typesense 同步日志；
* 支持搜索日志；
* 支持后台操作日志；
* 支持排行榜混合评分；
* 支持未来会员、支付、广告、API 扩展；
* 所有公开页面均有 slug；
* 所有重要页面均可关联 SEO 信息。

# 四十九、最终结论

V1.1 数据库不再是普通导航站数据库，而是：

AI 工具知识库 + Programmatic SEO 数据库 + GEO / AEO 内容数据库。

它的核心价值是：

1. 存工具；
2. 存分类；
3. 存标签；
4. 存内容；
5. 存问题；
6. 存答案；
7. 存页面；
8. 存搜索索引同步状态；
9. 存 AI 引擎可理解的结构化信息。

这套数据库可以支撑本项目从普通 AI 导航平台升级为：

**AI 工具内容平台 + AI 搜索优化平台 + 可被 AI 引用的工具知识库。**

# 五十、版本记录

| 版本 | 日期 | 说明 |
| --- | --- | --- |
| V1.0 | 2026-06-17 | 完成基础数据库设计 |
| V1.1 | 2026-06-17 | 增加 Typesense、GEO/AEO、Programmatic SEO、AI 问题库、GEO 页面、llms.txt、工具内容化字段 |