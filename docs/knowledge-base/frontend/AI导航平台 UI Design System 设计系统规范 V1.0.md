# AI导航平台 UI Design System 设计系统规范 V1.0

# 一、文档信息

| 项目 | 内容 |
| --- | --- |
| 文档名称 | UI Design System |
| 项目名称 | AI导航平台 |
| 当前版本 | V1.0 |
| 更新时间 | 2026-06-17 |
| 适用对象 | UI设计、前端开发、产品、运营 |
| 设计方向 | Modern AI Directory |
| 参考风格 | Augment 配色气质 + Futurepedia 信息结构 + AIXZD 导航体验 |

# 二、设计系统目标

设计系统用于统一：

* 颜色；
* 字体；
* 间距；
* 圆角；
* 阴影；
* 按钮；
* 输入框；
* 卡片；
* 标签；
* 导航；
* 榜单；
* 后台组件；
* 响应式布局。

目标是保证：

1. 前台页面风格统一；
2. 后台管理体验稳定；
3. 开发组件可复用；
4. 未来页面扩展不混乱；
5. SEO 内容页也保持高级感；
6. 移动端体验一致。

# 三、品牌气质

关键词：

* 清晰；
* 现代；
* 温暖；
* 专业；
* 高级；
* 内容友好；
* 工具感强；
* AI 原生感。

# 四、基础色彩 Token

## 4.1 背景色

| Token | 色值 | 用途 |
| --- | --- | --- |
| bg.page | #f7f3ef | 页面主背景 |
| bg.card | #FFFDF9 | 卡片背景 |
| bg.muted | #EFE9E1 | 次级背景 |
| bg.hover | #E8F6EC | Hover 背景 |
| bg.dark | #101510 | Footer / 深色区块 |

## 4.2 品牌色

| Token | 色值 | 用途 |
| --- | --- | --- |
| brand.primary | #1AA049 | 主按钮、强调、选中状态 |
| brand.primaryHover | #138A3D | 主按钮 Hover |
| brand.primaryLight | #E8F6EC | 标签、浅色强调 |
| brand.primaryDark | #0E5F2A | 深色强调 |

## 4.3 文本色

| Token | 色值 | 用途 |
| --- | --- | --- |
| text.primary | #111111 | 主标题、正文 |
| text.secondary | #5F5A54 | 描述文字 |
| text.muted | #8A8178 | 弱提示 |
| text.inverse | #FFFFFF | 深色背景文字 |

## 4.4 边框色

| Token | 色值 | 用途 |
| --- | --- | --- |
| border.default | #DED8D0 | 默认边框 |
| border.strong | #C8BFB4 | 强边框 |
| border.active | #1AA049 | 激活边框 |

## 4.5 状态色

| Token | 色值 | 用途 |
| --- | --- | --- |
| success | #1AA049 | 成功 |
| warning | #D9822B | 警告 |
| danger | #C2410C | 错误 |
| info | #2563EB | 信息 |

# 五、Tailwind 主题建议

js id="kn0qan" theme: { extend: { colors: { page: "#f7f3ef", card: "#FFFDF9", muted: "#EFE9E1", hover: "#E8F6EC", dark: "#101510", primary: "#1AA049", primaryHover: "#138A3D", primaryLight: "#E8F6EC", primaryDark: "#0E5F2A", textPrimary: "#111111", textSecondary: "#5F5A54", textMuted: "#8A8178", borderDefault: "#DED8D0", borderStrong: "#C8BFB4", warning: "#D9822B", danger: "#C2410C", info: "#2563EB" }, borderRadius: { card: "16px", button: "12px", input: "12px", modal: "20px" }, boxShadow: { soft: "0 1px 2px rgba(0,0,0,.06)", card: "0 6px 18px rgba(0,0,0,.08)", float: "0 12px 30px rgba(0,0,0,.12)" } } }

# 六、字体系统

## 6.1 中文

优先：

text id="zjzhkg" PingFang SC

备用：

text id="55fw62" Microsoft YaHei

## 6.2 英文

text id="ebjjvh" Inter

## 6.3 字号规范

| 用途 | 字号 | 行高 | 字重 |
| --- | --- | --- | --- |
| Hero 标题 | 56px | 1.1 | 700 |
| 页面标题 | 40px | 1.2 | 700 |
| 区块标题 | 28px | 1.3 | 700 |
| 卡片标题 | 18px | 1.4 | 600 |
| 正文 | 16px | 1.7 | 400 |
| 辅助文字 | 14px | 1.5 | 400 |
| 标签文字 | 13px | 1.4 | 500 |
| 小字 | 12px | 1.4 | 400 |

# 七、间距系统

采用 4px 基础单位。

| Token | 数值 |
| --- | --- |
| space.1 | 4px |
| space.2 | 8px |
| space.3 | 12px |
| space.4 | 16px |
| space.5 | 20px |
| space.6 | 24px |
| space.8 | 32px |
| space.10 | 40px |
| space.12 | 48px |
| space.16 | 64px |
| space.20 | 80px |
| space.24 | 96px |

# 八、布局系统

## 8.1 页面最大宽度

css id="2hcrn4" max-width: 1440px;

## 8.2 内容容器宽度

css id="5wlh0k" max-width: 1280px;

## 8.3 页面左右边距

PC：

css id="0ui5a4" 24px

移动端：

css id="fcpgc5" 16px

## 8.4 栅格

PC：

12 列。

平板：

8 列。

移动端：

4 列。

# 九、按钮规范

## 9.1 Primary Button

用途：

* 搜索；
* 官网访问；
* 登录；
* 提交。

样式：

css id="qa9bp5" background: #1AA049; color: #FFFFFF; border-radius: 12px; height: 44px; padding: 0 20px; font-weight: 600;

Hover：

css id="vceri9" background: #138A3D;

## 9.2 Secondary Button

用途：

* 收藏；
* 筛选；
* 次要操作。

样式：

css id="e63tgz" background: #FFFDF9; color: #111111; border: 1px solid #DED8D0;

Hover：

css id="jcagnm" background: #E8F6EC; border-color: #1AA049;

## 9.3 Ghost Button

用途：

* 顶部导航；
* 文本操作。

样式：

css id="cmmzz0" background: transparent; color: #111111;

# 十、输入框规范

## 10.1 普通输入框

css id="96r8gp" height: 44px; border-radius: 12px; border: 1px solid #DED8D0; background: #FFFDF9; padding: 0 14px;

Focus：

css id="33pjpj" border-color: #1AA049; box-shadow: 0 0 0 3px rgba(26,160,73,.12);

## 10.2 搜索框

首页搜索框：

css id="v0zoac" height: 64px; border-radius: 18px; font-size: 18px; padding: 0 24px;

列表搜索框：

css id="doqh8z" height: 48px; border-radius: 14px;

# 十一、ToolCard 组件规范

ToolCard 是整个前台最重要组件。

## 11.1 尺寸

PC：

css id="cxrwe2" min-height: 240px;

移动端：

css id="ajhykd" min-height: 200px;

## 11.2 结构

包含：

1. Logo；
2. 工具名称；
3. 简短描述；
4. 标签；
5. 是否免费；
6. 是否支持中文；
7. 收藏按钮；
8. 官网入口。

## 11.3 样式

css id="bxeowv" background: #FFFDF9; border: 1px solid #DED8D0; border-radius: 16px; padding: 20px;

Hover：

css id="twfsd5" transform: translateY(-2px); box-shadow: 0 6px 18px rgba(0,0,0,.08); border-color: #1AA049;

# 十二、CategoryCard 组件规范

用于首页分类入口。

结构：

* 图标；
* 分类名称；
* 工具数量；
* 简介。

样式：

浅卡片。

Hover 绿色边框。

# 十三、Tag 组件规范

## 13.1 普通标签

css id="bxxcxz" background: #EFE9E1; color: #5F5A54; border-radius: 999px; padding: 4px 10px; font-size: 13px;

## 13.2 激活标签

css id="xj1ouw" background: #E8F6EC; color: #0E5F2A; border: 1px solid #1AA049;

# 十四、排行榜组件

结构：

* 排名；
* Logo；
* 工具名；
* 分类；
* 热度；
* 官网按钮；
* 收藏。

Top3 需要视觉强调。

# 十五、NewsCard 组件

结构：

* 封面；
* 标题；
* 摘要；
* 发布时间；
* 来源；
* 关联工具。

样式：

内容卡片。

# 十六、TopicCard 组件

结构：

* 专题标题；
* 摘要；
* 关联工具数量；
* 封面；
* 阅读入口。

# 十七、导航 Header

高度：

css id="usv5t9" 72px

结构：

Logo

导航菜单

搜索入口

登录按钮

吸顶：

支持。

移动端：

汉堡菜单。

# 十八、Footer

背景：

css id="qmdx0e" #101510

内容：

* Logo；
* 简介；
* 分类入口；
* 友情链接；
* ICP；
* 联系方式；
* 社交链接。

# 十九、后台组件规范

后台整体风格：

* 更紧凑；
* 更高效；
* 表格优先；
* 操作明确；
* 不追求花哨。

组件：

* DataTable；
* FilterBar；
* FormDrawer；
* ImageUploader；
* RichTextEditor；
* SeoEditor；
* ConfirmDialog；
* StatusBadge；
* BatchActionBar。

# 二十、状态 Badge

| 状态 | 样式 |
| --- | --- |
| 已发布 | 绿色 |
| 草稿 | 灰色 |
| 下架 | 橙色 |
| 驳回 | 红色 |
| 待审核 | 蓝色 |

# 二十一、空状态

当无数据时显示：

* 插画；
* 简短提示；
* 操作按钮。

示例：

text id="hd3jsm" 暂无工具，点击新增第一个 AI 工具。

# 二十二、Loading 状态

使用：

* Skeleton；
* Spinner；
* Button Loading。

列表页优先用 Skeleton。

# 二十三、Toast 规范

成功：

绿色。

失败：

红色。

警告：

橙色。

信息：

蓝色。

# 二十四、响应式规范

## PC

ToolCard：

4 列。

## 平板

ToolCard：

3 列。

## 手机

ToolCard：

1 列。

筛选器：

移动端变为 Drawer。

# 二十五、暗色模式策略

MVP 不做完整暗黑模式。

但预留 Token。

V2 可做：

text id="x0hesg" dark:bg dark:text dark:border

# 二十六、Figma 组件建议

Figma 组件库：

* Button；
* Input；
* SearchBox；
* ToolCard；
* CategoryCard；
* Tag；
* Badge；
* Header；
* Footer；
* ToolDetailHeader；
* RankItem；
* NewsCard；
* TopicCard；
* AdminTable；
* AdminForm；
* SEOEditor。

# 二十七、设计验收标准

设计系统通过条件：

* 色彩 Token 完整；
* 字体规范明确；
* 间距规范统一；
* 按钮状态完整；
* ToolCard 规范完整；
* 搜索框规范完整；
* 移动端适配明确；
* 后台组件有规范；
* Tailwind 可直接配置；
* Figma 可直接组件化。

# 二十八、版本记录

| 版本 | 日期 | 说明 |
| --- | --- | --- |
| V1.0 | 2026-06-17 | 完成 UI Design System 初稿 |