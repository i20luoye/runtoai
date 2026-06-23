// RunToAI 原型站 Mock Data
// 所有数据均为静态模拟，后续可替换为 Supabase / Prisma 真实数据。

export type Pricing = '免费' | '免费增值' | '付费' | '试用'

export interface Category {
  slug: string
  name: string
  description: string
  seo: string
  count: number
}

export interface Tag {
  slug: string
  name: string
  description: string
}

export interface FaqItem {
  q: string
  a: string
}

export interface Tool {
  slug: string
  name: string
  tagline: string
  description: string
  category: string // category slug
  tags: string[] // tag slugs
  pricing: Pricing
  rating: number
  ratingCount: number
  favorites: number
  views: number
  featured: boolean
  hot: boolean
  isNew: boolean
  createdAt: string
  website: string
  color: string // logo 底色
  features: string[]
  audience: string[]
  scenarios: string[]
  pros: string[]
  cons: string[]
  pricingDetail: string
  faq: FaqItem[]
  related: string[] // tool slugs
  alternatives: string[] // tool slugs
  status: '已发布' | '草稿' | '待审核'
}

export interface NewsItem {
  slug: string
  title: string
  date: string
  category: '行业动态' | '工具更新' | '模型发布' | '盘点'
  summary: string
  content: string[]
  hot: boolean
  relatedTools: string[]
}

export type GeoType = '最佳工具' | '替代工具' | '工具对比' | '使用指南' | 'FAQ' | '场景推荐'

export interface GeoScenario {
  slug: string
  title: string
  type: GeoType
  summary: string
  answer: string
  hot: boolean
  isNew: boolean
  views: number
  recommended: { tool: string; reason: string }[]
  comparison: { feature: string; values: string[] }[]
  faq: FaqItem[]
}

export interface Comment {
  id: string
  user: string
  avatarColor: string
  rating: number
  date: string
  content: string
}

export interface Submission {
  id: string
  name: string
  website: string
  category: string
  tagline: string
  submitter: string
  email: string
  date: string
  status: '待审核' | '已通过' | '已拒绝'
}

export interface Ad {
  id: string
  name: string
  position: string
  link: string
  start: string
  end: string
  enabled: boolean
  order: number
}

export const categories: Category[] = [
  { slug: 'chat', name: 'AI 对话聊天', description: '智能对话助手，覆盖问答、写作、编程、翻译等通用任务。', seo: '精选优质 AI 对话聊天工具，帮助你完成日常问答、内容创作与效率提升。', count: 24 },
  { slug: 'image', name: 'AI 绘画工具', description: '从文字生成图像、插画、海报与艺术作品的 AI 工具。', seo: '汇总主流 AI 绘画与图像生成工具，适合设计师、插画师与内容创作者。', count: 31 },
  { slug: 'video', name: 'AI 视频工具', description: '文本生成视频、数字人、视频剪辑与特效的 AI 工具。', seo: '盘点 AI 视频生成与剪辑工具，助力短视频与影视创作高效产出。', count: 18 },
  { slug: 'code', name: 'AI 编程工具', description: '代码补全、代码生成、调试与重构的 AI 编程助手。', seo: '为程序员精选 AI 编程工具，提升编码效率与代码质量。', count: 16 },
  { slug: 'writing', name: 'AI 写作工具', description: '文案、营销、长文与改写的 AI 写作助手。', seo: '适合中文写作的 AI 工具合集，覆盖文案、公众号、营销内容创作。', count: 22 },
  { slug: 'search', name: 'AI 搜索工具', description: '基于大模型的智能搜索与研究助手。', seo: '新一代 AI 搜索工具，带来更精准的答案与引用来源。', count: 9 },
  { slug: 'office', name: 'AI 办公工具', description: '文档、表格、会议纪要与知识管理的 AI 工具。', seo: '提升办公效率的 AI 工具集合，覆盖文档协作与知识管理。', count: 14 },
  { slug: 'design', name: 'AI 设计工具', description: '海报、UI、品牌设计与素材生成的 AI 工具。', seo: '面向设计师的 AI 设计工具，加速创意从灵感到成品。', count: 12 },
  { slug: 'audio', name: 'AI 音频工具', description: '语音合成、音乐生成与音频处理的 AI 工具。', seo: 'AI 音频与语音工具盘点，覆盖配音、音乐与音频编辑。', count: 8 },
  { slug: 'marketing', name: 'AI 营销工具', description: '广告创意、增长与社媒运营的 AI 工具。', seo: '助力增长的 AI 营销工具，覆盖创意生成与社媒运营。', count: 10 },
]

export const tags: Tag[] = [
  { slug: 'free', name: '免费', description: '提供免费使用额度或完全免费的 AI 工具。' },
  { slug: 'freemium', name: '免费增值', description: '基础功能免费，进阶功能需付费的 AI 工具。' },
  { slug: 'zh', name: '中文友好', description: '对中文支持良好、界面或输出本地化的 AI 工具。' },
  { slug: 'opensource', name: '开源', description: '代码开源、可自部署的 AI 工具与模型。' },
  { slug: 'domestic', name: '国产', description: '由国内团队开发、访问稳定的 AI 工具。' },
  { slug: 'multimodal', name: '多模态', description: '支持文本、图像、音频等多种模态输入输出。' },
  { slug: 'image-gen', name: '图片生成', description: '可根据提示词生成图片的 AI 工具。' },
  { slug: 'video-gen', name: '视频生成', description: '可生成或编辑视频内容的 AI 工具。' },
  { slug: 'code-gen', name: '代码生成', description: '可生成与补全代码的 AI 工具。' },
  { slug: 'writing-assistant', name: '写作助手', description: '辅助文案与长文写作的 AI 工具。' },
  { slug: 'search-enhanced', name: '搜索增强', description: '结合实时检索给出带来源答案的 AI 工具。' },
  { slug: 'team', name: '团队协作', description: '支持团队共享与协作的 AI 工具。' },
  { slug: 'commercial', name: '商业可用', description: '输出内容可用于商业用途的 AI 工具。' },
]

export const tools: Tool[] = [
  {
    slug: 'chatgpt', name: 'ChatGPT', tagline: '全球最流行的 AI 对话助手，能写作、编程、分析与创作。',
    description: 'ChatGPT 是由 OpenAI 推出的对话式 AI 产品，基于 GPT 系列大模型，能够理解自然语言并完成写作、编程、翻译、数据分析、创意头脑风暴等多种任务，是目前覆盖场景最广的通用 AI 助手之一。',
    category: 'chat', tags: ['freemium', 'multimodal', 'commercial'], pricing: '免费增值', rating: 4.9, ratingCount: 12840, favorites: 9820, views: 158000,
    featured: true, hot: true, isNew: false, createdAt: '2022-11-30', website: 'https://chat.openai.com', color: '#10a37f',
    features: ['多轮自然语言对话', '代码生成与解释', '图像理解与生成', '联网搜索与数据分析', '自定义 GPTs 与插件'],
    audience: ['内容创作者', '程序员', '运营与市场人员', '学生与研究者'],
    scenarios: ['撰写文案与邮件', '辅助编程与调试', '整理资料与总结', '语言翻译与润色'],
    pros: ['通用能力强，场景覆盖广', '生态成熟，插件与 GPTs 丰富', '多模态支持完善'],
    cons: ['国内访问需要额外网络条件', '高级模型需付费订阅'],
    pricingDetail: '免费版可使用基础模型；Plus 订阅每月约 20 美元，提供更强模型与更高额度。',
    faq: [
      { q: 'ChatGPT 免费吗？', a: '提供免费版本，进阶模型与更高额度需要订阅 Plus。' },
      { q: 'ChatGPT 支持中文吗？', a: '支持中文输入与输出，理解与表达能力良好。' },
      { q: '生成内容可以商用吗？', a: '在遵守平台政策的前提下，生成内容通常可用于商业用途。' },
    ],
    related: ['claude', 'gemini', 'perplexity'], alternatives: ['claude', 'gemini', 'deepseek', 'kimi'], status: '已发布',
  },
  {
    slug: 'claude', name: 'Claude', tagline: '擅长长文本与复杂推理的 AI 助手，写作质量出众。',
    description: 'Claude 由 Anthropic 开发，以超长上下文、稳健的推理能力和优秀的写作质量著称，尤其适合处理长文档分析、深度写作和需要严谨逻辑的任务。',
    category: 'chat', tags: ['freemium', 'multimodal', 'commercial'], pricing: '免费增值', rating: 4.8, ratingCount: 6230, favorites: 5410, views: 92000,
    featured: true, hot: true, isNew: false, createdAt: '2023-03-14', website: 'https://claude.ai', color: '#d97757',
    features: ['超长上下文窗口', '高质量长文写作', '复杂推理与分析', '代码理解与生成', '文件与文档解析'],
    audience: ['作家与编辑', '研究人员', '程序员', '产品与咨询人员'],
    scenarios: ['长文档总结分析', '深度内容写作', '代码审查', '复杂问题推理'],
    pros: ['长文本处理能力强', '写作风格自然细腻', '回答严谨可控'],
    cons: ['部分地区需特定网络条件', '免费额度有限'],
    pricingDetail: '提供免费版；Pro 订阅每月约 20 美元，支持更长上下文与更高用量。',
    faq: [
      { q: 'Claude 的优势是什么？', a: '超长上下文与高质量写作、严谨推理是其核心优势。' },
      { q: 'Claude 能处理多长的文档？', a: '支持极长上下文，可一次性处理整本文档。' },
    ],
    related: ['chatgpt', 'gemini', 'notion-ai'], alternatives: ['chatgpt', 'gemini', 'deepseek'], status: '已发布',
  },
  {
    slug: 'gemini', name: 'Gemini', tagline: 'Google 出品的多模态 AI，深度整合搜索与办公生态。',
    description: 'Gemini 是 Google 推出的多模态大模型产品，原生支持文本、图像、音频与视频理解，并与 Google 搜索、Workspace 等生态深度整合，适合搜索增强与办公场景。',
    category: 'chat', tags: ['freemium', 'multimodal', 'search-enhanced'], pricing: '免费增值', rating: 4.7, ratingCount: 5180, favorites: 4120, views: 81000,
    featured: true, hot: true, isNew: false, createdAt: '2023-12-06', website: 'https://gemini.google.com', color: '#4285f4',
    features: ['原生多模态理解', '实时联网搜索', 'Workspace 办公集成', '超长上下文', '图像与图表分析'],
    audience: ['办公人群', '研究者', '内容创作者', '学生'],
    scenarios: ['资料检索与研究', '文档与表格处理', '多模态内容理解', '日常问答'],
    pros: ['多模态能力原生强大', '搜索与办公生态整合好', '免费额度可观'],
    cons: ['部分功能区域限制', '中文表现偶有波动'],
    pricingDetail: '提供免费版；Advanced 订阅纳入 Google One 套餐，提供更强模型。',
    faq: [
      { q: 'Gemini 能联网吗？', a: '可以，深度整合 Google 搜索提供实时信息。' },
      { q: 'Gemini 支持图像吗？', a: '原生支持图像、音频、视频等多模态理解。' },
    ],
    related: ['chatgpt', 'claude', 'perplexity'], alternatives: ['chatgpt', 'claude', 'qwen'], status: '已发布',
  },
  {
    slug: 'midjourney', name: 'Midjourney', tagline: '艺术感极强的 AI 绘画工具，出图质量行业标杆。',
    description: 'Midjourney 是一款以艺术性和画面质感著称的 AI 绘画工具，通过文字提示词即可生成高质量插画、概念图与艺术作品，深受设计师与艺术创作者欢迎。',
    category: 'image', tags: ['freemium', 'image-gen', 'commercial'], pricing: '付费', rating: 4.8, ratingCount: 7320, favorites: 6890, views: 110000,
    featured: true, hot: true, isNew: false, createdAt: '2022-07-12', website: 'https://midjourney.com', color: '#1d1f2b',
    features: ['文字生成高质量图像', '丰富的艺术风格', '图像变体与放大', '风格参考与混合', '社区灵感画廊'],
    audience: ['设计师', '插画师', '概念艺术家', '内容创作者'],
    scenarios: ['概念设计与插画', '海报与封面创作', '品牌视觉探索', '灵感发散'],
    pros: ['出图质量与艺术性顶尖', '风格丰富可控', '社区活跃灵感多'],
    cons: ['需付费订阅', '对精确控制要求高时门槛较高'],
    pricingDetail: '订阅制，基础套餐每月约 10 美元起，按算力额度区分套餐。',
    faq: [
      { q: 'Midjourney 有免费版吗？', a: '目前主要为付费订阅，偶有限时免费活动。' },
      { q: '生成的图片能商用吗？', a: '付费订阅用户在条款范围内可用于商业用途。' },
    ],
    related: ['stable-diffusion', 'jimeng', 'canva-ai'], alternatives: ['stable-diffusion', 'jimeng'], status: '已发布',
  },
  {
    slug: 'runway', name: 'Runway', tagline: '专业级 AI 视频生成与编辑平台，影视创作利器。',
    description: 'Runway 是面向专业创作者的 AI 视频平台，提供文本生成视频、视频风格化、绿幕抠像、运动跟踪等强大功能，广泛用于短视频与影视后期制作。',
    category: 'video', tags: ['freemium', 'video-gen', 'commercial'], pricing: '免费增值', rating: 4.6, ratingCount: 3210, favorites: 2980, views: 64000,
    featured: true, hot: true, isNew: false, createdAt: '2023-02-01', website: 'https://runwayml.com', color: '#000000',
    features: ['文本生成视频', 'AI 视频风格化', '智能抠像与擦除', '运动跟踪', '帧插值与扩展'],
    audience: ['视频创作者', '影视后期', '广告设计师', '短视频博主'],
    scenarios: ['短视频生成', '影视特效制作', '广告创意视频', '素材二次创作'],
    pros: ['视频生成质量高', '专业功能齐全', '更新迭代快'],
    cons: ['高质量生成消耗额度', '学习有一定门槛'],
    pricingDetail: '提供有限免费额度；付费套餐每月约 12 美元起，按生成时长计费。',
    faq: [
      { q: 'Runway 适合新手吗？', a: '入门功能友好，专业功能需要一定学习。' },
      { q: '可以生成多长的视频？', a: '单次生成时长有限，可通过扩展功能延长。' },
    ],
    related: ['jimeng', 'midjourney'], alternatives: ['jimeng'], status: '已发布',
  },
  {
    slug: 'perplexity', name: 'Perplexity', tagline: '带来源引用的 AI 搜索引擎，研究效率神器。',
    description: 'Perplexity 是一款 AI 驱动的搜索与研究工具，针对问题直接给出带引用来源的答案，并支持追问与深入研究，适合需要可信信息的检索场景。',
    category: 'search', tags: ['freemium', 'search-enhanced', 'commercial'], pricing: '免费增值', rating: 4.7, ratingCount: 2890, favorites: 2560, views: 58000,
    featured: false, hot: true, isNew: false, createdAt: '2022-12-07', website: 'https://perplexity.ai', color: '#20808d',
    features: ['带来源的答案', '实时联网检索', '追问式研究', '多模型可选', '专题收藏'],
    audience: ['研究者', '学生', '内容创作者', '知识工作者'],
    scenarios: ['资料检索', '快速调研', '事实核查', '学习研究'],
    pros: ['答案附带可信来源', '检索体验流畅', '免费可用度高'],
    cons: ['深度功能需订阅', '中文资料覆盖有限'],
    pricingDetail: '提供免费版；Pro 订阅每月约 20 美元，解锁更强模型与更多检索。',
    faq: [
      { q: 'Perplexity 和搜索引擎有何不同？', a: '它直接给出带来源的答案，而非链接列表。' },
    ],
    related: ['gemini', 'chatgpt'], alternatives: ['gemini', 'chatgpt'], status: '已发布',
  },
  {
    slug: 'notion-ai', name: 'Notion AI', tagline: '嵌入笔记与知识库的 AI 助手，办公协作首选。',
    description: 'Notion AI 将 AI 能力嵌入 Notion 工作空间，可在文档中直接写作、总结、翻译、生成表格与提取要点，是知识管理与团队协作的高效助手。',
    category: 'office', tags: ['freemium', 'team', 'writing-assistant'], pricing: '免费增值', rating: 4.5, ratingCount: 4120, favorites: 3380, views: 47000,
    featured: false, hot: false, isNew: false, createdAt: '2023-02-22', website: 'https://notion.so', color: '#000000',
    features: ['文档内 AI 写作', '内容总结与翻译', '自动生成表格', '知识库问答', '团队协作'],
    audience: ['团队与企业', '知识工作者', '产品经理', '学生'],
    scenarios: ['会议纪要整理', '知识库构建', '文档协作写作', '资料总结'],
    pros: ['与笔记无缝集成', '协作能力强', '功能全面'],
    cons: ['AI 功能需额外付费', '重度使用成本较高'],
    pricingDetail: 'AI 功能为附加订阅，按用户每月计费。',
    faq: [{ q: 'Notion AI 需要单独付费吗？', a: '是的，AI 功能在 Notion 订阅基础上额外计费。' }],
    related: ['chatgpt', 'qwen'], alternatives: ['chatgpt'], status: '已发布',
  },
  {
    slug: 'cursor', name: 'Cursor', tagline: 'AI 原生代码编辑器，让编程效率翻倍。',
    description: 'Cursor 是一款以 AI 为核心的代码编辑器，支持自然语言生成与修改代码、整库理解、智能补全与调试，深受开发者欢迎。',
    category: 'code', tags: ['freemium', 'code-gen', 'commercial'], pricing: '免费增值', rating: 4.8, ratingCount: 5640, favorites: 5120, views: 76000,
    featured: true, hot: true, isNew: false, createdAt: '2023-03-15', website: 'https://cursor.com', color: '#000000',
    features: ['自然语言写代码', '整库代码理解', '智能补全', 'AI 调试与重构', '多模型支持'],
    audience: ['程序员', '独立开发者', '技术团队'],
    scenarios: ['快速编码', '代码重构', 'Bug 修复', '学习新代码库'],
    pros: ['编码效率显著提升', '整库上下文理解强', '体验流畅'],
    cons: ['高级用量需订阅', '依赖网络与模型'],
    pricingDetail: '提供免费版；Pro 订阅每月约 20 美元，解锁更多高级模型用量。',
    faq: [{ q: 'Cursor 基于什么编辑器？', a: '基于 VS Code，迁移与上手成本低。' }],
    related: ['chatgpt', 'deepseek'], alternatives: ['chatgpt'], status: '已发布',
  },
  {
    slug: 'deepseek', name: 'DeepSeek', tagline: '高性价比国产大模型，推理与代码能力强。',
    description: 'DeepSeek 是国产高性能大模型产品，在推理、数学与代码任务上表现优异，API 价格友好，访问稳定，适合中文用户与开发者。',
    category: 'chat', tags: ['free', 'zh', 'domestic', 'code-gen'], pricing: '免费', rating: 4.7, ratingCount: 6890, favorites: 6210, views: 98000,
    featured: true, hot: true, isNew: false, createdAt: '2024-01-05', website: 'https://deepseek.com', color: '#4d6bfe',
    features: ['强推理与数学能力', '代码生成', '中文理解优秀', '开放 API', '高性价比'],
    audience: ['程序员', '研究者', '中文用户', '企业开发者'],
    scenarios: ['编程辅助', '复杂推理', '中文问答', 'API 集成'],
    pros: ['中文友好，访问稳定', '推理与代码能力强', '价格友好'],
    cons: ['多模态能力相对有限', '生态仍在发展'],
    pricingDetail: '网页端免费使用；API 按 token 计费，价格具竞争力。',
    faq: [{ q: 'DeepSeek 免费吗？', a: '网页端可免费使用，API 按用量计费。' }],
    related: ['kimi', 'qwen', 'doubao'], alternatives: ['chatgpt', 'kimi', 'qwen'], status: '已发布',
  },
  {
    slug: 'kimi', name: 'Kimi', tagline: '超长文本处理见长的国产 AI 助手。',
    description: 'Kimi 是由月之暗面推出的国产 AI 助手，以超长文本处理与联网搜索能力著称，可一次性阅读长文档与网页，适合资料分析与研究。',
    category: 'chat', tags: ['free', 'zh', 'domestic', 'search-enhanced'], pricing: '免费', rating: 4.6, ratingCount: 4320, favorites: 3980, views: 67000,
    featured: false, hot: true, isNew: false, createdAt: '2023-10-09', website: 'https://kimi.moonshot.cn', color: '#16161a',
    features: ['超长文本阅读', '联网搜索', '文件解析', '中文优化', '多轮对话'],
    audience: ['学生', '研究者', '内容创作者', '职场人士'],
    scenarios: ['长文档分析', '资料整理', '网页内容总结', '中文问答'],
    pros: ['长文本能力突出', '中文友好免费', '联网检索方便'],
    cons: ['高峰期可能限流', '复杂推理一般'],
    pricingDetail: '基础功能免费使用，提供增值算力购买。',
    faq: [{ q: 'Kimi 能读多长的文档？', a: '支持超长上下文，可处理整本长文档。' }],
    related: ['deepseek', 'qwen', 'doubao'], alternatives: ['deepseek', 'qwen'], status: '已发布',
  },
  {
    slug: 'doubao', name: '豆包', tagline: '字节跳动出品的全能 AI 助手，移动端体验佳。',
    description: '豆包是字节跳动推出的 AI 助手，支持对话、写作、绘画与语音交互，移动端体验流畅，并整合了丰富的智能体生态。',
    category: 'chat', tags: ['free', 'zh', 'domestic', 'multimodal'], pricing: '免费', rating: 4.4, ratingCount: 5120, favorites: 4310, views: 72000,
    featured: false, hot: false, isNew: false, createdAt: '2023-08-18', website: 'https://doubao.com', color: '#0a84ff',
    features: ['对话与写作', 'AI 绘画', '语音交互', '智能体生态', '移动端优化'],
    audience: ['普通用户', '学生', '内容创作者'],
    scenarios: ['日常问答', '写作辅助', '图片创作', '语音助手'],
    pros: ['完全免费，体验流畅', '功能全面', '移动端友好'],
    cons: ['专业深度任务一般', '生态偏 C 端'],
    pricingDetail: '面向个人用户免费使用。',
    faq: [{ q: '豆包收费吗？', a: '面向个人用户免费使用。' }],
    related: ['kimi', 'deepseek', 'qwen'], alternatives: ['kimi', 'qwen'], status: '已发布',
  },
  {
    slug: 'jimeng', name: '即梦 AI', tagline: '国产 AI 图像与视频创作平台，中文创作友好。',
    description: '即梦 AI 是国产 AI 创作平台，支持文生图、图生视频与智能画布，对中文提示词友好，适合短视频与图像内容创作。',
    category: 'video', tags: ['free', 'zh', 'domestic', 'video-gen', 'image-gen'], pricing: '免费增值', rating: 4.5, ratingCount: 3680, favorites: 3210, views: 61000,
    featured: false, hot: true, isNew: true, createdAt: '2024-03-20', website: 'https://jimeng.jianying.com', color: '#7c3aed',
    features: ['文生图', '图生视频', '智能画布', '中文提示词优化', '模板创作'],
    audience: ['短视频创作者', '设计爱好者', '运营人员'],
    scenarios: ['短视频素材生成', '图片创作', '营销物料', '创意探索'],
    pros: ['中文创作友好', '图像视频一体', '免费额度可观'],
    cons: ['高质量生成需积分', '专业控制有限'],
    pricingDetail: '提供免费积分，进阶生成可购买积分包。',
    faq: [{ q: '即梦支持视频生成吗？', a: '支持图生视频与文生视频创作。' }],
    related: ['runway', 'midjourney', 'qwen'], alternatives: ['runway'], status: '已发布',
  },
  {
    slug: 'qwen', name: '通义千问', tagline: '阿里出品的多模态大模型，企业级能力强。',
    description: '通义千问是阿里云推出的大模型产品，支持文本、图像、音频多模态，具备强大的中文理解与企业级集成能力，并提供开源版本。',
    category: 'chat', tags: ['free', 'zh', 'domestic', 'multimodal', 'opensource'], pricing: '免费', rating: 4.5, ratingCount: 4780, favorites: 4020, views: 69000,
    featured: false, hot: false, isNew: false, createdAt: '2023-04-07', website: 'https://tongyi.aliyun.com', color: '#615ced',
    features: ['多模态理解', '中文优化', '开源模型', '企业集成', '插件生态'],
    audience: ['企业用户', '开发者', '中文用户'],
    scenarios: ['企业应用', '中文问答', '多模态分析', '二次开发'],
    pros: ['中文能力强', '提供开源版本', '企业生态完善'],
    cons: ['消费级体验一般', '功能较分散'],
    pricingDetail: '网页端免费，API 与企业服务按量计费。',
    faq: [{ q: '通义千问开源吗？', a: '提供多个规模的开源模型版本。' }],
    related: ['deepseek', 'kimi', 'doubao'], alternatives: ['deepseek', 'kimi'], status: '已发布',
  },
  {
    slug: 'wenxin', name: '文心一言', tagline: '百度出品的中文大模型，知识与创作能力均衡。',
    description: '文心一言是百度推出的中文大模型产品，在中文知识问答、创作与多模态生成方面表现均衡，并与百度搜索及办公生态整合。',
    category: 'chat', tags: ['freemium', 'zh', 'domestic', 'multimodal'], pricing: '免费增值', rating: 4.3, ratingCount: 4210, favorites: 3510, views: 60000,
    featured: false, hot: false, isNew: false, createdAt: '2023-03-16', website: 'https://yiyan.baidu.com', color: '#2563eb',
    features: ['中文知识问答', '文生图', '插件生态', '搜索整合', '办公助手'],
    audience: ['普通用户', '企业用户', '中文创作者'],
    scenarios: ['中文问答', '内容创作', '图片生成', '办公辅助'],
    pros: ['中文知识丰富', '生态整合好', '功能均衡'],
    cons: ['部分能力需会员', '生成稳定性一般'],
    pricingDetail: '基础功能免费，进阶模型与功能需会员。',
    faq: [{ q: '文心一言免费吗？', a: '基础功能免费，进阶能力需开通会员。' }],
    related: ['qwen', 'doubao', 'deepseek'], alternatives: ['qwen', 'doubao'], status: '已发布',
  },
  {
    slug: 'stable-diffusion', name: 'Stable Diffusion', tagline: '开源 AI 绘画模型，可自部署高度可控。',
    description: 'Stable Diffusion 是开源的文生图模型，可本地部署、自由微调，配合丰富的插件与模型生态，实现高度可控的图像生成，深受技术型创作者喜爱。',
    category: 'image', tags: ['free', 'opensource', 'image-gen', 'commercial'], pricing: '免费', rating: 4.6, ratingCount: 5890, favorites: 5430, views: 88000,
    featured: false, hot: false, isNew: false, createdAt: '2022-08-22', website: 'https://stability.ai', color: '#7c2d92',
    features: ['开源可自部署', '丰富模型生态', '精细参数控制', 'LoRA 微调', '插件扩展'],
    audience: ['技术创作者', '设计师', '开发者'],
    scenarios: ['本地图像生成', '风格化定制', '批量出图', '二次开发'],
    pros: ['开源免费可控', '生态极其丰富', '可商用'],
    cons: ['部署有技术门槛', '需要硬件支持'],
    pricingDetail: '模型开源免费，自部署需自备算力。',
    faq: [{ q: 'Stable Diffusion 免费吗？', a: '模型开源免费，可本地部署使用。' }],
    related: ['midjourney', 'jimeng'], alternatives: ['midjourney'], status: '已发布',
  },
  {
    slug: 'canva-ai', name: 'Canva AI', tagline: '人人可用的 AI 设计工具，模板与生成一体。',
    description: 'Canva AI 在 Canva 设计平台中集成 AI 能力，提供文生图、智能排版、一键设计与文案生成，让没有设计基础的用户也能快速产出专业物料。',
    category: 'design', tags: ['freemium', 'image-gen', 'team', 'commercial'], pricing: '免费增值', rating: 4.5, ratingCount: 6210, favorites: 5310, views: 79000,
    featured: false, hot: false, isNew: true, createdAt: '2024-02-14', website: 'https://canva.com', color: '#00c4cc',
    features: ['AI 文生图', '智能排版设计', '一键品牌套件', 'AI 文案', '海量模板'],
    audience: ['运营人员', '中小企业', '内容创作者', '设计新手'],
    scenarios: ['海报与封面', '社媒物料', '演示文稿', '品牌设计'],
    pros: ['上手简单', '模板丰富', '设计与 AI 一体'],
    cons: ['高级功能需订阅', '专业设计自由度有限'],
    pricingDetail: '提供免费版；Pro 订阅解锁更多 AI 额度与素材。',
    faq: [{ q: 'Canva AI 适合新手吗？', a: '非常适合，无需设计基础即可上手。' }],
    related: ['midjourney', 'stable-diffusion'], alternatives: ['midjourney'], status: '已发布',
  },
]

export const news: NewsItem[] = [
  {
    slug: 'sample', title: 'OpenAI 发布新一代模型，多模态与推理能力大幅提升', date: '2026-06-18', category: '模型发布', hot: true,
    summary: 'OpenAI 正式发布新一代大模型，在多模态理解、复杂推理与长上下文方面带来显著提升，并降低了 API 使用成本。',
    content: [
      'OpenAI 在最新发布会上推出了新一代旗舰模型，官方称其在数学、编程与科学推理等基准测试中较上一代有明显进步。',
      '新模型原生支持文本、图像与音频的多模态输入，并将上下文窗口进一步扩展，能够一次性处理更长的文档与代码库。',
      '与此同时，API 的调用成本有所下降，开发者可以以更低的价格集成更强的能力，这有望进一步推动 AI 应用的普及。',
      '业内普遍认为，随着模型能力提升与成本下降，AI 工具的竞争将从"能不能用"转向"用得好不好、贵不贵"。',
    ],
    relatedTools: ['chatgpt', 'claude', 'gemini'],
  },
  {
    slug: 'gemini-upgrade', title: 'Gemini 多模态能力再升级，视频理解成为新亮点', date: '2026-06-15', category: '工具更新', hot: true,
    summary: 'Google 为 Gemini 带来新一轮更新，强化视频理解与实时检索，并优化了与 Workspace 的协作体验。',
    content: ['Gemini 本次更新重点强化了视频理解能力，可对长视频内容进行总结与问答。', '同时，搜索增强与 Workspace 集成体验进一步优化，办公场景更加流畅。'],
    relatedTools: ['gemini', 'perplexity'],
  },
  {
    slug: 'domestic-growth', title: '国产 AI 工具持续增长，中文场景体验快速追赶', date: '2026-06-12', category: '行业动态', hot: false,
    summary: '以 DeepSeek、Kimi、通义千问为代表的国产 AI 工具用户规模持续增长，在中文理解与访问稳定性上优势明显。',
    content: ['过去一年，国产 AI 工具在中文问答、长文本与代码等场景快速迭代。', '凭借访问稳定与价格优势，国产工具在国内用户中的渗透率不断提升。'],
    relatedTools: ['deepseek', 'kimi', 'qwen', 'doubao'],
  },
  {
    slug: 'video-race', title: 'AI 视频生成赛道竞争加速，创作门槛持续降低', date: '2026-06-08', category: '行业动态', hot: true,
    summary: 'Runway、即梦等 AI 视频工具密集更新，生成质量与时长不断突破，短视频创作门槛进一步降低。',
    content: ['AI 视频工具的生成质量与可控性在近期显著提升。', '更长的生成时长与更稳定的画面，让 AI 视频在商业创作中的应用越来越广。'],
    relatedTools: ['runway', 'jimeng'],
  },
  {
    slug: 'designer-tools', title: '设计师常用 AI 工具盘点：从灵感到成品的完整链路', date: '2026-06-03', category: '盘点', hot: false,
    summary: '本文盘点设计师高频使用的 AI 工具，覆盖灵感生成、图像创作与排版设计，帮助你搭建高效工作流。',
    content: ['从概念灵感到成品交付，AI 工具正在重塑设计工作流。', 'Midjourney 负责灵感与高质量出图，Canva AI 负责排版与物料产出，二者搭配效率倍增。'],
    relatedTools: ['midjourney', 'canva-ai', 'stable-diffusion'],
  },
]

export const geoScenarios: GeoScenario[] = [
  {
    slug: 'best-ai-video-tools', title: '做短视频用什么 AI 工具？', type: '最佳工具', hot: true, isNew: false, views: 24000,
    summary: '面向短视频创作者，盘点从脚本、配图到视频生成的 AI 工具组合，帮你快速产出高质量内容。',
    answer: '做短视频推荐组合使用：用 ChatGPT/DeepSeek 写脚本与文案，用 即梦 AI / Midjourney 生成画面素材，用 Runway 完成视频生成与特效。新手优先选择即梦 AI，中文友好且图像视频一体；追求质量可选 Runway。',
    recommended: [
      { tool: 'runway', reason: '专业级视频生成与特效，质量行业领先，适合追求成片效果的创作者。' },
      { tool: 'jimeng', reason: '中文友好、图像视频一体，免费额度可观，最适合新手快速上手。' },
      { tool: 'midjourney', reason: '生成高质量画面素材，为视频提供艺术感强的封面与分镜图。' },
      { tool: 'deepseek', reason: '免费且中文优秀，用于撰写脚本、分镜与文案高效又省钱。' },
    ],
    comparison: [
      { feature: '工具', values: ['Runway', '即梦 AI', 'Midjourney'] },
      { feature: '核心能力', values: ['视频生成/特效', '图生视频', '图像生成'] },
      { feature: '中文友好', values: ['一般', '优秀', '一般'] },
      { feature: '价格', values: ['免费增值', '免费增值', '付费'] },
      { feature: '上手难度', values: ['中等', '简单', '中等'] },
    ],
    faq: [
      { q: '完全新手该选哪个？', a: '推荐先用即梦 AI，中文友好、免费额度足、图像视频一体。' },
      { q: '追求成片质量怎么选？', a: 'Runway 的生成质量与可控性更适合专业创作。' },
    ],
  },
  {
    slug: 'chatgpt-alternatives', title: 'ChatGPT 替代品有哪些？', type: '替代工具', hot: true, isNew: false, views: 31000,
    summary: '盘点 ChatGPT 的主流替代工具，覆盖国内外、免费与付费选项，帮你按需选择。',
    answer: 'ChatGPT 的主流替代品包括：Claude（长文写作与推理）、Gemini（多模态与搜索）、DeepSeek（国产免费、推理强）、Kimi（超长文本）。国内用户优先考虑 DeepSeek 与 Kimi，访问稳定且中文友好。',
    recommended: [
      { tool: 'claude', reason: '长文本与写作质量出众，复杂推理稳健。' },
      { tool: 'gemini', reason: '原生多模态与搜索增强，办公生态整合好。' },
      { tool: 'deepseek', reason: '国产免费、访问稳定，推理与代码能力强。' },
      { tool: 'kimi', reason: '超长文本处理见长，适合资料分析。' },
    ],
    comparison: [
      { feature: '工具', values: ['Claude', 'Gemini', 'DeepSeek'] },
      { feature: '中文友好', values: ['良好', '良好', '优秀'] },
      { feature: '访问稳定', values: ['需网络', '需网络', '稳定'] },
      { feature: '价格', values: ['免费增值', '免费增值', '免费'] },
    ],
    faq: [{ q: '国内用哪个最方便？', a: 'DeepSeek 与 Kimi 访问稳定、中文友好，是国内便捷之选。' }],
  },
  {
    slug: 'best-ai-image-tools', title: 'AI 绘画工具哪个好？', type: '工具对比', hot: true, isNew: false, views: 19000,
    summary: '对比主流 AI 绘画工具的画质、可控性与价格，帮你按用途选择最合适的那一个。',
    answer: '追求艺术质感选 Midjourney；需要免费且可控、可自部署选 Stable Diffusion；中文创作与上手简单选 即梦 AI；做排版物料选 Canva AI。',
    recommended: [
      { tool: 'midjourney', reason: '画质与艺术性行业标杆。' },
      { tool: 'stable-diffusion', reason: '开源免费、高度可控、可商用。' },
      { tool: 'jimeng', reason: '中文友好、上手简单、免费额度足。' },
      { tool: 'canva-ai', reason: '设计与排版一体，适合做成品物料。' },
    ],
    comparison: [
      { feature: '工具', values: ['Midjourney', 'Stable Diffusion', '即梦 AI'] },
      { feature: '画质', values: ['极高', '高', '高'] },
      { feature: '可控性', values: ['中', '极高', '中'] },
      { feature: '价格', values: ['付费', '免费', '免费增值'] },
    ],
    faq: [{ q: '想免费用选哪个？', a: 'Stable Diffusion 开源免费，即梦 AI 提供可观免费额度。' }],
  },
  {
    slug: 'best-ai-coding-tools', title: '程序员必备 AI 编程工具', type: '最佳工具', hot: false, isNew: true, views: 15000,
    summary: '为开发者盘点提升编码效率的 AI 工具，从编辑器到对话助手一应俱全。',
    answer: '推荐 Cursor 作为 AI 编辑器主力，配合 DeepSeek / ChatGPT 处理算法与复杂问题。Cursor 整库理解强、体验流畅；DeepSeek 免费且代码能力优秀。',
    recommended: [
      { tool: 'cursor', reason: 'AI 原生编辑器，整库理解与补全体验出色。' },
      { tool: 'deepseek', reason: '免费、代码与推理能力强，性价比极高。' },
      { tool: 'chatgpt', reason: '通用能力强，适合解释概念与跨语言问题。' },
    ],
    comparison: [
      { feature: '工具', values: ['Cursor', 'DeepSeek', 'ChatGPT'] },
      { feature: '形态', values: ['编辑器', '对话/API', '对话'] },
      { feature: '价格', values: ['免费增值', '免费', '免费增值'] },
    ],
    faq: [{ q: '预算有限怎么选？', a: 'Cursor 免费版搭配 DeepSeek，几乎零成本即可高效编码。' }],
  },
  {
    slug: 'chinese-writing-ai', title: '适合中文写作的 AI 工具', type: '场景推荐', hot: false, isNew: false, views: 12000,
    summary: '针对中文写作场景，推荐理解与表达地道、访问稳定的 AI 工具。',
    answer: '中文写作推荐 DeepSeek、Kimi 与豆包：DeepSeek 表达地道、Kimi 擅长长文、豆包移动端体验好。需要更高写作质量可补充 Claude。',
    recommended: [
      { tool: 'deepseek', reason: '中文表达地道、免费、访问稳定。' },
      { tool: 'kimi', reason: '超长文本能力强，适合长文与资料写作。' },
      { tool: 'claude', reason: '写作质量细腻，适合打磨高质量长文。' },
    ],
    comparison: [
      { feature: '工具', values: ['DeepSeek', 'Kimi', 'Claude'] },
      { feature: '中文质量', values: ['优秀', '优秀', '良好'] },
      { feature: '长文能力', values: ['良好', '优秀', '优秀'] },
    ],
    faq: [{ q: '写公众号选哪个？', a: 'DeepSeek 与 Kimi 中文友好且免费，适合公众号长文创作。' }],
  },
  {
    slug: 'best-ai-for-designers', title: '最适合设计师的 AI 工具', type: '场景推荐', hot: false, isNew: true, views: 9000,
    summary: '为设计师梳理从灵感发散到成品交付的 AI 工具组合。',
    answer: '设计师工作流推荐：Midjourney 做灵感与高质量出图，Stable Diffusion 做精细可控的定制，Canva AI 做排版与物料交付。',
    recommended: [
      { tool: 'midjourney', reason: '灵感发散与高质量概念图。' },
      { tool: 'stable-diffusion', reason: '精细可控、可商用的定制化生成。' },
      { tool: 'canva-ai', reason: '排版设计与成品物料一体化产出。' },
    ],
    comparison: [
      { feature: '工具', values: ['Midjourney', 'Stable Diffusion', 'Canva AI'] },
      { feature: '用途', values: ['概念出图', '定制生成', '排版成品'] },
      { feature: '可控性', values: ['中', '高', '中'] },
    ],
    faq: [{ q: '只选一个怎么办？', a: '综合效率优先选 Canva AI，质感优先选 Midjourney。' }],
  },
]

export const comments: Comment[] = [
  { id: 'c1', user: '设计师小林', avatarColor: '#10a37f', rating: 5, date: '2026-06-10', content: '日常工作离不开它，写文案和整理资料效率提升非常明显，强烈推荐。' },
  { id: 'c2', user: '前端开发者 Tom', avatarColor: '#4285f4', rating: 4, date: '2026-06-05', content: '编程辅助很好用，复杂逻辑也能讲清楚，偶尔需要多问几次。' },
  { id: 'c3', user: '运营喵', avatarColor: '#d97757', rating: 5, date: '2026-05-28', content: '免费版就够日常使用了，中文表达也很自然，已经成为团队标配。' },
]

export const submissions: Submission[] = [
  { id: 's1', name: 'FlowVoice', website: 'https://flowvoice.ai', category: 'AI 音频工具', tagline: '实时语音转写与多语种翻译助手。', submitter: '张工', email: 'zhang@example.com', date: '2026-06-19', status: '待审核' },
  { id: 's2', name: 'PixelMind', website: 'https://pixelmind.io', category: 'AI 绘画工具', tagline: '面向电商的批量商品图生成工具。', submitter: '李设计', email: 'li@example.com', date: '2026-06-18', status: '待审核' },
  { id: 's3', name: 'CodeRabbit', website: 'https://coderabbit.dev', category: 'AI 编程工具', tagline: '自动化代码评审与 PR 总结。', submitter: 'Wang', email: 'wang@example.com', date: '2026-06-17', status: '已通过' },
  { id: 's4', name: '速记 AI', website: 'https://suji.example.com', category: 'AI 办公工具', tagline: '会议实时纪要与待办提取。', submitter: '陈经理', email: 'chen@example.com', date: '2026-06-15', status: '已拒绝' },
  { id: 's5', name: 'TrendSeeker', website: 'https://trendseeker.app', category: 'AI 营销工具', tagline: '社媒热点监测与选题建议。', submitter: '赵运营', email: 'zhao@example.com', date: '2026-06-14', status: '待审核' },
]

export const ads: Ad[] = [
  { id: 'a1', name: '首页顶部 Banner - 模型厂商', position: '首页顶部', link: 'https://example.com/a1', start: '2026-06-01', end: '2026-06-30', enabled: true, order: 1 },
  { id: 'a2', name: '首页工具区推荐位', position: '首页工具区', link: 'https://example.com/a2', start: '2026-06-10', end: '2026-07-10', enabled: true, order: 2 },
  { id: 'a3', name: '工具详情页侧边广告', position: '工具详情页', link: 'https://example.com/a3', start: '2026-05-20', end: '2026-06-20', enabled: true, order: 3 },
  { id: 'a4', name: '分类页顶部横幅', position: '分类页', link: 'https://example.com/a4', start: '2026-06-05', end: '2026-06-25', enabled: false, order: 4 },
  { id: 'a5', name: '资讯页信息流广告', position: '资讯页', link: 'https://example.com/a5', start: '2026-06-12', end: '2026-07-12', enabled: true, order: 5 },
  { id: 'a6', name: '侧边推荐位 - 工具厂商', position: '侧边推荐位', link: 'https://example.com/a6', start: '2026-06-01', end: '2026-08-01', enabled: true, order: 6 },
]

export const hotSearches = ['ChatGPT', 'AI 绘画', 'DeepSeek', 'AI 视频', 'Midjourney', '免费 AI 工具', 'AI 写作', 'Claude']

// ---- 查询辅助 ----
export const getTool = (slug: string) => tools.find((t) => t.slug === slug)
export const getCategory = (slug: string) => categories.find((c) => c.slug === slug)
export const getTag = (slug: string) => tags.find((t) => t.slug === slug)
export const getCategoryName = (slug: string) => getCategory(slug)?.name ?? slug
export const getTagName = (slug: string) => getTag(slug)?.name ?? slug
export const getNews = (slug: string) => news.find((n) => n.slug === slug)
export const getGeo = (slug: string) => geoScenarios.find((g) => g.slug === slug)

export const featuredTools = tools.filter((t) => t.featured)
export const hotTools = [...tools].sort((a, b) => b.views - a.views).slice(0, 8)
export const newTools = [...tools].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)).slice(0, 8)
export const topRated = [...tools].sort((a, b) => b.rating - a.rating)
export const topFavorited = [...tools].sort((a, b) => b.favorites - a.favorites)

export const adminStats = {
  total: tools.length + 142,
  pending: submissions.filter((s) => s.status === '待审核').length,
  published: tools.length + 128,
  brokenLinks: 3,
  newComments: 12,
}

export const linkChecks = tools.slice(0, 10).map((t, i) => ({
  slug: t.slug,
  name: t.name,
  website: t.website,
  status: (i % 7 === 0 ? '超时' : i % 5 === 0 ? '异常' : '正常') as '正常' | '异常' | '超时',
  lastChecked: '2026-06-20 03:00',
}))
