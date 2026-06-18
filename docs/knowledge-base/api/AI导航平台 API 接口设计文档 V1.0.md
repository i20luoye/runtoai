# AI导航平台 API 接口设计文档 V1.0

# 一、文档信息

| 项目 | 内容 |
| --- | --- |
| 文档名称 | API 接口设计文档 |
| 项目名称 | AI导航平台 |
| 当前版本 | V1.0 |
| 更新时间 | 2026-06-17 |
| 后端框架 | NestJS |
| 接口风格 | RESTful API |
| 数据格式 | JSON |
| 认证方式 | JWT |
| 适用对象 | 前端、后端、测试、运维 |

# 二、接口设计原则

1. 使用 RESTful 风格；
2. 使用统一返回结构；
3. 使用统一错误码；
4. 前台接口与后台接口分离；
5. 公开接口可匿名访问；
6. 用户接口需要 JWT；
7. 管理员接口需要 Admin Token；
8. 所有接口使用 HTTPS；
9. 分页、筛选、排序参数统一；
10. 接口路径清晰、稳定、便于维护。

# 三、接口基础规范

## 3.1 Base URL

开发环境：

http://localhost:3001/api

测试环境：

https://test-api.example.com/api

生产环境：

https://api.example.com/api

## 3.2 请求格式

Content-Type: application/json

## 3.3 认证 Header

Authorization: Bearer <token>

## 3.4 统一返回结构

成功：

{
 "success": true,
 "code": 0,
 "message": "success",
 "data": {}
}

失败：

{
 "success": false,
 "code": 40001,
 "message": "参数错误",
 "data": null
}

分页：

{
 "success": true,
 "code": 0,
 "message": "success",
 "data": {
 "items": [],
 "pagination": {
 "page": 1,
 "pageSize": 20,
 "total": 100,
 "totalPages": 5
 }
 }
}

# 四、通用分页参数

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| page | number | 1 | 当前页 |
| pageSize | number | 20 | 每页数量 |
| sortBy | string | createdAt | 排序字段 |
| order | string | desc | asc / desc |

# 五、通用错误码

| code | 说明 |
| --- | --- |
| 0 | 成功 |
| 40001 | 参数错误 |
| 40002 | 数据不存在 |
| 40003 | 数据已存在 |
| 40101 | 未登录 |
| 40102 | Token 无效 |
| 40301 | 无权限 |
| 40401 | 接口不存在 |
| 40901 | 数据冲突 |
| 42901 | 请求过于频繁 |
| 50001 | 服务器错误 |

# 六、公开接口

## 6.1 获取首页数据

GET /home

说明：

获取首页所需全部模块数据。

返回：

{
 "hero": {},
 "featuredTools": [],
 "latestTools": [],
 "categories": [],
 "rankings": [],
 "news": [],
 "topics": []
}

权限：

游客可访问。

## 6.2 获取工具列表

GET /tools

参数：

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| page | number | 页码 |
| pageSize | number | 每页数量 |
| category | string | 分类 slug |
| tag | string | 标签 slug |
| keyword | string | 搜索关键词 |
| isFree | boolean | 是否免费 |
| supportChinese | boolean | 是否支持中文 |
| needVpn | boolean | 是否需要科学上网 |
| sortBy | string | 排序 |

返回：

{
 "items": [
 {
 "id": "uuid",
 "name": "ChatGPT",
 "slug": "chatgpt",
 "logo": "",
 "shortDescription": "",
 "pricingType": "freemium",
 "isFree": true,
 "supportChinese": true,
 "needVpn": false,
 "viewCount": 1000
 }
 ],
 "pagination": {}
}

## 6.3 获取工具详情

GET /tools/:slug

返回：

{
 "id": "uuid",
 "name": "ChatGPT",
 "slug": "chatgpt",
 "logo": "",
 "website": "",
 "shortDescription": "",
 "description": "",
 "pricingType": "freemium",
 "isFree": true,
 "supportChinese": true,
 "needVpn": false,
 "categories": [],
 "tags": [],
 "screenshots": [],
 "alternatives": [],
 "relatedNews": [],
 "seo": {}
}

异常：

* 工具不存在：404。

## 6.4 搜索工具

GET /search

参数：

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| q | string | 搜索关键词 |
| page | number | 页码 |
| pageSize | number | 数量 |
| category | string | 分类 |
| tag | string | 标签 |

返回：

{
 "keyword": "chatgpt",
 "items": [],
 "pagination": {}
}

## 6.5 获取分类列表

GET /categories

返回：

[
 {
 "id": "uuid",
 "name": "AI视频",
 "slug": "ai-video",
 "description": "",
 "icon": "",
 "children": []
 }
]

## 6.6 获取分类详情

GET /categories/:slug

返回：

{
 "id": "uuid",
 "name": "AI视频",
 "slug": "ai-video",
 "description": "",
 "tools": [],
 "seo": {}
}

## 6.7 获取标签列表

GET /tags

返回：

[
 {
 "id": "uuid",
 "name": "免费",
 "slug": "free"
 }
]

## 6.8 获取标签详情

GET /tags/:slug

返回：

{
 "id": "uuid",
 "name": "免费",
 "slug": "free",
 "tools": [],
 "seo": {}
}

## 6.9 获取排行榜列表

GET /ranks

返回：

[
 {
 "id": "uuid",
 "name": "Top100",
 "slug": "top100",
 "type": "top100"
 }
]

## 6.10 获取排行榜详情

GET /ranks/:slug

返回：

{
 "id": "uuid",
 "name": "Top100",
 "slug": "top100",
 "items": []
}

## 6.11 获取资讯列表

GET /news

参数：

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| page | number | 页码 |
| pageSize | number | 每页数量 |
| category | string | 分类 |
| keyword | string | 搜索 |

返回：

{
 "items": [],
 "pagination": {}
}

## 6.12 获取资讯详情

GET /news/:slug

返回：

{
 "id": "uuid",
 "title": "",
 "slug": "",
 "summary": "",
 "content": "",
 "cover": "",
 "sourceName": "",
 "sourceUrl": "",
 "publishedAt": "",
 "relatedTools": [],
 "seo": {}
}

## 6.13 获取专题列表

GET /topics

## 6.14 获取专题详情

GET /topics/:slug

## 6.15 官网点击统计

POST /tools/:id/click

说明：

用户点击工具官网时记录点击次数。

返回：

{
 "clickCount": 1001
}

# 七、用户认证接口

## 7.1 用户注册

POST /auth/register

请求：

{
 "email": "user@example.com",
 "password": "12345678",
 "nickname": "Damon"
}

返回：

{
 "user": {
 "id": "uuid",
 "email": "user@example.com",
 "nickname": "Damon"
 },
 "token": "jwt-token"
}

## 7.2 用户登录

POST /auth/login

请求：

{
 "email": "user@example.com",
 "password": "12345678"
}

返回：

{
 "user": {},
 "token": "jwt-token"
}

## 7.3 获取当前用户

GET /auth/me

权限：

登录用户。

返回：

{
 "id": "uuid",
 "email": "",
 "nickname": "",
 "avatar": ""
}

## 7.4 退出登录

POST /auth/logout

# 八、用户中心接口

## 8.1 获取我的收藏

GET /user/favorites

权限：

登录用户。

返回：

{
 "items": [],
 "pagination": {}
}

## 8.2 添加收藏

POST /user/favorites

请求：

{
 "toolId": "uuid"
}

返回：

{
 "favorite": true
}

## 8.3 取消收藏

DELETE /user/favorites/:toolId

返回：

{
 "favorite": false
}

## 8.4 更新个人资料

PATCH /user/profile

请求：

{
 "nickname": "Damon",
 "avatar": ""
}

## 8.5 获取浏览历史

GET /user/history

V1.1。

# 九、后台认证接口

## 9.1 管理员登录

POST /admin/auth/login

请求：

{
 "email": "admin@example.com",
 "password": "password"
}

返回：

{
 "admin": {},
 "token": "admin-jwt-token"
}

## 9.2 获取管理员信息

GET /admin/auth/me

权限：

管理员。

# 十、后台工具管理接口

## 10.1 获取工具列表

GET /admin/tools

参数：

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| page | number | 页码 |
| pageSize | number | 每页 |
| status | string | 状态 |
| keyword | string | 搜索 |

## 10.2 新增工具

POST /admin/tools

请求：

{
 "name": "ChatGPT",
 "slug": "chatgpt",
 "website": "https://chatgpt.com",
 "logo": "",
 "shortDescription": "",
 "description": "",
 "pricingType": "freemium",
 "isFree": true,
 "supportChinese": true,
 "needVpn": false,
 "categoryIds": [],
 "tagIds": [],
 "seo": {}
}

## 10.3 获取工具详情

GET /admin/tools/:id

## 10.4 更新工具

PATCH /admin/tools/:id

## 10.5 删除工具

DELETE /admin/tools/:id

说明：

软删除。

## 10.6 上下架工具

PATCH /admin/tools/:id/status

请求：

{
 "status": "published"
}

# 十一、后台分类管理接口

## 11.1 分类列表

GET /admin/categories

## 11.2 新增分类

POST /admin/categories

请求：

{
 "name": "AI视频",
 "slug": "ai-video",
 "description": "",
 "parentId": null,
 "sortOrder": 0
}

## 11.3 更新分类

PATCH /admin/categories/:id

## 11.4 删除分类

DELETE /admin/categories/:id

# 十二、后台标签管理接口

## 12.1 标签列表

GET /admin/tags

## 12.2 新增标签

POST /admin/tags

## 12.3 更新标签

PATCH /admin/tags/:id

## 12.4 删除标签

DELETE /admin/tags/:id

# 十三、后台资讯管理接口

## 13.1 资讯列表

GET /admin/news

## 13.2 新增资讯

POST /admin/news

## 13.3 更新资讯

PATCH /admin/news/:id

## 13.4 删除资讯

DELETE /admin/news/:id

## 13.5 发布资讯

PATCH /admin/news/:id/status

# 十四、后台榜单管理接口

## 14.1 榜单列表

GET /admin/ranks

## 14.2 新增榜单

POST /admin/ranks

## 14.3 更新榜单

PATCH /admin/ranks/:id

## 14.4 管理榜单工具

PUT /admin/ranks/:id/items

请求：

{
 "items": [
 {
 "toolId": "uuid",
 "position": 1,
 "score": 98,
 "reason": "热门 AI 聊天工具"
 }
 ]
}

# 十五、后台 SEO 接口

## 15.1 获取 SEO 信息

GET /admin/seo

参数：

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| entityType | string | tool/category/tag/news/topic |
| entityId | string | 实体 ID |

## 15.2 保存 SEO 信息

PUT /admin/seo

请求：

{
 "entityType": "tool",
 "entityId": "uuid",
 "title": "",
 "description": "",
 "keywords": "",
 "canonicalUrl": "",
 "ogTitle": "",
 "ogDescription": "",
 "ogImage": "",
 "jsonLd": {}
}

# 十六、后台系统设置接口

## 16.1 获取设置

GET /admin/settings

## 16.2 更新设置

PUT /admin/settings

请求：

{
 "siteName": "AI导航平台",
 "siteLogo": "",
 "icp": "",
 "analyticsCode": "",
 "footerLinks": []
}

# 十七、文件上传接口

## 17.1 上传图片

POST /admin/upload/image

格式：

multipart/form-data

返回：

{
 "url": "https://cdn.example.com/xxx.webp"
}

限制：

* jpg；
* png；
* webp；
* gif；
* 单文件 ≤ 5MB。

# 十八、Sitemap 接口

## 18.1 获取 Sitemap

GET /sitemap.xml

## 18.2 获取 Robots

GET /robots.txt

# 十九、接口权限矩阵

| 接口类型 | 游客 | 用户 | 管理员 |
| --- | --- | --- | --- |
| 首页 | ✅ | ✅ | ✅ |
| 工具列表 | ✅ | ✅ | ✅ |
| 工具详情 | ✅ | ✅ | ✅ |
| 搜索 | ✅ | ✅ | ✅ |
| 分类 | ✅ | ✅ | ✅ |
| 标签 | ✅ | ✅ | ✅ |
| 榜单 | ✅ | ✅ | ✅ |
| 新闻 | ✅ | ✅ | ✅ |
| 收藏 | ❌ | ✅ | ✅ |
| 用户中心 | ❌ | ✅ | ✅ |
| 后台管理 | ❌ | ❌ | ✅ |
| 系统设置 | ❌ | ❌ | ✅ |

# 二十、OpenAPI 示例

openapi: 3.0.0
info:
 title: AI导航平台 API
 version: 1.0.0
servers:
 - url: https://api.example.com/api
paths:
 /tools:
 get:
 summary: 获取工具列表
 parameters:
 - name: keyword
 in: query
 schema:
 type: string
 - name: category
 in: query
 schema:
 type: string
 responses:
 "200":
 description: success

# 二十一、MVP 必须完成接口

MVP 必做：

* GET /home
* GET /tools
* GET /tools/:slug
* GET /search
* GET /categories
* GET /categories/:slug
* GET /tags
* GET /tags/:slug
* GET /ranks
* GET /ranks/:slug
* POST /auth/register
* POST /auth/login
* GET /auth/me
* GET /user/favorites
* POST /user/favorites
* DELETE /user/favorites/:toolId
* POST /admin/auth/login
* GET /admin/tools
* POST /admin/tools
* PATCH /admin/tools/:id
* DELETE /admin/tools/:id
* GET /admin/categories
* POST /admin/categories
* GET /admin/tags
* POST /admin/tags
* GET /admin/settings
* PUT /admin/settings
* GET /sitemap.xml
* GET /robots.txt

# 二十二、验收标准

API 文档通过标准：

* 所有 MVP 页面都有接口支持；
* 所有接口有请求方式、路径、参数、返回示例；
* 用户接口与后台接口权限隔离；
* 返回结构统一；
* 错误码统一；
* 支持分页；
* 支持筛选；
* 支持 SEO 数据；
* 支持 Swagger/OpenAPI 生成；
* 前后端可直接联调。

# 二十三、版本记录

| 版本 | 日期 | 说明 |
| --- | --- | --- |
| V1.0 | 2026-06-17 | 完成 AI导航平台 API 接口设计初稿 |