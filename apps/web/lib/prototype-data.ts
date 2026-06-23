export interface Tool {
  id: string;
  name: string;
  slug: string;
  logoBg: string; // Tailwind bg class for nice visual avatar
  logoText: string;
  tagline: string;
  description: string;
  categorySlug: string;
  categoryName: string;
  tags: string[];
  priceType: '免费' | '免费增值' | '收费' | '开源';
  rating: number;
  votes: number;
  favorites: number;
  isFeatured?: boolean;
  isPopular?: boolean;
  isNew?: boolean;
  websiteUrl: string;
  features: string[];
  pros: string[];
  cons: string[];
  scenarios: string[];
  audience: string[];
  faq: { q: string; a: string }[];
  comments: { user: string; avatar: string; rating: number; date: string; content: string; replies?: { user: string; content: string; date: string }[] }[];
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  seoText: string;
  iconName: string;
}

export interface Tag {
  id: string;
  name: string;
  slug: string;
  description: string;
}

export interface GeoScenario {
  id: string;
  title: string;
  slug: string;
  type: '最佳工具' | '替代工具' | '工具对比' | '使用指南' | 'FAQ' | '场景推荐';
  summary: string;
  content: string;
  recommendedTools: string[]; // Tool slugs
  comparisons: { name: string; speed: string; price: string; accuracy: string; score: number }[];
  faq: { q: string; a: string }[];
}

export interface News {
  id: string;
  title: string;
  slug: string;
  summary: string;
  content: string;
  publishedAt: string;
  category: '行业动态' | '工具更新' | '深度分析';
  viewCount: number;
  relatedTools: string[]; // Tool slugs
}

export interface Ad {
  id: string;
  name: string;
  position: '首页顶部' | '首页工具区' | '工具详情页' | '分类页' | '资讯页' | '侧边推荐位';
  image: string;
  link: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
  order: number;
}

// 1. Categories Mock Data
export const mockCategories: Category[] = [
  { id: '1', name: 'AI 对话聊天', slug: 'chat', description: '基于大语言模型的智能对话与文字助理', seoText: 'RunToAI 为您提供最新最全的 AI 对话聊天工具导航。对比 ChatGPT、Claude、Kimi 等国内外顶尖大模型聊天工具，帮助您快速找到适合日常问答、学术研究或创意写作的智能对话助理。', iconName: 'MessageSquare' },
  { id: '2', name: 'AI 绘画工具', slug: 'image', description: '生成式艺术、图片编辑与创意绘图', seoText: '想要寻找最好用的 AI 绘图工具？本分类收录了 Midjourney、Stable Diffusion、即梦 AI 等主流 AI 绘画与图像生成软件，支持文字生成图片、图片修改、画风转换及商业插画设计，提供详细的免费与增值对比。', iconName: 'Image' },
  { id: '3', name: 'AI 视频工具', slug: 'video', description: '视频剪辑、文生视频与动效合成', seoText: '精选全球热门 AI 视频生成与剪辑工具。包含 Runway Gen-2、Sora 相关替代品、可灵 AI 等，为您提供文本生成视频、视频风格化、自动剪辑等视频创作神器，助力自媒体和专业影视制作。', iconName: 'Video' },
  { id: '4', name: 'AI 编程工具', slug: 'code', description: '智能代码补全、开发助手与自动化部署', seoText: '为开发者精选的 AI 编程辅助工具。包括 Cursor、GitHub Copilot、DeepSeek 编程接口等，提供智能代码提示、Bug 修复、代码解释及全自动应用开发支持，大幅提升软件开发效率。', iconName: 'Code' },
  { id: '5', name: 'AI 写作工具', slug: 'writing', description: '文案策划、学术写作、翻译与润色', seoText: 'AI 写作与内容创作神器汇总。收录文心一言、通义千问、Notion AI 等，适用于小红书文案、公众号文章、论文润色、商务邮件等多样化场景，让文字创作效率翻倍。', iconName: 'FileText' },
  { id: '6', name: 'AI 搜索工具', slug: 'search', description: '新型检索、信息归纳与问答式搜索引擎', seoText: '颠覆传统搜索的 AI 搜索引擎库。收录 Perplexity AI、秘塔 AI 搜索等，通过自然语言理解并自动归纳全网资讯，直接给您结构化答案，免去翻看数十个网页的烦恼。', iconName: 'Search' },
  { id: '7', name: 'AI 办公工具', slug: 'office', description: 'PPT 生成、表格处理、文档管理与效率提升', seoText: 'AI 办公与效率工具箱。提供一键生成 PPT、AI 自动整理 Excel 公式、智能 PDF 阅读助手等，帮助职场人士从繁杂的行政与表格工作中解放出来。', iconName: 'Briefcase' },
  { id: '8', name: 'AI 设计工具', slug: 'design', description: 'UI 设计、海报排版与品牌视觉资产生成', seoText: '设计师必备的 AI 辅助设计工具。收录 Canva AI、即时 AI 等，涵盖 UI 界面原型生成、自动配色、图标生成和海报排版，缩短从创意到落地的设计周期。', iconName: 'Palette' },
  { id: '9', name: 'AI 音频工具', slug: 'audio', description: 'AI 配音、声音克隆、音乐创作与噪音消除', seoText: '最强 AI 音频与音乐创作工具导航。包含 Suno、Udio 等音乐生成神器，以及 ElevenLabs 声音克隆和各类降噪配音工具，自媒体配音、原创音乐制作一网打尽。', iconName: 'Music' },
  { id: '10', name: 'AI 营销工具', slug: 'marketing', description: '广告投放、SEO 优化与社媒营销助手', seoText: '助力商业变现的 AI 营销与推广工具。包含自动生成广告文案、分析社交媒体数据、进行 SEO 关键词分析的智能助手，帮助电商及企业运营者实现低成本高效转化。', iconName: 'TrendingUp' }
];

// 2. Tags Mock Data
export const mockTags: Tag[] = [
  { id: 't1', name: '免费', slug: 'free', description: '完全免费使用的 AI 工具，无任何隐形消费' },
  { id: 't2', name: '免费增值', slug: 'freemium', description: '提供免费额度，高级功能或更多额度需付费订阅' },
  { id: 't3', name: '中文友好', slug: 'chinese-friendly', description: '界面支持中文或对中文提示词理解及输出极其优秀' },
  { id: 't4', name: '开源', slug: 'open-source', description: '代码开源，支持本地部署或二次开发' },
  { id: 't5', name: '国产', slug: 'domestic', description: '由中国本土团队研发，网络访问无障碍，更懂本土习惯' },
  { id: 't6', name: '多模态', slug: 'multimodal', description: '支持文本、图像、语音、视频等多种输入输出方式' },
  { id: 't7', name: '图片生成', slug: 'text-to-image', description: '基于文字或参考图生成高质量图像' },
  { id: 't8', name: '视频生成', slug: 'text-to-video', description: '根据文本提示或单张图片生成动态视频' },
  { id: 't9', name: '代码生成', slug: 'code-generation', description: '自动编写、补全或调试编程语言代码' },
  { id: 't10', name: '写作助手', slug: 'writing-assistant', description: '辅助构思、撰写和修饰各类文字内容' },
  { id: 't11', name: '搜索增强', slug: 'search-enhancement', description: '基于全网实时数据检索与结构化总结' },
  { id: 't12', name: '团队协作', slug: 'team-collaboration', description: '支持多人在线协同、共享工作流和知识库' },
  { id: 't13', name: '商业可用', slug: 'commercial-use', description: '生成的资产可合法用于商业宣传和产品中' }
];

// 3. Tools Mock Data
export const mockTools: Tool[] = [
  {
    id: 'chatgpt',
    name: 'ChatGPT',
    slug: 'chatgpt',
    logoBg: 'bg-emerald-600',
    logoText: 'GP',
    tagline: 'OpenAI 旗下的全能型 AI 智能对话与文本生成助手',
    description: 'ChatGPT 是由 OpenAI 开发的革命性大语言模型。它能理解自然语言，执行复杂的推理、编程、翻译、写作和多模态理解。配备 GPT-4o 引擎，能够实时检索网页，进行高级数据分析，并支持语音 and 图像交互。是目前全球最普及、综合实力最强的 AI 助理之一。',
    categorySlug: 'chat',
    categoryName: 'AI 对话聊天',
    tags: ['免费增值', '中文友好', '多模态', '写作助手', '团队协作'],
    priceType: '免费增值',
    rating: 4.8,
    votes: 2450,
    favorites: 1890,
    isFeatured: true,
    isPopular: true,
    websiteUrl: 'https://chatgpt.com',
    features: [
      'GPT-4o 顶尖多模态大模型，支持文本、代码、图片及语音交互',
      '网页实时搜索，提供带引用源的最新互联网资讯',
      'Advanced Data Analysis 运行 Python 代码，生成图表和处理文件',
      'Custom GPTs 商店，允许用户针对特定领域定制专属助手',
      'DALL-E 3 高质量图像生成直接融入聊天对话'
    ],
    pros: [
      '综合逻辑推理与编程能力冠绝行业',
      '生态极其庞大，拥有数万款第三方定制 GPT 插件',
      '支持流畅的语音交互，堪比真人交流',
      '免费版可用性高，支持基础的 GPT-4o 体验'
    ],
    cons: [
      '国内用户网络访问受限，需要特殊网络环境',
      'Plus 订阅价格（20美元/月）对部分普通用户较高',
      '高并发时段可能存在回答截断或延迟'
    ],
    scenarios: [
      '程序员日常辅助查错、编写脚手架代码',
      '自媒体运营人员生成大纲、起标题、撰写文案',
      '学生与学者翻译文献、解释复杂概念与梳理逻辑',
      '跨国办公人员起草中英文专业商业邮件'
    ],
    audience: ['职场白领', '软件工程师', '内容创作者', '科研学生', '产品经理'],
    faq: [
      { q: 'ChatGPT 免费版和 Plus 付费版有什么区别？', a: '免费版可以使用 GPT-4o 的受限额度，用完后会自动降级到 GPT-3.5 级别。Plus 版本月费 20 美元，提供 5 倍的 GPT-4o 消息额度，优先体验新功能（如高级语音、新模型），并支持无限制的高级数据分析和 DALL-E 3 作图。' },
      { q: '国内用户如何注册和订阅 ChatGPT？', a: '注册需要海外邮箱（推荐 Gmail 或 Outlook）及海外手机号（部分区域已放宽免手机验证）。订阅 Plus 需要海外信用卡（如 WildCard 虚拟卡）或者使用 Apple US 礼品卡在 iOS 客户端中内购。' },
      { q: 'ChatGPT 会把我的数据拿去训练吗？', a: '默认情况下，OpenAI 会将聊天记录用于模型改进。但你可以在设置中关闭“聊天历史记录与培训”，或者使用 ChatGPT Team/Enterprise 账号，这些商业版账号的数据是默认不参与训练的。' }
    ],
    comments: [
      { user: '数字游民老王', avatar: 'W', rating: 5, date: '2026-06-20', content: '每天工作的刚需，帮我写了无数个 Python 自动化脚本。降本增效利器！' },
      { user: 'UI设计师Lisa', avatar: 'L', rating: 4, date: '2026-06-18', content: '用来脑暴文案非常好，但做图方面感觉 Midjourney 还是更细腻，DALL-E 3 有点塑料感。' },
      { user: '摸鱼小能手', avatar: 'M', rating: 5, date: '2026-06-15', content: 'GPT-4o 的速度确实飞快，配合搜索几乎代替了谷歌。' }
    ]
  },
  {
    id: 'claude',
    name: 'Claude 3.5 Sonnet',
    slug: 'claude',
    logoBg: 'bg-amber-750 bg-amber-800',
    logoText: 'CL',
    tagline: 'Anthropic 推出的具有极高文笔与超强逻辑的 AI 助理',
    description: 'Claude 是由 Anthropic 开发的 AI 助手。其最新旗舰模型 Claude 3.5 Sonnet 在写作审美、逻辑分析、复杂编程和长文本处理（200K Context）上表现极为惊艳。其推出的 Artifacts 功能能在右侧独立展示网页、代码、SVG 图像并支持实时运行，彻底颠覆了人机协作的界面形态。',
    categorySlug: 'chat',
    categoryName: 'AI 对话聊天',
    tags: ['免费增值', '多模态', '写作助手', '代码生成'],
    priceType: '免费增值',
    rating: 4.9,
    votes: 1820,
    favorites: 1540,
    isFeatured: true,
    isPopular: true,
    websiteUrl: 'https://claude.ai',
    features: [
      '20万 Token 庞大上下文窗口，能直接上传几本书或整个工程代码库',
      'Artifacts 交互面板：在侧边栏渲染并预览生成的网页、SVG、React 代码',
      '业界顶尖的编程能力，通过多步骤系统重构和编写完备应用',
      '富有同理心且文笔流畅的语言风格，极具文学美感',
      'Projects 项目功能，允许 Plus 用户构建多文档专属知识库'
    ],
    pros: [
      '代码编写比同类模型更规范、BUG 更少',
      '文笔极佳，生成的中文和英文行文流畅，绝无翻译腔',
      'Artifacts 使得开发小网页或小工具能够“即写即看”，体验极佳'
    ],
    cons: [
      '免费版消息额度极低，写两三段代码可能就会触发数小时的冷却限制',
      '国内手机号几乎无法直接通过风控校验，注册门槛极高',
      '没有原生自带的画图模型（不支持 DALL-E 类图像生成）'
    ],
    scenarios: [
      '独立开发者快速构建原型网页或交互图表',
      '作家与文案编辑进行文学润色、长篇小说大纲构思',
      '程序员分析数万行的历史遗留复杂代码文件'
    ],
    audience: ['独立开发者', '专业作家', '高级程序员', '科研学者'],
    faq: [
      { q: 'Claude 的 Artifacts 怎么开启？', a: '在登录 Claude 后，点击左下角个人头像 -> Feature Preview -> 开启 Artifacts 选项即可。在生成网页、SVG、HTML/JS 代码时就会自动在右侧展开。' },
      { q: 'Claude Pro 的价格是多少？', a: '也是每月 20 美元。开通后可以获得 5 倍的日常消息额度，并能使用 Projects 模块来管理针对特定项目的文件和上下文。' }
    ],
    comments: [
      { user: '全栈大侠', avatar: 'Q', rating: 5, date: '2026-06-22', content: 'Artifacts 吹爆！半小时内帮我写好了一个精美的贪吃蛇小游戏，直接在线玩。' },
      { user: '论文狗苦逼中', avatar: 'P', rating: 5, date: '2026-06-21', content: '理解长论文的能力无敌，上传 50 页 PDF，总结的每个痛点都非常精准。' }
    ]
  },
  {
    id: 'deepseek',
    name: 'DeepSeek-V3 / R1',
    slug: 'deepseek',
    logoBg: 'bg-blue-600',
    logoText: 'DS',
    tagline: '极度低廉的 API 价格与世界级推理能力的国产开源骄傲',
    description: 'DeepSeek（深度求索）是中国顶尖的 AI 团队。其推出的 DeepSeek-V3 及具推理思考链路的 DeepSeek-R1 模型，在数学、编程、逻辑推理上比肩世界顶级私有模型。同时，DeepSeek 坚持开源，API 接口价格仅为国外主流大模型的百分之一，引发了全球 AI 开发界的狂欢。',
    categorySlug: 'chat',
    categoryName: 'AI 对话聊天',
    tags: ['免费', '开源', '国产', '中文友好', '搜索增强', '代码生成'],
    priceType: '免费',
    rating: 4.9,
    votes: 3120,
    favorites: 2450,
    isFeatured: true,
    isPopular: true,
    isNew: true,
    websiteUrl: 'https://www.deepseek.com',
    features: [
      'DeepSeek-R1 强化学习推理模型，输出详尽的“思考过程”逻辑链',
      'API 极度便宜（100万输入 Token 仅需 1~2 元人民币，约为 GPT-4o 的 1/100）',
      '完全开源，支持本地部署（Ollama / vLLM）',
      '支持网络搜索，能够获取最新的中文以及全球动态资讯',
      '深度适配中文语境，对古诗词、公文写作、本土俚语理解出众'
    ],
    pros: [
      '性价比极其恐怖，API 成本几乎可以忽略不计',
      '思维链（Reasoning）在数学和高难算法题上正确率极高',
      '国内网络直连，访问速度极快，无需特殊网络环境'
    ],
    cons: [
      '官方网页版在高峰时段偶尔会出现“服务器繁忙”的报错',
      '多模态图像识别能力相较于 GPT-4o 仍有小幅差距'
    ],
    scenarios: [
      '开发者将 AI 接入自定义软件，实现低成本的代码助手或客服系统',
      '解决高难度的数学、逻辑、算法难题，查看思考步骤',
      '学生完成复杂的作业解题和知识检索'
    ],
    audience: ['广大开发者', '学生', '性价比极客', '科研人员', '国内企业客户'],
    faq: [
      { q: '如何本地部署 DeepSeek R1？', a: '可以通过 Ollama 框架进行部署。在本地终端输入 `ollama run deepseek-r1:8b` 即可运行 80 亿参数的蒸馏版本。若有大显存显卡，可尝试 14b、32b 乃至 70b 的版本。' },
      { q: 'DeepSeek 的 API Key 怎么获取？', a: '访问 DeepSeek 开放平台（platform.deepseek.com）注册账号，新建 API Key 即可。新注册用户通常会赠送一定额度的免费 Token。' }
    ],
    comments: [
      { user: '狂热极客', avatar: 'K', rating: 5, date: '2026-06-23', content: '国产之光！把 API 接到了我的 IDE 里，写代码顺滑程度不亚于 Copilot，价格便宜了千倍。' },
      { user: '数学老师李', avatar: 'S', rating: 5, date: '2026-06-22', content: '推理过程非常有教育价值，能看到它是怎么一步步推导公式并纠错的。' }
    ]
  },
  {
    id: 'midjourney',
    name: 'Midjourney',
    slug: 'midjourney',
    logoBg: 'bg-slate-900',
    logoText: 'MJ',
    tagline: '生成式 AI 绘画领域的绝对王者，细节与艺术感的终极工具',
    description: 'Midjourney 是一款目前全球图像生成精细度、光影质感和艺术美感最强的 AI 绘画软件。它无需繁琐的参数配置，只需输入自然语言描述，即可在数秒内输出画廊级的高清插画、人像写真、科幻场景及 3D 渲染图。',
    categorySlug: 'image',
    categoryName: 'AI 绘画工具',
    tags: ['收费', '图片生成', '商业可用'],
    priceType: '收费',
    rating: 4.7,
    votes: 1980,
    favorites: 1650,
    isFeatured: true,
    isPopular: true,
    websiteUrl: 'https://www.midjourney.com',
    features: [
      'V6 极高画质渲染，光影层次和皮肤纹理逼真度位列第一',
      '支持各种风格：写实摄影、动漫二次元、水彩国风等',
      '强大的局部重绘和画面向外延伸',
      '支持微调参数，如宽高比、混乱度等'
    ],
    pros: [
      '出图的艺术审美极佳，直接作为商用素材',
      '社区共享数百万用户的优质提示词',
      '网页端正式版上线'
    ],
    cons: [
      '没有完全免费的额度，必须付费订阅',
      '完全基于云端，无法本地部署'
    ],
    scenarios: [
      '电商运营快速生成商品背景模特',
      '游戏美术设计师创作角色原画',
      '自媒体博主制作文章配图'
    ],
    audience: ['插画师', '视觉设计师', '电商运营', '自媒体创作人'],
    faq: [],
    comments: [
      { user: '画师阿木', avatar: 'A', rating: 5, date: '2026-06-20', content: 'V6 出来的光影绝了，效率提升了 300%。' }
    ]
  },
  {
    id: 'runway',
    name: 'Runway Gen-3',
    slug: 'runway',
    logoBg: 'bg-neutral-950',
    logoText: 'RW',
    tagline: '好莱坞级别的 AI 视频生成与电影级特效创作平台',
    description: 'Runway 是 AI 视频领域的先驱者。其推出的 Gen-3 Alpha 能够从一段简短的文字或一张静态图片，生成具有电影级光影、镜头平移、流体动力学的超高逼真度视频。',
    categorySlug: 'video',
    categoryName: 'AI 视频工具',
    tags: ['免费增值', '视频生成', '多模态'],
    priceType: '免费增值',
    rating: 4.6,
    votes: 950,
    favorites: 730,
    isFeatured: true,
    isNew: true,
    websiteUrl: 'https://runwayml.com',
    features: [
      'Gen-3 Alpha 电影级文生视频与图生视频',
      '运动画笔（Motion Brush）控制局部运动',
      '专业摄影机运镜控制'
    ],
    pros: [
      '生成的物理运动逻辑非常自然',
      '支持对镜头轨迹与局部的微观控制'
    ],
    cons: [
      '视频渲染速度较慢，额度消耗极快',
      '免费版有水印，限制分辨率'
    ],
    scenarios: [
      '导演与影视工作者快速制作视频分镜样片',
      '广告公司低成本制作炫酷的概念展示片'
    ],
    audience: ['影视剪辑师', '广告导演', '自媒体视频创作者'],
    faq: [],
    comments: []
  },
  {
    id: 'perplexity',
    name: 'Perplexity',
    slug: 'perplexity',
    logoBg: 'bg-teal-800',
    logoText: 'PX',
    tagline: '重塑搜索体验的对话式 AI 知识问答与信息检索引擎',
    description: 'Perplexity 是一款划时代的对话式搜索引擎。它能直接理解你的复杂提问，在数秒内检索全网数十个相关网页，提炼核心事实，并输出带有清晰引用角标的结构化中文回答。',
    categorySlug: 'search',
    categoryName: 'AI 搜索工具',
    tags: ['免费增值', '中文友好', '搜索增强', '写作助手'],
    priceType: '免费增值',
    rating: 4.8,
    votes: 1540,
    favorites: 1210,
    isPopular: true,
    websiteUrl: 'https://www.perplexity.ai',
    features: [
      'Pro Search 功能进行多次检索链条',
      '带有来源网址脚注，可随时核对真实性',
      '支持 Focus 指定特定学术或社区检索'
    ],
    pros: [
      '幻觉少，所有结论有真实网页出处',
      '极大地节省了做市场调研的时间'
    ],
    cons: [
      '国内网络无法直连',
      '依赖源信息质量'
    ],
    scenarios: [
      '市场分析师快速编写特定行业分析报告',
      '学生写论文时搜集学术文献和事实数据'
    ],
    audience: ['科研人员', '分析师', '自媒体作者'],
    faq: [],
    comments: []
  },
  {
    id: 'cursor',
    name: 'Cursor',
    slug: 'cursor',
    logoBg: 'bg-neutral-900',
    logoText: 'CR',
    tagline: '基于 VS Code 深度定制的下一代 AI 编程集成开发环境',
    description: 'Cursor 是一款专为 AI 辅助编程而生的集成开发环境。支持一键重构代码库（Composer）、全项目上下文理解（@Workspace），并能直接替开发者修改多文件、解决报错、编写自动化测试。',
    categorySlug: 'code',
    categoryName: 'AI 编程工具',
    tags: ['免费增值', '代码生成', '团队协作'],
    priceType: '免费增值',
    rating: 4.9,
    votes: 1650,
    favorites: 1420,
    isFeatured: true,
    isPopular: true,
    websiteUrl: 'https://www.cursor.com',
    features: [
      'Tab 预测下一行修改并支持多行预测',
      'Composer 多文件协同编辑，一键生成模块',
      '@ 扩展上下文引入'
    ],
    pros: [
      '对大型项目的理解能力惊人',
      '内置最新模型（如 Claude 3.5 Sonnet）'
    ],
    cons: [
      '免费版快速查询次数较少',
      '大项目扫描索引较占显存/内存'
    ],
    scenarios: [
      '前端工程师快速开发 React/Vue 交互页面',
      '小白零基础搭建并跑通本地脚本'
    ],
    audience: ['软件工程师', '开发者', '技术创业者'],
    faq: [],
    comments: []
  },
  {
    id: 'suno',
    name: 'Suno V3.5',
    slug: 'suno',
    logoBg: 'bg-amber-600',
    logoText: 'SU',
    tagline: '音乐创作民主化的领航者，输入歌词一键生成广播级音质歌曲',
    description: 'Suno 是一款风靡全球的 AI 音乐生成平台。用户只需输入想要创作的曲风和歌词，Suno 就能在两分钟内生成两首包含人声主唱、和声、配乐编曲完整的歌曲。',
    categorySlug: 'audio',
    categoryName: 'AI 音频工具',
    tags: ['免费增值', '商业可用'],
    priceType: '免费增值',
    rating: 4.8,
    votes: 1120,
    favorites: 930,
    isFeatured: true,
    websiteUrl: 'https://suno.com',
    features: [
      '两分钟生成完整词曲唱全长歌曲',
      '支持 Audio Input 导入哼唱旋律扩写',
      '涵盖流行、古典、爵士等上千种风格'
    ],
    pros: [
      '人声合成极其自然，广播级音质',
      '支持音乐续写，做长篇作品'
    ],
    cons: [
      '偶尔出现吐字不清或中段跑调',
      '免费版积分有限且不可商用'
    ],
    scenarios: [
      '自媒体定制专属频道背景音乐',
      '快速制作原创广告片配乐'
    ],
    audience: ['音乐制作人', '视频创作者', '自媒体玩家'],
    faq: [],
    comments: []
  },
  {
    id: 'kimi',
    name: 'Kimi 智能助手',
    slug: 'kimi',
    logoBg: 'bg-cyan-800',
    logoText: 'KM',
    tagline: '月之暗面推出，以超长无损上下文和精准文档阅读著称的国产优秀 AI',
    description: 'Kimi 是由月之暗面（Moonshot AI）开发的智能助理。支持高达数百万字的无损上下文输入，在阅读长合同、海量财报及网页链接归纳上具有高准确度。',
    categorySlug: 'writing',
    categoryName: 'AI 写作工具',
    tags: ['免费', '国产', '中文友好', '写作助手'],
    priceType: '免费',
    rating: 4.8,
    votes: 2150,
    favorites: 1720,
    isPopular: true,
    websiteUrl: 'https://kimi.moonshot.cn',
    features: [
      '百万字级别超长上下文输入',
      'Kimi 探索版多步骤联网检索深度调研',
      '支持 Word, PDF, Excel 拖拽解析'
    ],
    pros: [
      '对大篇幅中文财报提炼和对比非常精准',
      '完全免费使用，直连顺畅'
    ],
    cons: [
      '编程代码编写与复杂推导逊于国外顶尖模型'
    ],
    scenarios: [
      '法务律师快速审查百页复杂合同',
      '分析师对比 5 家公司财报生成差异表'
    ],
    audience: ['法务人员', '分析师', '学生', '行政白领'],
    faq: [],
    comments: []
  },
  {
    id: 'canva',
    name: 'Canva AI',
    slug: 'canva-ai',
    logoBg: 'bg-indigo-600',
    logoText: 'CV',
    tagline: '设计小白一键生成精美海报、文案排版和 PPT 演示的智能画布',
    description: 'Canva 将 AI 创意工具箱融入了其强大的平面设计平台。用户只需输入描述，AI 便能自动排版出多尺寸精美海报与演示文稿。',
    categorySlug: 'design',
    categoryName: 'AI 设计工具',
    tags: ['免费增值', '中文友好', '图片生成'],
    priceType: '免费增值',
    rating: 4.5,
    votes: 820,
    favorites: 610,
    websiteUrl: 'https://www.canva.cn',
    features: [
      '魔法设计直接生成海报、PPT',
      '智能魔改涂抹替换图像元素',
      '一键智能抠图拖拽'
    ],
    pros: [
      '排版精美，生成的都是可二次修改的矢量或独立图层',
      '小白友好，拖拉拽轻松上手'
    ],
    cons: [
      'AI 自由创作度略低于 Midjourney',
      '高端模板和字体需要 Pro 会员'
    ],
    scenarios: [
      '自媒体运营一键排版小红书海报',
      '销售人员 10 分钟生成框架 PPT'
    ],
    audience: ['新媒体运营', '中小企业主', '行政文秘'],
    faq: [],
    comments: []
  }
];

// 4. GEO Scenarios Mock Data
export const mockGeoScenarios: GeoScenario[] = [
  {
    id: 'geo-1',
    title: '做短视频用什么 AI 工具？从脚本到剪辑全流程推荐',
    slug: 'best-ai-video-tools',
    type: '最佳工具',
    summary: '随着生成式 AI 的爆发，做短视频的门槛已经被降到了尘埃里。本文将详细拆解从「文案脚本脑暴」到「数字人配音」，再到「文生视频」与「自动剪辑」的一站式短视频制作 AI 工具链，帮助你一个人也能批量起号。',
    content: `
### 一、短视频制作的 AI 工具链闭环

要通过 AI 高效产出短视频，我们可以把制作流程拆解为四个主要阶段：

1. **文案与脚本阶段**：利用大模型脑暴创意、编写爆款文案和口播稿。
2. **音频与配音阶段**：通过拟真度极高的 AI 克隆人声，或者将脚本一键转为语音。
3. **视频画面生成**：将文字提示词生成炫酷的背景空镜，或者使用图片生成连贯的微动态视频。
4. **视频包装与剪辑**：自动生成双语字幕、自动剪辑和无缝包装。

---

### 二、核心推荐工具详解

我们在下方对比了最受短视频创作者追捧的四款 AI 核心利器。无论你是要做知识科普口播、唯美意境空镜，还是酷炫概念片，这些工具都能提供出色的效果。
`,
    recommendedTools: ['chatgpt', 'kimi', 'runway', 'suno'],
    comparisons: [
      { name: 'ChatGPT (脚本脑暴)', speed: '极快', price: '免费/20$/月', accuracy: '逻辑缜密，文案套路深', score: 9.5 },
      { name: 'Kimi (资料整理)', speed: '较快', price: '完全免费', accuracy: '整理中文长文章，提取金句极佳', score: 9.2 },
      { name: 'Runway Gen-3 (视频生成)', speed: '一般', price: '限免/付费', accuracy: '画面有电影质感，运镜非常高级', score: 8.9 },
      { name: 'Suno (音效配乐)', speed: '极快', price: '免费/10$/月', accuracy: '音乐情绪饱满，广播级编曲音质', score: 9.4 }
    ],
    faq: [
      { q: 'AI 生成的短视频真的能拿来发布吗？会不会被平台判定为低质？', a: '如果直接用 AI 批量合成毫无逻辑的纯空镜+AI 机械配音，容易被平台限流。但如果你加入了人声配音、人工剪辑逻辑，并用 AI 画面来辅助呈现（如知识科普视频、概念演示视频），平台是完全允许且非常支持的。' },
      { q: '小白如何开始做第一支 AI 短视频？', a: '第一步：用 Kimi 搜集当前热门话题，写出 300 字口播脚本。第二步：把脚本导入 ElevenLabs 或剪映生成拟真配音。第三步：将配音中的核心名词用 Midjourney 画出精美图片。第四步：用 Runway 将图片转为 4s 的动态视频。第五步：在剪映中拼装并加上背景音乐导出。' }
    ]
  },
  {
    id: 'geo-2',
    title: 'ChatGPT 替代品有哪些？这 4 款国产与海外神器绝不容错过',
    slug: 'chatgpt-alternatives',
    type: '替代工具',
    summary: 'ChatGPT 虽好，但国内网络不便、注册困难等问题阻碍了很多人。本文精选了国内外最好用的几款 ChatGPT 替代方案，包括开源极低成本的 DeepSeek 以及国内免翻墙的 Kimi，进行深度评测与对比。',
    content: '这里是 ChatGPT 替代品详细测评，分析各款工具的优缺点与适用场景...',
    recommendedTools: ['claude', 'deepseek', 'kimi', 'perplexity'],
    comparisons: [
      { name: 'Claude 3.5', speed: '极快', price: '免费增值', accuracy: '代码与文笔完美', score: 9.8 },
      { name: 'DeepSeek R1', speed: '中等', price: '极度便宜', accuracy: '数学推理与编程极强', score: 9.6 },
      { name: 'Kimi 智能助手', speed: '极快', price: '完全免费', accuracy: '长文档归纳与探索搜索', score: 9.0 }
    ],
    faq: []
  },
  {
    id: 'geo-3',
    title: 'AI 绘画工具哪个好？Midjourney 与 Stable Diffusion 深度对比',
    slug: 'midjourney-vs-stable-diffusion',
    type: '工具对比',
    summary: 'Midjourney 和 Stable Diffusion 是目前 AI 生成图像领域的两大霸主。本站提供最全面的上手门槛、配置要求和商业商用分析。',
    content: '详细对比 Midjourney 与 Stable Diffusion 在各种维度下的差异，分析谁更适合电商，谁更适合设计...',
    recommendedTools: ['midjourney', 'canva-ai'],
    comparisons: [
      { name: 'Midjourney', speed: '30s', price: '10$-30$/月', accuracy: '艺术质感超群，傻瓜操作', score: 9.7 },
      { name: 'Stable Diffusion', speed: '取决于显卡', price: '完全免费/开源', accuracy: '控制线精准，模型微调自由度极高', score: 9.5 }
    ],
    faq: []
  }
];

// 5. News Mock Data
export const mockNews: News[] = [
  {
    id: 'news-1',
    title: '国产大模型大爆发！DeepSeek 开放平台 API 价格降至冰点，引发全球开发者关注',
    slug: 'deepseek-api-price-drop',
    summary: '中国 AI 创企 DeepSeek 再次震撼业界。其最新发布的旗舰大模型 DeepSeek-V3 不仅在多项能力上比肩国外顶尖私有大模型，同时 API 的价格直降至每百万 Token 仅需 1~2 元人民币，低至 GPT-4o 的百分之一。分析人士认为，这将彻底改变全球大模型 API 的竞争格局，加速中小企业 AI 应用落地。',
    content: `
近日，国内大模型初创公司 DeepSeek（深度求索）宣布其旗舰大模型 DeepSeek-V3 正式上线并开源。更引人瞩目的是，其 API 服务价格直降至极低水平：输入每百万 Token 仅需 1 元人民币，输出每百万 Token 为 2 元人民币。这一定价约为 OpenAI 旗舰模型 GPT-4o 的百分之一，在业界引发了强烈震荡。

### 颠覆性的价格意味着什么？

1. **中小创企的福音**：以往开发一款基于大模型的智能客服或代码助手，每月的 API 费用可能高达数万元。DeepSeek 的新定价直接将这一门槛砍到了几百元，让“人人都能接得起 AI，人人都能用得起大模型”成为现实。
2. **开源生态的胜利**：DeepSeek 将 V3 模型的全部权重以及 R1 思考模型的蒸馏版本全部开源在 GitHub 上，允许企业和学术界自由下载、本地私有化部署。
3. **推动行业内卷**：面对 DeepSeek 的强力阻击，硅谷巨头面临极大的定价压力。许多国外开发者表示已将自己的辅助开发软件、内容生成系统的后台接口全部平替为 DeepSeek。

作为普通用户，可以直接在官方网页版或手机 App 中免费体验这批顶尖国产模型。对于广大程序员和极客而言，通过 Cursor 等工具接入 DeepSeek API，也能以低廉的价格享受到世界级的代码编写支持。
`,
    publishedAt: '2026-06-23 10:30',
    category: '行业动态',
    viewCount: 15420,
    relatedTools: ['deepseek', 'cursor']
  },
  {
    id: 'news-2',
    title: 'Anthropic 发布 Artifacts 协作新形态，Claude 3.5 Sonnet 正式支持在右侧面板直接预览 SVG 与 React 代码',
    slug: 'claude-artifacts-feature',
    summary: '大模型独角兽 Anthropic 宣布推出全新人机协同界面 Artifacts。当用户让 Claude 3.5 Sonnet 编写代码、绘制图形时，相关结果会在屏幕右侧以独立卡片展开，支持实时预览。',
    content: '关于 Claude 3.5 Sonnet 推出 Artifacts 的深度解读，包括如何利用 Artifacts 几分钟写出小游戏...',
    publishedAt: '2026-06-21 08:45',
    category: '工具更新',
    viewCount: 9850,
    relatedTools: ['claude']
  },
  {
    id: 'news-3',
    title: 'OpenAI GPT-4o 高级语音模式正式推送！支持极低延迟对话，可模仿多种音调与情感',
    slug: 'chatgpt-advanced-voice-mode',
    summary: '备受期待的 ChatGPT 高级语音模式终于向 Plus 及 Team 用户全量推送。该模式实现了直接的语音到语音端到端处理，延迟降低到了真人水平（300ms 左右）。',
    content: '探讨 OpenAI 高级语音模式的实际体验，其原理与应用，以及对传统外语培训、客服系统的巨大冲击...',
    publishedAt: '2026-06-18 14:15',
    category: '工具更新',
    viewCount: 12300,
    relatedTools: ['chatgpt']
  },
  {
    id: 'news-4',
    title: 'Suno 音乐生成器更新 V3.5：音质大幅迈向广播级，最大生成时长扩展至 4 分钟',
    slug: 'suno-v3-5-released',
    summary: '全球顶尖 AI 音乐生成平台 Suno 发布 V3.5 重大更新。本次升级主要围绕声音清晰度与结构一致性展开。',
    content: '分析 Suno V3.5 的音质改变、新增音频上传旋律扩写功能的体验，以及自媒体博主如何合法合规商用 Suno 生成的音乐...',
    publishedAt: '2026-06-15 09:00',
    category: '工具更新',
    viewCount: 7640,
    relatedTools: ['suno']
  }
];

// 6. Ads Mock Data
export const mockAds: Ad[] = [
  {
    id: 'ad-1',
    name: '蓝海 AI 孵化器 10 天快速起号课',
    position: '首页顶部',
    image: '🔥 赞助商：零基础掌握 AI 绘画与短视频 3 天实战营！助你打造超级个体 (点击了解合作详情)',
    link: '/prototype/business',
    startDate: '2026-06-01',
    endDate: '2026-07-01',
    isActive: true,
    order: 1
  },
  {
    id: 'ad-2',
    name: 'WildCard 虚拟信用卡 - 一键订阅海外 AI 服务特权通道',
    position: '首页工具区',
    image: '💳 赞助商推荐：一键开通 ChatGPT Plus, Claude, Midjourney 会员！输入专属邀请码 RUNTOAI 立减 2 美元。',
    link: 'https://bewildcard.com',
    startDate: '2026-06-01',
    endDate: '2026-08-01',
    isActive: true,
    order: 2
  },
  {
    id: 'ad-3',
    name: '阿里云 GPU 算力云服务器优惠购',
    position: '工具详情页',
    image: '☁️ 开发者福利：深度学习与大模型部署首选！阿里云强劲 GPU 算力主机，新用户享受特惠价格。',
    link: 'https://aliyun.com',
    startDate: '2026-06-01',
    endDate: '2026-12-31',
    isActive: true,
    order: 1
  },
  {
    id: 'ad-4',
    name: '即梦 AI 专业图像生成课',
    position: '分类页',
    image: '🎨 推荐位：国产绘图神作！即梦 AI 绘画与视频生成实战技巧班，零基础上手视觉设计。',
    link: '/prototype/tools',
    startDate: '2026-06-01',
    endDate: '2026-08-30',
    isActive: true,
    order: 1
  }
];

// Helper database store to simulate submissions in memory or client-side storage
export const mockSubmissions = [
  {
    id: 'sub-1',
    toolName: 'DreamSketch AI',
    websiteUrl: 'https://dreamsketch.io',
    tagline: '输入草图一键生成专业建筑效果图',
    description: '这是一款专为室内设计师和建筑师研发的 AI 草图渲染工具，支持手绘草图一键转为 3D 实景渲染，大幅缩短提案周期。',
    categorySlug: 'design',
    categoryName: 'AI 设计工具',
    tags: ['免费增值', '中文友好'],
    priceType: '免费增值',
    logoUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=80&h=80&fit=crop',
    submitterName: '张建国',
    submitterEmail: 'jianguo.zhang@design.com',
    notes: '希望能够尽快审核，我们的产品刚刚上线，非常适合设计师群体。',
    submittedAt: '2026-06-22 17:35',
    status: '待审核',
    adminRemarks: ''
  },
  {
    id: 'sub-2',
    toolName: 'CodeWhisperer Plus',
    websiteUrl: 'https://codewhisperer.net',
    tagline: '本地轻量级离线 AI 编程伴侣',
    description: '基于小参数量蒸馏模型实现的 IDE 离线代码提示插件，保障企业代码资产隐私，无需联网即可使用。',
    categorySlug: 'code',
    categoryName: 'AI 编程工具',
    tags: ['免费', '开源'],
    priceType: '免费',
    logoUrl: 'https://images.unsplash.com/photo-1607799279861-4dd421887fb3?w=80&h=80&fit=crop',
    submitterName: '李小飞',
    submitterEmail: 'xiaofei.li@oss.org',
    notes: '完全开源的本地化插件，希望加入开源/免费分类。',
    submittedAt: '2026-06-20 11:20',
    status: '已拒绝',
    adminRemarks: '链接无法访问，且产品介绍过于简单。'
  },
  {
    id: 'sub-3',
    toolName: 'QuickPPT AI',
    websiteUrl: 'https://quickppt.cn',
    tagline: '大纲一键转精致排版 PPT 幻灯片',
    description: '通过文字大纲一键生成精美多页 PPT 的效率工具，支持导出 PPTX 可编辑图层，拥有丰富的主题库。',
    categorySlug: 'office',
    categoryName: 'AI 办公工具',
    tags: ['免费增值', '国产', '中文友好'],
    priceType: '免费增值',
    logoUrl: 'https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?w=80&h=80&fit=crop',
    submitterName: '王办公',
    submitterEmail: 'wangbg@quickppt.cn',
    notes: '非常适合职场人快速汇报。',
    submittedAt: '2026-06-19 14:22',
    status: '已发布',
    adminRemarks: '产品形态完整，已转换为正式工具库草稿并发布。'
  }
];
