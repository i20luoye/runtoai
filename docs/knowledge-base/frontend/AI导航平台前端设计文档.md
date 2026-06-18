# AI导航平台前端设计文档（Frontend Design Specification）V1.0

# 一、文档信息

| 项目 | 内容 |
| --- | --- |
| 文档名称 | 前端设计文档 |
| 项目名称 | AI导航平台 |
| 当前版本 | V1.0 |
| 更新时间 | 2026-06-17 |
| 技术框架 | Next.js 15 |
| UI方案 | Tailwind + shadcn/ui |
| 设计风格 | Modern AI Directory |
| 参考网站 | AIXZD、Futurepedia、Toolify、Augment |

# 二、设计目标

打造：

### 不是传统导航站

而是：

### AI 工具发现平台

用户第一眼看到时应该感觉：

* 专业；
* 高级；
* 信息丰富；
* 但不拥挤；
* 容易搜索；
* 容易发现工具。

# 三、整体视觉风格

关键词：

* Modern
* Clean
* AI Native
* Editorial
* Premium
* Content First

禁止：

❌ Hao123

❌ 2345

❌ OneNav 风格

❌ WordPress 导航风格

❌ 满屏链接

❌ 满屏广告

# 四、品牌配色规范

## 主背景

css id="k18o4j" #f7f3ef

页面整体基调：

暖米白。

## 主品牌色

css id="8tdkmd" #1AA049

用于：

* 按钮；
* Logo强调色；
* 分类选中；
* 标签；
* CTA。

## 主文字

css id="mlkp7q" #111111

## 次级文字

css id="yv8jje" #5F5A54

## 边框

css id="p24hca" #DED8D0

## 卡片背景

css id="u8e4xj" #FFFDF9

## Hover

css id="7m1zlr" #E8F6EC

## Footer

css id="g17m3v" #101510

# 五、字体规范

中文：

css id="r9m8q1" PingFang SC

备用：

css id="q7z0xw" Microsoft YaHei

英文：

css id="4x70i4" Inter

# 六、布局规范

最大内容宽度：

css id="v9wbsp" 1440px

内容区域：

css id="xl2v1h" 1280px

页面边距：

css id="rktvvw" 24px

# 七、栅格系统

桌面端：

text id="e5r4rr" 12 Columns

间距：

text id="q9yrb6" 24px

移动端：

text id="chv0uk" 4 Columns

# 八、圆角规范

卡片：

css id="34p6qh" 16px

按钮：

css id="6f7e1j" 12px

输入框：

css id="3sxr7l" 12px

弹窗：

css id="lznqfr" 20px

# 九、阴影规范

一级：

css id="x9h7jv" 0 1px 2px rgba(0,0,0,.06)

二级：

css id="t6x6g0" 0 6px 18px rgba(0,0,0,.08)

三级：

css id="q5o33e" 0 12px 30px rgba(0,0,0,.12)

# 十、首页设计

## Hero 区

高度：

css id="0sq8g4" 620px

包含：

### H1

发现最适合你的 AI 工具

### 描述

收录全球 AI 工具、AI 新闻、排行榜与实用场景。

### 搜索框

宽度：

css id="z4h5n6" 720px

搜索提示：

text id="l7x3wv" 搜索 AI 视频工具... 搜索 ChatGPT... 搜索 AI PPT...

### 热门标签

* AI视频
* AI编程
* AI Agent
* AI绘画
* 免费工具

# 十一、工具卡片设计

核心组件。

尺寸：

css id="l6cvvx" height: 260px

包含：

Logo

名称

一句话简介

标签

价格

支持中文

收藏按钮

Hover：

* 卡片上浮；
* 阴影增强；
* 边框变绿。

# 十二、工具列表页

布局：

text id="b94wyw" 左侧筛选 右侧内容

比例：

text id="yb2pzz" 280px / auto

筛选项：

分类

标签

免费

支持中文

是否需要科学上网

排序

# 十三、工具详情页

布局：

text id="xj44p2" 主内容 70% 侧栏 30%

主内容：

Logo

名称

简介

官网按钮

截图

详细介绍

使用场景

优缺点

侧栏：

价格

支持中文

是否免费

更新时间

分类

标签

相关工具

# 十四、分类页

顶部：

分类介绍

中间：

工具列表

底部：

SEO 内容

# 十五、排行榜页

样式参考：

Product Hunt

显示：

排名

Logo

名称

热度

评分

变化趋势

# 十六、资讯页

布局：

text id="ifqcc4" 3列卡片

内容：

封面

标题

摘要

发布时间

# 十七、专题页

SEO 核心页面。

结构：

标题

摘要

推荐工具

正文内容

FAQ

相关推荐

# 十八、用户中心

左侧菜单

右侧内容

菜单：

收藏

浏览记录

账号设置

# 十九、后台设计

风格：

现代 SaaS Admin

菜单：

Dashboard

工具

分类

标签

资讯

榜单

SEO

设置

# 二十、移动端设计

断点：

css id="8n4n4s" 768px

导航：

底部 Tab

搜索：

固定顶部

工具卡片：

单列

# 二十一、组件库清单

必须开发：

Button

Input

SearchBox

ToolCard

ToolGrid

CategoryCard

Tag

RankCard

NewsCard

TopicCard

Pagination

Modal

Drawer

Toast

Dropdown

Tabs

Breadcrumb

# 二十二、动画规范

页面切换：

150ms

Hover：

200ms

Modal：

250ms

禁止：

复杂炫酷动画

目标：

快

轻

流畅

# 二十三、无障碍要求

图片必须 Alt

按钮必须有状态

表单必须 Label

颜色不能作为唯一提示

# 二十四、SEO 页面要求

所有页面：

SSR

Title

Description

OG

JSON-LD

Canonical

必须支持。

# 二十五、首页最终结构

Header

↓

Hero

↓

热门工具

↓

今日新增

↓

热门分类

↓

排行榜

↓

AI资讯

↓

专题推荐

↓

全部工具

↓

Footer

# 二十六、设计结论

整体方向：

Futurepedia 的专业度

AIXZD 的结构

Augment 的配色气质

AI-BOT 的分类深度

=

新一代 AI 导航平台。