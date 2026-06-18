# AI导航平台信息架构文档（Information Architecture）V1.0

# 一、文档目标

本文件用于定义：

* 整个网站的信息结构
* 导航体系
* 分类体系
* 标签体系
* URL规范
* SEO页面结构
* Sitemap结构

该文档将直接指导：

* 数据库设计
* API设计
* 前端路由设计
* SEO规划

# 二、整体架构

首页
│
├── 分类
│ ├── AI聊天
│ ├── AI写作
│ ├── AI绘画
│ ├── AI视频
│ ├── AI办公
│ ├── AI编程
│ ├── AI营销
│ ├── AI设计
│ ├── AI教育
│ ├── AI电商
│ ├── AI音频
│ ├── AI数字人
│ └── 更多
│
├── 排行榜
│
├── AI资讯
│
├── 专题
│
├── 搜索
│
└── 用户中心

# 三、一级导航设计

顶部导航建议控制在 6~8 个入口。

## 首页

URL：

/

功能：

* 搜索
* 热门工具
* 榜单
* 新闻
* 分类入口

优先级：

★★★★★

## 分类

URL：

/categories

功能：

AI工具分类导航中心

优先级：

★★★★★

## 排行榜

URL：

/rankings

功能：

展示各类榜单

优先级：

★★★★★

## AI资讯

URL：

/news

功能：

AI新闻聚合

优先级：

★★★★☆

## 专题

URL：

/topics

功能：

SEO专题内容

优先级：

★★★★★

## 工具提交

URL：

/submit

功能：

用户提交AI工具

V2上线

## 登录

URL：

/login

# 四、分类体系设计

这是未来SEO最重要部分。

## 一级分类

### AI聊天

Slug：

ai-chat

代表工具：

* ChatGPT
* Claude
* Gemini
* 豆包
* Kimi

### AI写作

Slug：

ai-writing

代表工具：

* Jasper
* Copy.ai
* Notion AI

### AI绘画

Slug：

ai-image

代表工具：

* Midjourney
* Flux
* Stable Diffusion

### AI视频

Slug：

ai-video

代表工具：

* Runway
* 可灵
* 即梦

### AI编程

Slug：

ai-code

代表工具：

* Cursor
* Claude Code
* Augment
* Windsurf

### AI办公

Slug：

ai-office

代表工具：

* Gamma
* Napkin
* Tome

### AI营销

Slug：

ai-marketing

### AI电商

Slug：

ai-ecommerce

### AI教育

Slug：

ai-education

### AI音频

Slug：

ai-audio

### AI数字人

Slug：

ai-avatar

### AI自动化

Slug：

ai-automation

代表：

* n8n
* Make
* Zapier

# 五、二级分类体系

示例：

AI视频

AI视频
│
├── 文生视频
├── 图生视频
├── 视频编辑
├── 数字人视频
├── AI配音
├── AI字幕
└── 视频翻译

AI绘画

AI绘画
│
├── 文生图
├── 图片编辑
├── 换脸
├── 商品图
├── Logo设计
├── 室内设计
└── 海报设计

AI编程

AI编程
│
├── AI IDE
├── Agent
├── Code Review
├── Bug修复
├── SQL生成
└── API开发

# 六、标签体系

标签决定搜索能力。

## 免费

slug

free

## 付费

paid

## Freemium

freemium

## 中文支持

chinese

## 国产AI

china

## 开源

open-source

## API

api

## 无需注册

no-login

## 移动端

mobile

## 网页版

web

## 企业级

enterprise

# 七、场景体系

这是区别于传统导航站的重要部分。

## 做短视频

URL

/scenario/short-video

推荐：

* 即梦
* 可灵
* 剪映
* Runway

## 做电商

/scenario/ecommerce

## 写论文

/scenario/research

## 做PPT

/scenario/ppt

## AI编程

/scenario/coding

## 自媒体运营

/scenario/self-media

## 跨境电商

/scenario/cross-border

# 八、排行榜体系

排行榜是流量入口。

## 总榜

/rank/top100

## 月榜

/rank/monthly

## 周榜

/rank/weekly

## 免费工具榜

/rank/free

## 国产AI榜

/rank/china

## AI视频榜

/rank/video

## AI编程榜

/rank/coding

# 九、专题体系

SEO核心页面。

示例：

/topic/best-ai-video-tools

最佳AI视频工具

/topic/best-free-ai-tools

最佳免费AI工具

/topic/chatgpt-alternatives

ChatGPT替代品

/topic/best-ai-for-youtube

YouTube创作者AI工具

目标：

1000+专题页

# 十、URL规范

工具页：

/tool/chatgpt

分类页：

/category/ai-video

标签页：

/tag/free

场景页：

/scenario/short-video

榜单页：

/rank/top100

专题页：

/topic/best-ai-video-tools

资讯页：

/news/openai-gpt5-update

# 十一、SEO页面矩阵

预计页面数量：

工具：

5000+

分类：

100+

标签：

300+

场景：

100+

榜单：

50+

专题：

1000+

新闻：

10000+

预计SEO页面：

15000~30000+

# 十二、网站地图结构

sitemap.xml

├─ tools.xml
├─ categories.xml
├─ tags.xml
├─ rankings.xml
├─ topics.xml
├─ scenarios.xml
├─ news.xml
└─ pages.xml

# 十三、MVP最终信息架构

MVP上线必须包含：

✅ 首页

✅ 分类

✅ 工具详情

✅ 搜索

✅ 标签

✅ 排行榜

✅ 新闻

✅ SEO

✅ 后台管理

暂不包含：

❌ AI助手

❌ 评论

❌ 多语言

❌ 支付系统

❌ Agent推荐

这些进入V2/V3。

# 十四、结论

最终网站定位：

Futurepedia + AIXZD + AIBase + Toolify 的结合体

核心增长飞轮：

工具 → 分类 → 标签 → 场景 → 专题 → 新闻 → SEO → 用户

形成长期内容资产。