# AI导航平台 API 接口设计文档 V1.1

# 一、文档信息

| 项目 | 内容 |
| --- | --- |
| 文档名称 | API 接口设计文档 |
| 项目名称 | AI导航平台 |
| 当前版本 | V1.1 |
| 更新时间 | 2026-06-17 |
| 后端框架 | NestJS |
| 接口风格 | RESTful API |
| 数据格式 | JSON |
| 认证方式 | JWT |
| 搜索引擎 | Typesense |
| 适用对象 | 前端、后端、测试、运维、SEO、GEO 运营 |

# 二、本次版本更新说明

V1.1 相比 V1.0 的核心变化：

| 模块 | V1.0 | V1.1 |
| --- | --- | --- |
| 搜索接口 | 基础搜索 | 增加 Typesense 搜索、多类型搜索、搜索建议、热门搜索 |
| SEO | 常规 Sitemap / robots | 增加 Programmatic SEO 页面接口 |
| GEO | 无 | 增加 GEO 页面、AI 问题库、GEO 健康检查 |
| 页面类型 | 工具、分类、标签、新闻、榜单 | 增加场景页、对比页、替代品页、最佳工具页、指南页 |
| llms.txt | 无 | 增加 llms.txt / llms-full.txt |
| 后台接口 | 基础内容管理 | 增加 GEO 管理、AI 问题库、Typesense 同步管理 |
| 日志 | 后台操作日志 | 增加搜索日志、GEO 检查日志、索引同步日志 |
| 内容结构 | 工具导航 | 工具知识库 + AI 可理解内容 |

# 三、API 设计总原则

1. 前台公开接口和后台管理接口分离；
2. 用户接口和管理员接口权限隔离；
3. 所有公开内容页都必须支持 SEO / GEO 数据返回；
4. 搜索接口以 Typesense 为主；
5. 所有列表接口必须支持分页；
6. 所有可公开访问页面都必须使用 slug；
7. 所有后台变更操作必须记录 admin\_logs；
8. 所有新增、编辑、删除内容操作需要触发缓存清理；
9. 工具、GEO 页面、资讯、专题变更后需要触发 Sitemap / llms 更新；
10. 返回结构统一；
11. 错误码统一；
12. 接口必须支持 Swagger / OpenAPI 自动生成。

# 四、Base URL

开发环境：

http://localhost:3001/api

测试环境：

https://staging-api.example.com/api

生产环境：

https://api.example.com/api

# 五、统一请求规范

## 5.1 Content-Type

Content-Type: application/json

文件上传：

Content-Type: multipart/form-data

## 5.2 用户认证 Header

Authorization: Bearer <user\_token>

## 5.3 管理员认证 Header

Authorization: Bearer <admin\_token>

管理员 Token 与普通用户 Token 必须分离。

# 六、统一返回结构

## 6.1 成功返回

{
 "success": true,
 "code": 0,
 "message": "success",
 "data": {}
}

## 6.2 失败返回

{
 "success": false,
 "code": 40001,
 "message": "参数错误",
 "data": null
}

## 6.3 分页返回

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

# 七、通用分页参数

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| page | number | 1 | 当前页 |
| pageSize | number | 20 | 每页数量 |
| sortBy | string | createdAt | 排序字段 |
| order | string | desc | asc / desc |

# 八、通用错误码

| code | 说明 |
| --- | --- |
| 0 | 成功 |
| 40001 | 参数错误 |
| 40002 | 数据不存在 |
| 40003 | 数据已存在 |
| 40004 | Slug 已存在 |
| 40005 | URL 已存在 |
| 40101 | 未登录 |
| 40102 | Token 无效 |
| 40103 | Token 过期 |
| 40301 | 无权限 |
| 40401 | 接口不存在 |
| 40402 | 页面不存在 |
| 40901 | 数据冲突 |
| 42201 | 数据校验失败 |
| 42901 | 请求过于频繁 |
| 50001 | 服务器错误 |
| 50002 | 搜索服务异常 |
| 50003 | 缓存服务异常 |
| 50004 | Sitemap 生成失败 |
| 50005 | llms.txt 生成失败 |

# 九、公开接口总览

| 模块 | 接口 |
| --- | --- |
| 首页 | /home |
| 工具 | /tools、/tools/:slug |
| 搜索 | /search、/search/suggest、/search/hot |
| 分类 | /categories、/categories/:slug |
| 标签 | /tags、/tags/:slug |
| 榜单 | /ranks、/ranks/:slug |
| 资讯 | /news、/news/:slug |
| 专题 | /topics、/topics/:slug |
| GEO 页面 | /geo/:type/:slug |
| 场景页 | /scene/:slug |
| 对比页 | /compare/:slug |
| 替代品页 | /alternative/:slug |
| 最佳工具页 | /best/:slug |
| 指南页 | /guide/:slug |
| Sitemap | /sitemap.xml 等 |
| llms | /llms.txt、/llms-full.txt |

# 十、首页接口

## 10.1 获取首页数据

GET /home

说明：

获取首页所需全部模块数据。

返回：

{
 "hero": {
 "title": "发现最适合你的 AI 工具",
 "description": "收录 AI 工具、排行榜、教程、资讯与使用场景。"
 },
 "featuredTools": [],
 "latestTools": [],
 "categories": [],
 "rankings": [],
 "news": [],
 "topics": [],
 "geoSections": [
 {
 "title": "热门 AI 使用场景",
 "items": []
 }
 ],
 "seo": {}
}

权限：

游客可访问。

缓存：

30 分钟。

# 十一、工具接口

## 11.1 获取工具列表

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
| isOpenSource | boolean | 是否开源 |
| pricingType | string | 定价类型 |
| sortBy | string | 排序字段 |
| order | string | 排序方向 |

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
 "isOpenSource": false,
 "categories": [],
 "tags": [],
 "popularityScore": 98.5,
 "geoScore": 92.0
 }
 ],
 "pagination": {}
}

## 11.2 获取工具详情

GET /tools/:slug

返回：

{
 "id": "uuid",
 "name": "ChatGPT",
 "slug": "chatgpt",
 "logo": "",
 "website": "",
 "shortDescription": "",
 "pricingType": "freemium",
 "isFree": true,
 "supportChinese": true,
 "needVpn": false,
 "isOpenSource": false,
 "platforms": ["Web", "iOS", "Android", "API"],
 "aiModels": ["GPT-4", "GPT-4o"],
 "targetUsers": ["自媒体人", "程序员", "办公用户"],
 "useCases": ["写作", "问答", "编程", "翻译"],
 "content": {
 "whatIs": "",
 "description": "",
 "features": [],
 "pros": [],
 "cons": [],
 "pricingSummary": "",
 "bestFor": [],
 "notFor": [],
 "usageTips": "",
 "geoSummary": "",
 "answerSnippet": "",
 "sourceNotes": "",
 "lastVerifiedAt": ""
 },
 "categories": [],
 "tags": [],
 "screenshots": [],
 "faqs": [],
 "alternatives": [],
 "relatedNews": [],
 "relatedGeoPages": [],
 "seo": {},
 "jsonLd": {}
}

异常：

* 工具不存在：404。

缓存：

24 小时。

## 11.3 官网点击统计

POST /tools/:id/click

说明：

用户点击工具官网时记录点击次数。

返回：

{
 "clickCount": 1001
}

# 十二、搜索接口

搜索以 Typesense 为主。

## 12.1 综合搜索

GET /search

参数：

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| q | string | 搜索关键词 |
| type | string | all / tools / news / geo\_pages |
| page | number | 页码 |
| pageSize | number | 数量 |
| category | string | 分类 |
| tag | string | 标签 |
| isFree | boolean | 是否免费 |
| supportChinese | boolean | 是否支持中文 |
| needVpn | boolean | 是否需要科学上网 |
| sortBy | string | 排序 |

返回：

{
 "keyword": "AI 视频工具",
 "type": "all",
 "tools": [],
 "news": [],
 "geoPages": [],
 "suggestions": [],
 "pagination": {}
}

说明：

* 默认 type = all；
* 工具搜索使用 Typesense tools collection；
* GEO 页面搜索使用 Typesense geo\_pages collection；
* 资讯搜索使用 Typesense news collection。

## 12.2 搜索建议

GET /search/suggest

参数：

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| q | string | 输入关键词 |

返回：

{
 "suggestions": [
 "AI 视频工具",
 "AI 视频生成",
 "AI 视频剪辑",
 "AI 视频配音"
 ],
 "tools": [
 {
 "name": "Runway",
 "slug": "runway"
 }
 ]
}

## 12.3 热门搜索

GET /search/hot

返回：

{
 "items": [
 {
 "keyword": "AI 视频",
 "count": 1280
 },
 {
 "keyword": "ChatGPT 替代品",
 "count": 980
 }
 ]
}

## 12.4 搜索日志记录

POST /search/log

请求：

{
 "keyword": "AI 视频工具",
 "resultCount": 42,
 "clickedToolId": "uuid"
}

说明：

用于后续 GEO 问题库选题、热门搜索和搜索体验优化。

# 十三、分类接口

## 13.1 获取分类列表

GET /categories

返回：

[
 {
 "id": "uuid",
 "name": "AI视频",
 "slug": "ai-video",
 "description": "",
 "introContent": "",
 "choosingGuide": "",
 "icon": "",
 "toolCount": 120,
 "children": []
 }
]

## 13.2 获取分类详情

GET /categories/:slug

参数：

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| page | number | 页码 |
| pageSize | number | 每页数量 |
| tag | string | 标签 |
| isFree | boolean | 是否免费 |
| sortBy | string | 排序 |

返回：

{
 "id": "uuid",
 "name": "AI视频",
 "slug": "ai-video",
 "description": "",
 "introContent": "",
 "choosingGuide": "",
 "tools": [],
 "faqs": [],
 "relatedGeoPages": [],
 "seo": {},
 "jsonLd": {}
}

# 十四、标签接口

## 14.1 获取标签列表

GET /tags

返回：

[
 {
 "id": "uuid",
 "name": "免费",
 "slug": "free",
 "description": "",
 "toolCount": 360
 }
]

## 14.2 获取标签详情

GET /tags/:slug

返回：

{
 "id": "uuid",
 "name": "免费",
 "slug": "free",
 "description": "",
 "introContent": "",
 "tools": [],
 "seo": {},
 "jsonLd": {}
}

# 十五、榜单接口

## 15.1 获取榜单列表

GET /ranks

返回：

[
 {
 "id": "uuid",
 "name": "Top100",
 "slug": "top100",
 "type": "top100",
 "description": "",
 "rankingRule": ""
 }
]

## 15.2 获取榜单详情

GET /ranks/:slug

返回：

{
 "id": "uuid",
 "name": "Top100",
 "slug": "top100",
 "type": "top100",
 "rankingRule": "榜单综合浏览量、点击量、收藏量与编辑评分生成。",
 "updatedRankAt": "",
 "items": [
 {
 "position": 1,
 "score": 98.8,
 "reason": "综合热度高，适合广泛用户使用。",
 "tool": {}
 }
 ],
 "seo": {},
 "jsonLd": {}
}

# 十六、资讯接口

## 16.1 获取资讯列表

GET /news

参数：

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| page | number | 页码 |
| pageSize | number | 每页数量 |
| keyword | string | 搜索 |
| source | string | 来源 |
| tool | string | 关联工具 slug |

返回：

{
 "items": [],
 "pagination": {}
}

## 16.2 获取资讯详情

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
 "originalUrl": "",
 "publishedAt": "",
 "relatedTools": [],
 "seo": {},
 "jsonLd": {}
}

# 十七、专题接口

## 17.1 获取专题列表

GET /topics

返回：

{
 "items": [],
 "pagination": {}
}

## 17.2 获取专题详情

GET /topics/:slug

返回：

{
 "id": "uuid",
 "title": "",
 "slug": "",
 "summary": "",
 "content": "",
 "cover": "",
 "tools": [],
 "seo": {},
 "jsonLd": {}
}

# 十八、GEO / Programmatic SEO 页面接口

GEO 页面统一由 geo\_pages 表承载。

## 18.1 获取 GEO 页面详情

GET /geo/:type/:slug

type 可选：

scene
compare
alternative
best
faq
guide
industry
persona
pricing

返回：

{
 "id": "uuid",
 "type": "best",
 "title": "免费 AI 视频工具推荐",
 "slug": "free-ai-video-tools",
 "summary": "",
 "conclusion": "",
 "content": "",
 "targetQuestion": "有哪些免费的 AI 视频工具？",
 "comparisonData": {},
 "recommendationLogic": "",
 "dataSources": [],
 "tools": [],
 "faqs": [],
 "relatedPages": [],
 "seo": {},
 "jsonLd": {},
 "geoScore": 92.5,
 "lastReviewedAt": ""
}

## 18.2 获取场景页

GET /scene/:slug

示例：

/scene/short-video
/scene/xiaohongshu
/scene/ecommerce

返回结构同 /geo/scene/:slug。

## 18.3 获取对比页

GET /compare/:slug

示例：

/compare/chatgpt-vs-claude
/compare/cursor-vs-augment

返回结构同 /geo/compare/:slug。

## 18.4 获取替代品页

GET /alternative/:slug

示例：

/alternative/chatgpt
/alternative/midjourney

返回结构同 /geo/alternative/:slug。

## 18.5 获取最佳工具页

GET /best/:slug

示例：

/best/free-ai-video-tools
/best/ai-tools-for-xiaohongshu

返回结构同 /geo/best/:slug。

## 18.6 获取指南页

GET /guide/:slug

示例：

/guide/how-to-use-ai-video-tools

返回结构同 /geo/guide/:slug。

# 十九、AI 问题库公开接口

## 19.1 获取热门 AI 问题

GET /geo/questions/hot

返回：

{
 "items": [
 {
 "question": "有哪些好用的 AI 视频工具？",
 "intent": "recommendation",
 "answerPageUrl": "/best/ai-video-tools"
 }
 ]
}

用途：

* 首页展示；
* 场景页推荐；
* 作为 GEO 内容入口。

## 19.2 获取问题详情

GET /geo/questions/:slug

返回：

{
 "id": "uuid",
 "question": "",
 "slug": "",
 "intent": "",
 "answerPageUrl": "",
 "relatedTools": [],
 "relatedPages": []
}

# 二十、用户认证接口

## 20.1 用户注册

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

## 20.2 用户登录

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

## 20.3 获取当前用户

GET /auth/me

权限：

登录用户。

## 20.4 退出登录

POST /auth/logout

# 二十一、用户中心接口

## 21.1 获取我的收藏

GET /user/favorites

权限：

登录用户。

## 21.2 添加收藏

POST /user/favorites

请求：

{
 "toolId": "uuid"
}

返回：

{
 "favorite": true
}

## 21.3 取消收藏

DELETE /user/favorites/:toolId

返回：

{
 "favorite": false
}

## 21.4 更新个人资料

PATCH /user/profile

请求：

{
 "nickname": "Damon",
 "avatar": ""
}

# 二十二、匿名收藏预留接口

V1.1 / V2 开启。

## 22.1 添加匿名收藏

POST /anonymous/favorites

请求：

{
 "deviceId": "device-uuid",
 "toolId": "uuid"
}

## 22.2 合并匿名收藏

POST /anonymous/favorites/merge

权限：

登录用户。

请求：

{
 "deviceId": "device-uuid"
}

# 二十三、管理员认证接口

## 23.1 管理员登录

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

## 23.2 获取管理员信息

GET /admin/auth/me

权限：

管理员。

# 二十四、后台工具管理接口

## 24.1 获取后台工具列表

GET /admin/tools

参数：

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| page | number | 页码 |
| pageSize | number | 每页 |
| status | string | 状态 |
| keyword | string | 关键词 |
| categoryId | string | 分类 ID |
| tagId | string | 标签 ID |
| isFree | boolean | 是否免费 |
| supportChinese | boolean | 支持中文 |
| needVpn | boolean | 是否需要科学上网 |
| geoScoreMin | number | GEO 分数下限 |

## 24.2 新增工具

POST /admin/tools

请求：

{
 "name": "ChatGPT",
 "slug": "chatgpt",
 "website": "https://chatgpt.com",
 "logo": "",
 "shortDescription": "",
 "pricingType": "freemium",
 "isFree": true,
 "supportChinese": true,
 "needVpn": false,
 "isOpenSource": false,
 "platforms": ["Web", "iOS", "Android"],
 "aiModels": ["GPT-4o"],
 "targetUsers": ["自媒体人", "办公用户"],
 "useCases": ["写作", "问答", "翻译"],
 "categoryIds": [],
 "tagIds": [],
 "content": {
 "whatIs": "",
 "description": "",
 "features": [],
 "pros": [],
 "cons": [],
 "pricingSummary": "",
 "bestFor": [],
 "notFor": [],
 "usageTips": "",
 "geoSummary": "",
 "answerSnippet": "",
 "sourceNotes": ""
 },
 "faqs": [],
 "seo": {}
}

创建后需要触发：

写入 PostgreSQL
同步 Typesense
清除 Redis 缓存
更新 Sitemap
更新 llms\_entries
记录 admin\_logs

## 24.3 获取后台工具详情

GET /admin/tools/:id

## 24.4 更新工具

PATCH /admin/tools/:id

## 24.5 删除工具

DELETE /admin/tools/:id

说明：

软删除。

## 24.6 上下架工具

PATCH /admin/tools/:id/status

请求：

{
 "status": "published"
}

## 24.7 工具 GEO 健康检查

POST /admin/tools/:id/geo-check

返回：

{
 "geoScore": 88,
 "checks": [
 {
 "name": "geo\_summary",
 "passed": true,
 "message": "已填写 GEO 摘要"
 },
 {
 "name": "faq",
 "passed": false,
 "message": "至少需要 3 个 FAQ"
 }
 ]
}

# 二十五、后台分类管理接口

## 25.1 分类列表

GET /admin/categories

## 25.2 新增分类

POST /admin/categories

请求：

{
 "name": "AI视频",
 "slug": "ai-video",
 "description": "",
 "introContent": "",
 "choosingGuide": "",
 "parentId": null,
 "sortOrder": 0,
 "seo": {}
}

## 25.3 更新分类

PATCH /admin/categories/:id

## 25.4 删除分类

DELETE /admin/categories/:id

# 二十六、后台标签管理接口

## 26.1 标签列表

GET /admin/tags

## 26.2 新增标签

POST /admin/tags

## 26.3 更新标签

PATCH /admin/tags/:id

## 26.4 删除标签

DELETE /admin/tags/:id

# 二十七、后台 GEO 管理接口

## 27.1 AI 问题库列表

GET /admin/geo/questions

参数：

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| page | number | 页码 |
| pageSize | number | 每页 |
| intent | string | 意图 |
| status | string | 状态 |
| keyword | string | 关键词 |
| priority | number | 优先级 |

## 27.2 新增 AI 问题

POST /admin/geo/questions

请求：

{
 "question": "有哪些好用的 AI 视频工具？",
 "slug": "best-ai-video-tools-question",
 "intent": "recommendation",
 "categoryId": "uuid",
 "tagId": "uuid",
 "priority": 10,
 "source": "manual",
 "answerPageUrl": "/best/ai-video-tools",
 "status": "published"
}

## 27.3 更新 AI 问题

PATCH /admin/geo/questions/:id

## 27.4 删除 AI 问题

DELETE /admin/geo/questions/:id

## 27.5 GEO 页面列表

GET /admin/geo/pages

参数：

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| type | string | scene / compare / alternative / best / guide |
| status | string | 状态 |
| keyword | string | 搜索 |
| geoScoreMin | number | GEO 分数下限 |

## 27.6 新增 GEO 页面

POST /admin/geo/pages

请求：

{
 "type": "best",
 "title": "免费 AI 视频工具推荐",
 "slug": "free-ai-video-tools",
 "summary": "",
 "conclusion": "",
 "content": "",
 "targetQuestion": "有哪些免费的 AI 视频工具？",
 "questionId": "uuid",
 "categoryId": "uuid",
 "tagId": "uuid",
 "comparisonData": {},
 "recommendationLogic": "",
 "dataSources": [],
 "tools": [
 {
 "toolId": "uuid",
 "role": "best\_overall",
 "reason": "综合能力强",
 "sortOrder": 1,
 "score": 98
 }
 ],
 "faqs": [
 {
 "question": "免费 AI 视频工具有哪些？",
 "answer": "可以优先考虑..."
 }
 ],
 "seo": {}
}

发布后触发：

写入 PostgreSQL
同步 Typesense geo\_pages collection
更新 Sitemap
更新 llms\_entries
清除 Redis 缓存
记录 admin\_logs

## 27.7 获取 GEO 页面详情

GET /admin/geo/pages/:id

## 27.8 更新 GEO 页面

PATCH /admin/geo/pages/:id

## 27.9 删除 GEO 页面

DELETE /admin/geo/pages/:id

## 27.10 发布 / 下架 GEO 页面

PATCH /admin/geo/pages/:id/status

请求：

{
 "status": "published"
}

## 27.11 GEO 页面健康检查

POST /admin/geo/pages/:id/check

返回：

{
 "geoScore": 91,
 "checks": [
 {
 "name": "conclusion",
 "passed": true,
 "message": "已填写一句话结论"
 },
 {
 "name": "faq",
 "passed": true,
 "message": "FAQ 数量满足要求"
 },
 {
 "name": "comparison\_table",
 "passed": false,
 "message": "建议增加对比表"
 },
 {
 "name": "json\_ld",
 "passed": true,
 "message": "结构化数据正常"
 }
 ]
}

# 二十八、后台资讯管理接口

## 28.1 资讯列表

GET /admin/news

## 28.2 新增资讯

POST /admin/news

## 28.3 更新资讯

PATCH /admin/news/:id

## 28.4 删除资讯

DELETE /admin/news/:id

## 28.5 发布资讯

PATCH /admin/news/:id/status

# 二十九、后台榜单管理接口

## 29.1 榜单列表

GET /admin/ranks

## 29.2 新增榜单

POST /admin/ranks

## 29.3 更新榜单

PATCH /admin/ranks/:id

## 29.4 管理榜单工具

PUT /admin/ranks/:id/items

请求：

{
 "items": [
 {
 "toolId": "uuid",
 "position": 1,
 "score": 98,
 "viewScore": 20,
 "clickScore": 30,
 "favoriteScore": 30,
 "editorScore": 18,
 "reason": "热门 AI 聊天工具"
 }
 ]
}

## 29.5 重新生成榜单

POST /admin/ranks/:id/regenerate

说明：

按照混合评分规则重新计算榜单。

# 三十、后台 SEO 接口

## 30.1 获取 SEO 信息

GET /admin/seo

参数：

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| entityType | string | tool/category/tag/news/topic/rank/geo\_page/home |
| entityId | string | 实体 ID |

## 30.2 保存 SEO 信息

PUT /admin/seo

请求：

{
 "entityType": "geo\_page",
 "entityId": "uuid",
 "title": "",
 "description": "",
 "keywords": "",
 "canonicalUrl": "",
 "ogTitle": "",
 "ogDescription": "",
 "ogImage": "",
 "jsonLd": {},
 "robots": "index,follow",
 "priority": 0.8,
 "changeFreq": "weekly"
}

## 30.3 SEO 健康检查

POST /admin/seo/check

请求：

{
 "entityType": "geo\_page",
 "entityId": "uuid"
}

返回：

{
 "score": 90,
 "checks": []
}

# 三十一、Typesense 搜索索引管理接口

## 31.1 获取索引同步状态

GET /admin/search/sync-status

返回：

{
 "tools": {
 "total": 1000,
 "indexed": 998,
 "failed": 2
 },
 "geoPages": {
 "total": 120,
 "indexed": 120,
 "failed": 0
 },
 "news": {
 "total": 300,
 "indexed": 298,
 "failed": 2
 }
}

## 31.2 重建全部搜索索引

POST /admin/search/reindex

请求：

{
 "collections": ["tools", "geo\_pages", "news"]
}

## 31.3 重建单个实体索引

POST /admin/search/reindex/:entityType/:entityId

entityType：

tool
geo\_page
news

## 31.4 获取搜索同步日志

GET /admin/search/sync-logs

# 三十二、llms.txt 接口

## 32.1 获取 llms.txt

GET /llms.txt

返回：

# AI导航平台

这是一个收录和整理 AI 工具、AI 模型、AI 新闻、AI 教程和 AI 工具排行榜的网站。

## 核心页面

- /tools
- /categories
- /rank/top100
- /scene/short-video
- /best/free-ai-tools

## 32.2 获取 llms-full.txt

GET /llms-full.txt

说明：

返回更完整的网站内容索引，供 AI 爬虫理解站点结构。

## 32.3 后台获取 llms 条目

GET /admin/llms/entries

## 32.4 新增 llms 条目

POST /admin/llms/entries

请求：

{
 "title": "AI 视频工具分类",
 "url": "/category/ai-video",
 "description": "整理 AI 视频生成、AI 视频剪辑、AI 数字人等工具。",
 "entityType": "category",
 "entityId": "uuid",
 "priority": 10,
 "includeInLlms": true,
 "includeInFull": true
}

## 32.5 重新生成 llms 文件

POST /admin/llms/regenerate

# 三十三、Sitemap 接口

## 33.1 主 Sitemap

GET /sitemap.xml

## 33.2 工具 Sitemap

GET /sitemap-tools.xml

## 33.3 分类 Sitemap

GET /sitemap-categories.xml

## 33.4 标签 Sitemap

GET /sitemap-tags.xml

## 33.5 GEO 页面 Sitemap

GET /sitemap-geo.xml

## 33.6 场景页 Sitemap

GET /sitemap-scenes.xml

## 33.7 对比页 Sitemap

GET /sitemap-compare.xml

## 33.8 替代品页 Sitemap

GET /sitemap-alternatives.xml

## 33.9 最佳工具页 Sitemap

GET /sitemap-best.xml

## 33.10 重新生成 Sitemap

POST /admin/sitemap/regenerate

# 三十四、robots.txt 接口

## 34.1 获取 robots.txt

GET /robots.txt

返回：

User-agent: \*
Allow: /

Sitemap: https://www.example.com/sitemap.xml

## 34.2 后台更新 robots.txt

PUT /admin/robots

请求：

{
 "content": "User-agent: \*\nAllow: /\nSitemap: https://www.example.com/sitemap.xml"
}

# 三十五、文件上传接口

## 35.1 上传图片

POST /admin/upload/image

格式：

multipart/form-data

返回：

{
 "url": "https://cdn.example.com/xxx.webp",
 "width": 1200,
 "height": 800,
 "size": 245000,
 "mimeType": "image/webp"
}

限制：

* jpg；
* png；
* webp；
* gif；
* 单文件 ≤ 5MB。

# 三十六、后台系统设置接口

## 36.1 获取设置

GET /admin/settings

## 36.2 更新设置

PUT /admin/settings

请求：

{
 "siteName": "AI导航平台",
 "siteLogo": "",
 "siteDescription": "",
 "icp": "",
 "analyticsCode": "",
 "footerLinks": [],
 "llmsIntro": "",
 "llmsContact": ""
}

# 三十七、后台日志接口

## 37.1 获取后台操作日志

GET /admin/logs

参数：

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| adminId | string | 管理员 |
| action | string | 操作类型 |
| entityType | string | 实体类型 |
| startDate | string | 开始时间 |
| endDate | string | 结束时间 |

# 三十八、接口权限矩阵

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
| 专题 | ✅ | ✅ | ✅ |
| 场景页 | ✅ | ✅ | ✅ |
| 对比页 | ✅ | ✅ | ✅ |
| 替代品页 | ✅ | ✅ | ✅ |
| 最佳工具页 | ✅ | ✅ | ✅ |
| llms.txt | ✅ | ✅ | ✅ |
| 收藏 | ❌ | ✅ | ✅ |
| 用户中心 | ❌ | ✅ | ✅ |
| 后台管理 | ❌ | ❌ | ✅ |
| 搜索索引管理 | ❌ | ❌ | ✅ |
| GEO 管理 | ❌ | ❌ | ✅ |
| 系统设置 | ❌ | ❌ | ✅ |

# 三十九、OpenAPI 示例

openapi: 3.0.0
info:
 title: AI导航平台 API
 version: 1.1.0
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
 /search:
 get:
 summary: 综合搜索
 parameters:
 - name: q
 in: query
 schema:
 type: string
 - name: type
 in: query
 schema:
 type: string
 enum: [all, tools, news, geo\_pages]
 responses:
 "200":
 description: success
 /geo/{type}/{slug}:
 get:
 summary: 获取 GEO 页面
 parameters:
 - name: type
 in: path
 required: true
 schema:
 type: string
 - name: slug
 in: path
 required: true
 schema:
 type: string
 responses:
 "200":
 description: success

# 四十、MVP 必须完成接口 V1.1

MVP 必做：

GET /home

GET /tools
GET /tools/:slug
POST /tools/:id/click

GET /search
GET /search/suggest
GET /search/hot

GET /categories
GET /categories/:slug

GET /tags
GET /tags/:slug

GET /ranks
GET /ranks/:slug

GET /news
GET /news/:slug

GET /topics
GET /topics/:slug

GET /geo/:type/:slug
GET /scene/:slug
GET /compare/:slug
GET /alternative/:slug
GET /best/:slug
GET /guide/:slug
GET /geo/questions/hot

POST /auth/register
POST /auth/login
GET /auth/me

GET /user/favorites
POST /user/favorites
DELETE /user/favorites/:toolId

POST /admin/auth/login
GET /admin/auth/me

GET /admin/tools
POST /admin/tools
PATCH /admin/tools/:id
DELETE /admin/tools/:id
PATCH /admin/tools/:id/status
POST /admin/tools/:id/geo-check

GET /admin/categories
POST /admin/categories
PATCH /admin/categories/:id

GET /admin/tags
POST /admin/tags
PATCH /admin/tags/:id

GET /admin/geo/questions
POST /admin/geo/questions
PATCH /admin/geo/questions/:id

GET /admin/geo/pages
POST /admin/geo/pages
PATCH /admin/geo/pages/:id
POST /admin/geo/pages/:id/check

GET /admin/search/sync-status
POST /admin/search/reindex

GET /llms.txt
GET /llms-full.txt
POST /admin/llms/regenerate

GET /sitemap.xml
GET /sitemap-tools.xml
GET /sitemap-geo.xml
POST /admin/sitemap/regenerate

GET /robots.txt

GET /admin/settings
PUT /admin/settings

POST /admin/upload/image
GET /admin/logs

# 四十一、接口验收标准

API 文档通过标准：

* 所有 MVP 页面都有接口支持；
* 所有公开页面可通过 slug 获取；
* 工具详情接口返回 GEO / SEO 所需字段；
* 分类页返回 GEO 内容字段；
* 搜索接口基于 Typesense；
* 支持搜索建议和热门搜索；
* 支持 GEO 页面公开访问；
* 支持 AI 问题库；
* 支持后台 GEO 页面管理；
* 支持 GEO 健康检查；
* 支持 Typesense 索引同步；
* 支持 llms.txt / llms-full.txt；
* 支持 Sitemap 拆分；
* 用户接口与后台接口权限隔离；
* 返回结构统一；
* 错误码统一；
* 支持 Swagger / OpenAPI；
* 所有后台变更写入 admin\_logs。

# 四十二、最终结论

V1.1 API 不再只是普通导航站接口，而是支撑：

工具导航 + 搜索引擎收录 + AI 引擎理解 + GEO 页面运营 + 后台内容中台

的一套完整接口体系。

它需要同时满足：

1. 前端页面渲染；
2. 后台运营管理；
3. 搜索索引同步；
4. SEO 页面生成；
5. GEO 页面发布；
6. llms.txt 输出；
7. Sitemap 自动更新；
8. AI 问题库沉淀；
9. 后续 GEO 监测和商业化扩展。

# 四十三、版本记录

| 版本 | 日期 | 说明 |
| --- | --- | --- |
| V1.0 | 2026-06-17 | 完成基础 API 设计 |
| V1.1 | 2026-06-17 | 增加 Typesense、GEO/AEO、Programmatic SEO、AI 问题库、GEO 页面、llms.txt、搜索索引管理 |