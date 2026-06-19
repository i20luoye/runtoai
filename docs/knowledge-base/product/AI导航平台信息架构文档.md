# AI导航平台信息架构（IA）文档 V1.0

# 一、文档信息

| 项目 | 内容 |
| --- | --- |
| 文档名称 | Information Architecture |
| 版本 | V1.0 |
| 更新时间 | 2026-06-17 |
| 用途 | 产品结构设计 |
| 服务对象 | 产品、前端、后端、数据库、SEO |

# 二、整体架构

平台由：

### 前台系统

面向用户。

### 后台系统

面向运营人员。

### 数据系统

面向数据库。

### SEO 系统

面向搜索引擎。

# 三、前台一级导航

建议控制在 8 个以内。

## 首页

/

## AI工具

/tools

## 分类

/categories

## 排行榜

/rank

## AI资讯

/news

## 专题

/topics

## 收藏

/favorites

登录后显示。

## 关于我们

/about

# 四、首页结构

参考：

AIXZD + Futurepedia。

### ① Hero 区

内容：

大标题；

搜索框；

热门关键词；

热门标签。

### ② 热门工具

显示：

24 个。

### ③ 今日新增

最新收录工具。

### ④ 热门分类

展示：

* AI聊天；
* AI绘画；
* AI视频；
* AI编程；
* AI办公；
* AI写作；

### ⑤ 热门榜单

入口：

* Top100；
* 本周热门；
* 国产 AI；
* 免费 AI；

### ⑥ AI资讯

最新新闻。

### ⑦ 专题

例如：

《2026 最佳 AI 视频工具》

### ⑧ 全部工具

分页展示。

### ⑨ Footer

友情链接；

版权；

导航。

# 五、分类体系

这是最重要的数据结构。

## 一级分类

### AI聊天

slug：

ai-chat

### AI写作

ai-writing

### AI绘画

ai-image

### AI视频

ai-video

### AI编程

ai-code

### AI办公

ai-office

### AI PPT

ai-ppt

### AI思维导图

ai-mindmap

### AI翻译

ai-translate

### AI数字人

ai-avatar

### AI语音

ai-voice

### AI音乐

ai-music

### AI设计

ai-design

### AI营销

ai-marketing

### AI电商

ai-ecommerce

### AI教育

ai-education

### AI论文

ai-paper

### AI Agent

ai-agent

### API 平台

api-platform

### 开源项目

open-source

# 六、标签体系

一个工具可以有多个标签。

例如：

### 免费

free

### 国产

china

### 支持中文

chinese

### 开源

open-source

### API

api

### GPT

gpt

### Claude

claude

### Midjourney

midjourney

### 视频生成

video-generation

### 图像生成

image-generation

### 文本生成

text-generation

### 数字人

avatar

### 电商

ecommerce

### 自媒体

creator

### 企业

business

### 学生

student

# 七、场景体系（核心差异化）

这是未来 SEO 的重点。

## 做短视频

/scene/short-video

推荐：

即梦；

可灵；

Runway；

剪映。

## 做 PPT

/scene/ppt

## AI 编程

/scene/code

## 电商运营

/scene/ecommerce

## 做 Logo

/scene/logo

## 写论文

/scene/paper

## 做自媒体

/scene/creator

## 做公众号

/scene/wechat

## 做小红书

/scene/xiaohongshu

## 做跨境电商

/scene/cross-border

# 八、排行榜体系

### Top100

/rank/top100

### 周榜

/rank/week

### 月榜

/rank/month

### 免费榜

/rank/free

### 国产榜

/rank/china

### 视频榜

/rank/video

### 编程榜

/rank/code

### Agent 榜

/rank/agent

# 九、资讯体系

/news

新闻详情：

/news/openai-gpt6-release

分类：

### OpenAI

### Google

### Anthropic

### 国内 AI

### 模型更新

### AI 行业

# 十、专题体系

SEO 核心。

例如：

/topic/best-ai-video-tools

/topic/best-ai-logo-generators

/topic/free-ai-tools

/topic/best-ai-agent-tools

# 十一、工具详情页

URL：

/tool/chatgpt

页面结构：

Logo；

名称；

简介；

官网；

截图；

价格；

是否免费；

支持中文；

是否需要科学上网；

标签；

分类；

优缺点；

替代工具；

相似工具；

相关文章；

最新新闻；

SEO 内容。

# 十二、用户中心

/profile

我的收藏：

/favorites

浏览记录：

/history

账号设置：

/settings

# 十三、搜索结构

/search?q=chatgpt

支持：

关键词；

分类；

标签；

免费；

国产；

排序。

# 十四、后台信息架构

Dashboard

工具管理

分类管理

标签管理

资讯管理

专题管理

排行榜管理

广告位管理

SEO 管理

用户管理

系统设置

# 十五、URL 规范

工具：

/tool/chatgpt

分类：

/category/ai-video

标签：

/tag/free

排行榜：

/rank/top100

资讯：

/news/xxx

专题：

/topic/xxx

场景：

/scene/creator

# 十六、SEO 页面规模

工具：

10000+

分类：

100+

标签：

500+

专题：

500+

资讯：

5000+

场景：

100+

预计：

20000+ 页面。

# 十七、最终结构

用户

↓

首页

↓

搜索

↓

分类

↓

工具详情

↓

收藏

↓

专题

↓

资讯

↓

持续访问

形成 SEO + 用户资产闭环。