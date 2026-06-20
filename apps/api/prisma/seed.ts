import { config as loadEnv } from 'dotenv';
import { PrismaPg } from '@prisma/adapter-pg';
import {
  GeoPageStatus,
  GeoPageType,
  PrismaClient,
  PricingType,
  ToolStatus,
  ToolSubmissionStatus,
} from '@prisma/client';

loadEnv({ path: '../../.env' });
loadEnv();

// WARNING: seed 仅用于本地开发 / demo；禁止生产运行；
// 生产环境超级管理员初始化请使用 `pnpm admin:init`。
if (process.env.NODE_ENV === 'production') {
  throw new Error(
    'Production environment must not run prisma seed. Use pnpm admin:init for super_admin initialization.',
  );
}

const adapter = new PrismaPg({
  connectionString:
    process.env.DATABASE_URL ??
    'postgresql://runtoai:runtoai_password@localhost:5433/runtoai',
});

const prisma = new PrismaClient({ adapter });

const superAdminPasswordHash =
  '$2b$10$sKgM9qHK/S/6G24kjkIFreBI1UKH34y7QEBUa.hOrsoHAnjEi44aW';

const categories = [
  ['AI 聊天助手', 'ai-chatbots'],
  ['AI 写作文本', 'ai-writing-text'],
  ['AI 图像绘画', 'ai-image-art'],
  ['AI 图片处理', 'ai-image-editing'],
  ['AI 视频动画', 'ai-video-animation'],
  ['AI 数字人', 'ai-digital-human'],
  ['AI 音频语音', 'ai-audio-voice'],
  ['AI 音乐创作', 'ai-music-creation'],
  ['AI 编程开发', 'ai-coding-development'],
  ['AI 搜索研究', 'ai-search-research'],
  ['AI 办公效率', 'ai-office-productivity'],
  ['AI PPT 演示', 'ai-ppt-presentation'],
  ['AI 设计创意', 'ai-design-creative'],
  ['AI 营销 SEO', 'ai-marketing-seo'],
  ['AI 电商运营', 'ai-ecommerce-operations'],
  ['AI 自动化 Agent', 'ai-automation-agent'],
  ['AI 数据分析', 'ai-data-analysis'],
  ['AI 模型平台', 'ai-model-platform'],
] as const;

const tags = [
  ['聊天机器人', 'chatbot'],
  ['中文友好', 'chinese-friendly'],
  ['写作助手', 'writing-assistant'],
  ['文案生成', 'copywriting'],
  ['论文写作', 'academic-writing'],
  ['邮件写作', 'email-writing'],
  ['图片生成', 'image-generation'],
  ['图片编辑', 'image-editing'],
  ['视频生成', 'video-generation'],
  ['视频剪辑', 'video-editing'],
  ['语音合成', 'text-to-speech'],
  ['语音识别', 'speech-to-text'],
  ['声音克隆', 'voice-cloning'],
  ['音乐生成', 'music-generation'],
  ['代码补全', 'code-completion'],
  ['代码审查', 'code-review'],
  ['低代码', 'low-code'],
  ['搜索问答', 'search-qa'],
  ['研究助理', 'research-assistant'],
  ['知识库', 'knowledge-base'],
  ['PPT 生成', 'ppt-generation'],
  ['表格处理', 'spreadsheet'],
  ['文档总结', 'document-summary'],
  ['会议纪要', 'meeting-notes'],
  ['设计素材', 'design-assets'],
  ['Logo 设计', 'logo-design'],
  ['UI 设计', 'ui-design'],
  ['SEO 优化', 'seo-optimization'],
  ['营销自动化', 'marketing-automation'],
  ['广告创意', 'ad-creative'],
  ['电商文案', 'ecommerce-copy'],
  ['客服助手', 'customer-support'],
  ['销售提效', 'sales-productivity'],
  ['Agent', 'agent'],
  ['工作流自动化', 'workflow-automation'],
  ['数据可视化', 'data-visualization'],
  ['数据分析', 'data-analysis'],
  ['模型托管', 'model-hosting'],
  ['API 平台', 'api-platform'],
  ['开源', 'open-source'],
  ['免费', 'free'],
  ['付费工具', 'paid-tool'],
  ['Freemium', 'freemium'],
  ['浏览器插件', 'browser-extension'],
  ['桌面应用', 'desktop-app'],
  ['移动端', 'mobile-app'],
  ['团队协作', 'team-collaboration'],
  ['隐私安全', 'privacy-security'],
  ['企业服务', 'enterprise'],
  ['教育学习', 'education'],
  ['效率工具', 'productivity'],
] as const;

const tools = [
  {
    name: 'ChatGPT',
    slug: 'chatgpt',
    tagline: '通用 AI 聊天与创作助手',
    websiteUrl: 'https://chatgpt.com',
    pricingType: PricingType.freemium,
    categories: ['ai-chatbots', 'ai-writing-text'],
    tags: ['chatbot', 'writing-assistant', 'chinese-friendly', 'freemium'],
  },
  {
    name: 'Claude',
    slug: 'claude',
    tagline: '适合长文档理解和写作的 AI 助手',
    websiteUrl: 'https://claude.ai',
    pricingType: PricingType.freemium,
    categories: ['ai-chatbots', 'ai-office-productivity'],
    tags: ['chatbot', 'document-summary', 'research-assistant', 'freemium'],
  },
  {
    name: 'Midjourney',
    slug: 'midjourney',
    tagline: '高质量 AI 图像生成工具',
    websiteUrl: 'https://www.midjourney.com',
    pricingType: PricingType.paid,
    categories: ['ai-image-art', 'ai-design-creative'],
    tags: ['image-generation', 'design-assets', 'paid-tool'],
  },
  {
    name: 'Runway',
    slug: 'runway',
    tagline: 'AI 视频生成与创意制作平台',
    websiteUrl: 'https://runwayml.com',
    pricingType: PricingType.freemium,
    categories: ['ai-video-animation'],
    tags: ['video-generation', 'video-editing', 'ad-creative'],
  },
  {
    name: 'GitHub Copilot',
    slug: 'github-copilot',
    tagline: '面向开发者的 AI 代码助手',
    websiteUrl: 'https://github.com/features/copilot',
    pricingType: PricingType.paid,
    categories: ['ai-coding-development'],
    tags: ['code-completion', 'code-review', 'paid-tool'],
  },
  {
    name: 'Perplexity',
    slug: 'perplexity',
    tagline: 'AI 搜索问答与研究工具',
    websiteUrl: 'https://www.perplexity.ai',
    pricingType: PricingType.freemium,
    categories: ['ai-search-research'],
    tags: ['search-qa', 'research-assistant', 'freemium'],
  },
  {
    name: 'Notion AI',
    slug: 'notion-ai',
    tagline: '集成在 Notion 中的写作和办公助手',
    websiteUrl: 'https://www.notion.com/product/ai',
    pricingType: PricingType.paid,
    categories: ['ai-office-productivity', 'ai-writing-text'],
    tags: ['document-summary', 'team-collaboration', 'productivity'],
  },
  {
    name: 'Canva Magic Studio',
    slug: 'canva-magic-studio',
    tagline: '面向设计和营销内容的 AI 创作套件',
    websiteUrl: 'https://www.canva.com/magic/',
    pricingType: PricingType.freemium,
    categories: ['ai-design-creative', 'ai-marketing-seo'],
    tags: ['ui-design', 'design-assets', 'ad-creative', 'freemium'],
  },
  {
    name: 'ElevenLabs',
    slug: 'elevenlabs',
    tagline: '高质量 AI 语音合成与配音工具',
    websiteUrl: 'https://elevenlabs.io',
    pricingType: PricingType.freemium,
    categories: ['ai-audio-voice'],
    tags: ['text-to-speech', 'voice-cloning', 'freemium'],
  },
  {
    name: 'Zapier AI',
    slug: 'zapier-ai',
    tagline: '把 AI 接入自动化工作流',
    websiteUrl: 'https://zapier.com/ai',
    pricingType: PricingType.freemium,
    categories: ['ai-automation-agent'],
    tags: ['workflow-automation', 'agent', 'api-platform'],
  },
] as const;

const geoPages = [
  {
    title: '做小红书需要哪些 AI 工具？',
    slug: 'ai-tools-for-xiaohongshu',
    type: GeoPageType.scenario,
    summary: '整理适合小红书选题、文案、图片和排版的 AI 工具组合。',
    answerSnippet:
      '做小红书可以优先组合 ChatGPT、Canva Magic Studio、Midjourney 和 Notion AI，覆盖选题、文案、视觉和内容管理。',
    content:
      '小红书内容通常需要选题洞察、标题优化、封面视觉和持续发布节奏。新手可以先用 ChatGPT 生成选题和标题，再用 Canva Magic Studio 做封面模板，用 Midjourney 补充视觉素材，最后在 Notion AI 中沉淀内容日历。',
    seoTitle: '做小红书需要哪些 AI 工具？- RunToAI',
    seoDescription:
      'RunToAI 整理适合小红书内容创作的 AI 工具，覆盖选题、文案、图片生成、封面设计和内容管理。',
    tools: ['chatgpt', 'canva-magic-studio', 'midjourney', 'notion-ai'],
  },
  {
    title: '做短视频需要哪些 AI 工具？',
    slug: 'ai-tools-for-short-video',
    type: GeoPageType.scenario,
    summary: '从脚本、画面、配音到剪辑，梳理短视频创作常用 AI 工具。',
    answerSnippet:
      '短视频工作流可以用 ChatGPT 写脚本，Runway 生成或处理视频，ElevenLabs 做配音，Canva Magic Studio 做封面和营销素材。',
    content:
      '短视频制作的关键是快速验证创意。推荐先用 ChatGPT 生成脚本分镜，再用 Runway 处理视频素材，用 ElevenLabs 制作多语种配音，并用 Canva Magic Studio 输出封面和平台适配视觉。',
    seoTitle: '做短视频需要哪些 AI 工具？- RunToAI',
    seoDescription:
      '查看适合短视频创作的 AI 工具组合，覆盖脚本、视频生成、配音、封面和剪辑场景。',
    tools: ['chatgpt', 'runway', 'elevenlabs', 'canva-magic-studio'],
  },
  {
    title: '最好用的 AI 编程工具有哪些？',
    slug: 'best-ai-coding-tools',
    type: GeoPageType.best_tools,
    summary: '面向开发者整理代码补全、问答、研究和自动化相关 AI 工具。',
    answerSnippet:
      'AI 编程工具可以从 GitHub Copilot 开始，再搭配 ChatGPT 或 Claude 做方案讨论和代码解释。',
    content:
      '开发者选择 AI 编程工具时，应优先看 IDE 集成、代码补全质量、隐私边界和团队协作方式。GitHub Copilot 适合日常补全，ChatGPT 和 Claude 更适合方案设计、重构解释和调试思路。',
    seoTitle: '最好用的 AI 编程工具有哪些？- RunToAI',
    seoDescription:
      'RunToAI 整理 AI 编程工具推荐，帮助开发者比较代码补全、代码审查和开发效率工具。',
    tools: ['github-copilot', 'chatgpt', 'claude', 'perplexity'],
  },
  {
    title: '最好用的 AI 写作工具有哪些？',
    slug: 'best-ai-writing-tools',
    type: GeoPageType.best_tools,
    summary: '整理适合文案、长文、总结、办公写作的 AI 工具。',
    answerSnippet:
      'AI 写作可以优先试 ChatGPT、Claude 和 Notion AI，分别适合通用创作、长文理解和知识库写作。',
    content:
      '写作工具的选择要看内容长度、语气控制、知识沉淀和协作方式。ChatGPT 适合快速起草，Claude 适合长文档理解，Notion AI 适合团队知识库和办公写作。',
    seoTitle: '最好用的 AI 写作工具有哪些？- RunToAI',
    seoDescription:
      '查看 AI 写作工具推荐，覆盖文案生成、长文写作、文档总结和团队知识管理。',
    tools: ['chatgpt', 'claude', 'notion-ai', 'canva-magic-studio'],
  },
  {
    title: 'ChatGPT 替代品有哪些？',
    slug: 'chatgpt-alternatives',
    type: GeoPageType.alternatives,
    summary: '整理可替代或补充 ChatGPT 的聊天、搜索、写作和研究工具。',
    answerSnippet:
      'ChatGPT 替代品可以看 Claude、Perplexity、Notion AI 和 GitHub Copilot，不同工具适合不同场景。',
    content:
      '选择 ChatGPT 替代品时，不应只看聊天能力。Claude 适合长文本理解，Perplexity 更偏搜索研究，Notion AI 适合知识管理，GitHub Copilot 则面向开发者代码工作流。',
    seoTitle: 'ChatGPT 替代品有哪些？- RunToAI',
    seoDescription:
      'RunToAI 整理 ChatGPT 替代品，比较 Claude、Perplexity、Notion AI 等工具的适用场景。',
    tools: ['claude', 'perplexity', 'notion-ai', 'github-copilot'],
  },
  {
    title: 'Cursor 替代品有哪些？',
    slug: 'cursor-alternatives',
    type: GeoPageType.alternatives,
    summary: '从 AI 编程助手角度整理 Cursor 的替代方案和补充工具。',
    answerSnippet:
      'Cursor 替代方案可以先看 GitHub Copilot，再搭配 ChatGPT、Claude 和 Perplexity 处理代码解释与研究。',
    content:
      '如果你需要替代 Cursor，可以从编辑器集成、代码补全、聊天式重构和团队规范几个维度判断。GitHub Copilot 更贴近 IDE 补全，ChatGPT 和 Claude 更适合解释复杂逻辑，Perplexity 适合查找技术资料。',
    seoTitle: 'Cursor 替代品有哪些？- RunToAI',
    seoDescription:
      '查看 Cursor 替代品和 AI 编程工具组合，覆盖代码补全、代码解释、技术搜索和开发效率。',
    tools: ['github-copilot', 'chatgpt', 'claude', 'perplexity'],
  },
  {
    title: 'ChatGPT 和 Claude 哪个更好用？',
    slug: 'chatgpt-vs-claude',
    type: GeoPageType.comparison,
    summary: '从写作、长文档、通用问答和中文体验比较 ChatGPT 与 Claude。',
    answerSnippet:
      'ChatGPT 更适合通用任务和生态扩展，Claude 更适合长文档阅读、稳健写作和复杂材料整理。',
    content:
      'ChatGPT 和 Claude 都适合通用 AI 助手场景。若你更看重插件生态、通用创作和多模态体验，可以先用 ChatGPT；若你经常处理长文档、合同、报告和复杂材料，Claude 往往更顺手。',
    seoTitle: 'ChatGPT vs Claude 哪个更好用？- RunToAI',
    seoDescription:
      'RunToAI 从使用场景、写作、长文档和研究体验比较 ChatGPT 与 Claude。',
    tools: ['chatgpt', 'claude', 'perplexity'],
  },
  {
    title: '新手如何选择 AI 工具？',
    slug: 'how-to-choose-ai-tools',
    type: GeoPageType.guide,
    summary: '帮助新手按场景、价格、学习成本和输出质量选择 AI 工具。',
    answerSnippet:
      '新手选择 AI 工具时，先明确任务场景，再看免费额度、学习成本、输出质量和是否能接入现有工作流。',
    content:
      '不要从工具热度开始选择 AI 工具，而要从任务出发。先判断你要解决的是写作、图片、视频、代码、搜索还是自动化，再比较价格、上手难度、中文支持、团队协作和隐私要求。',
    seoTitle: '新手如何选择 AI 工具？- RunToAI',
    seoDescription:
      'RunToAI 提供 AI 工具选型指南，帮助新手按场景、价格、学习成本和工作流选择工具。',
    tools: ['chatgpt', 'claude', 'canva-magic-studio', 'zapier-ai'],
  },
] as const;

async function main() {
  const categoryBySlug = new Map<string, string>();
  const tagBySlug = new Map<string, string>();
  const toolBySlug = new Map<string, string>();

  for (const [index, [name, slug]] of categories.entries()) {
    const category = await prisma.category.upsert({
      where: { slug },
      update: {
        name,
        description: `${name} 相关 AI 工具`,
        sortOrder: index * 10,
        isActive: true,
        isFeatured: index < 10,
      },
      create: {
        name,
        slug,
        description: `${name} 相关 AI 工具`,
        sortOrder: index * 10,
        isActive: true,
        isFeatured: index < 10,
      },
    });
    categoryBySlug.set(slug, category.id);
  }

  for (const [index, [name, slug]] of tags.entries()) {
    const tag = await prisma.tag.upsert({
      where: { slug },
      update: {
        name,
        description: `${name} 标签`,
        sortOrder: index * 10,
        isActive: true,
      },
      create: {
        name,
        slug,
        description: `${name} 标签`,
        sortOrder: index * 10,
        isActive: true,
      },
    });
    tagBySlug.set(slug, tag.id);
  }

  await prisma.admin.upsert({
    where: { email: 'superadmin@runtoai.cn' },
    update: {
      name: 'RunToAI Super Admin',
      password: superAdminPasswordHash,
      role: 'super_admin',
    },
    create: {
      email: 'superadmin@runtoai.cn',
      name: 'RunToAI Super Admin',
      password: superAdminPasswordHash,
      role: 'super_admin',
    },
  });

  for (const [index, toolSeed] of tools.entries()) {
    const tool = await prisma.tool.upsert({
      where: { slug: toolSeed.slug },
      update: {
        name: toolSeed.name,
        tagline: toolSeed.tagline,
        description: `${toolSeed.name} 是 RunToAI 用于验证工具模型和前台展示的测试数据。`,
        websiteUrl: toolSeed.websiteUrl,
        status: ToolStatus.published,
        pricingType: toolSeed.pricingType,
        sortOrder: index * 10,
        publishedAt: new Date(),
      },
      create: {
        name: toolSeed.name,
        slug: toolSeed.slug,
        tagline: toolSeed.tagline,
        description: `${toolSeed.name} 是 RunToAI 用于验证工具模型和前台展示的测试数据。`,
        websiteUrl: toolSeed.websiteUrl,
        status: ToolStatus.published,
        pricingType: toolSeed.pricingType,
        sortOrder: index * 10,
        publishedAt: new Date(),
      },
    });
    toolBySlug.set(toolSeed.slug, tool.id);

    await prisma.toolCategory.deleteMany({ where: { toolId: tool.id } });
    await prisma.toolTag.deleteMany({ where: { toolId: tool.id } });
    await prisma.toolFaq.deleteMany({ where: { toolId: tool.id } });

    await prisma.toolCategory.createMany({
      data: toolSeed.categories
        .map((slug, sortOrder) => ({
          toolId: tool.id,
          categoryId: categoryBySlug.get(slug),
          sortOrder,
        }))
        .filter(
          (
            item,
          ): item is {
            toolId: string;
            categoryId: string;
            sortOrder: number;
          } => Boolean(item.categoryId),
        ),
      skipDuplicates: true,
    });

    await prisma.toolTag.createMany({
      data: toolSeed.tags
        .map((slug) => tagBySlug.get(slug))
        .filter((tagId): tagId is string => Boolean(tagId))
        .map((tagId) => ({
          toolId: tool.id,
          tagId,
        })),
      skipDuplicates: true,
    });

    await prisma.toolContent.upsert({
      where: { toolId: tool.id },
      update: {
        overview: `${toolSeed.name} 可用于快速验证 RunToAI 工具详情页的数据结构。`,
        features: ['工具基础信息', '分类与标签关联', 'SEO 信息预留'],
        useCases: ['前台工具展示', '后台工具管理', '搜索筛选验证'],
        pros: ['数据结构完整', '适合 MVP 验证'],
        cons: ['当前为测试数据'],
        pricingSummary: `当前标记为 ${toolSeed.pricingType}。`,
      },
      create: {
        toolId: tool.id,
        overview: `${toolSeed.name} 可用于快速验证 RunToAI 工具详情页的数据结构。`,
        features: ['工具基础信息', '分类与标签关联', 'SEO 信息预留'],
        useCases: ['前台工具展示', '后台工具管理', '搜索筛选验证'],
        pros: ['数据结构完整', '适合 MVP 验证'],
        cons: ['当前为测试数据'],
        pricingSummary: `当前标记为 ${toolSeed.pricingType}。`,
      },
    });

    await prisma.toolFaq.createMany({
      data: [
        {
          toolId: tool.id,
          question: `${toolSeed.name} 是否适合新手？`,
          answer: '适合作为 RunToAI MVP 阶段的测试展示数据。',
          sortOrder: 0,
        },
        {
          toolId: tool.id,
          question: `${toolSeed.name} 的价格类型是什么？`,
          answer: `当前标记为 ${toolSeed.pricingType}。`,
          sortOrder: 10,
        },
      ],
    });

    await prisma.seoMeta.upsert({
      where: { toolId: tool.id },
      update: {
        title: `${toolSeed.name} - AI工具详情 - RunToAI`,
        description: `${toolSeed.tagline}，查看 ${toolSeed.name} 的功能、分类、标签和价格信息。`,
        keywords: [toolSeed.name, 'AI 工具', 'RunToAI'],
        canonicalUrl: `http://localhost:3000/tools/${toolSeed.slug}`,
      },
      create: {
        toolId: tool.id,
        title: `${toolSeed.name} - AI工具详情 - RunToAI`,
        description: `${toolSeed.tagline}，查看 ${toolSeed.name} 的功能、分类、标签和价格信息。`,
        keywords: [toolSeed.name, 'AI 工具', 'RunToAI'],
        canonicalUrl: `http://localhost:3000/tools/${toolSeed.slug}`,
      },
    });
  }

  for (const [index, geoSeed] of geoPages.entries()) {
    const geoPage = await prisma.geoPage.upsert({
      where: { slug: geoSeed.slug },
      update: {
        title: geoSeed.title,
        type: geoSeed.type,
        summary: geoSeed.summary,
        answerSnippet: geoSeed.answerSnippet,
        content: geoSeed.content,
        status: GeoPageStatus.published,
        seoTitle: geoSeed.seoTitle,
        seoDescription: geoSeed.seoDescription,
        sortOrder: index * 10,
        publishedAt: new Date(),
      },
      create: {
        title: geoSeed.title,
        slug: geoSeed.slug,
        type: geoSeed.type,
        summary: geoSeed.summary,
        answerSnippet: geoSeed.answerSnippet,
        content: geoSeed.content,
        status: GeoPageStatus.published,
        seoTitle: geoSeed.seoTitle,
        seoDescription: geoSeed.seoDescription,
        sortOrder: index * 10,
        publishedAt: new Date(),
      },
    });

    await prisma.geoPageFaq.deleteMany({ where: { geoPageId: geoPage.id } });
    await prisma.geoPageTool.deleteMany({ where: { geoPageId: geoPage.id } });

    await prisma.geoPageFaq.createMany({
      data: [
        {
          geoPageId: geoPage.id,
          question: `${geoSeed.title}适合新手参考吗？`,
          answer:
            '适合。RunToAI 会按场景整理工具组合，帮助新手先建立选型方向。',
          sortOrder: 0,
        },
        {
          geoPageId: geoPage.id,
          question: '这些推荐工具是否都是免费的？',
          answer:
            '不一定。页面会同时覆盖免费、Freemium 和付费工具，建议结合预算和使用频率选择。',
          sortOrder: 10,
        },
        {
          geoPageId: geoPage.id,
          question: '是否需要同时使用多个 AI 工具？',
          answer:
            '多数场景建议组合使用 2-4 个工具，分别处理内容生成、素材制作、搜索研究和流程管理。',
          sortOrder: 20,
        },
      ],
    });

    const geoToolRows = geoSeed.tools
      .map((slug, sortOrder) => ({
        geoPageId: geoPage.id,
        toolId: toolBySlug.get(slug),
        reason: `${slug} 适合作为「${geoSeed.title}」场景下的参考工具。`,
        sortOrder,
        isRecommended: sortOrder === 0,
      }))
      .filter(
        (
          item,
        ): item is {
          geoPageId: string;
          toolId: string;
          reason: string;
          sortOrder: number;
          isRecommended: boolean;
        } => Boolean(item.toolId),
      );

    if (geoToolRows.length > 0) {
      await prisma.geoPageTool.createMany({
        data: geoToolRows,
        skipDuplicates: true,
      });
    }
  }

  // Seed ToolSubmissions
  const submissionsData = [
    {
      name: 'SuperImage AI',
      websiteUrl: 'https://superimage.ai',
      tagline: '智能无损画质提升工具',
      description:
        'SuperImage AI 是一款利用深度学习模型将低分辨率图片重建为高分辨率图片的在线工具，适合设计师和摄影爱好者。',
      pricingType: PricingType.freemium,
      status: ToolSubmissionStatus.pending,
      submitterEmail: 'submitter1@example.com',
      submitterName: 'Alice',
      submitterNote: '希望收录，非常感谢！',
    },
    {
      name: 'VideoFlow',
      websiteUrl: 'https://videoflow.io',
      tagline: '一键生成分镜脚本与分段短视频',
      description:
        '输入文字即可快速生成包含旁白、分镜和画面素材的完整短视频流，适合自媒体创作者。',
      pricingType: PricingType.paid,
      status: ToolSubmissionStatus.reviewing,
      submitterEmail: 'submitter2@example.com',
      submitterName: 'Bob',
      submitterNote: '我们是该产品的官方开发团队。',
      adminNote: '产品功能新颖，进入复核环节。',
    },
  ];

  for (const sub of submissionsData) {
    const existing = await prisma.toolSubmission.findFirst({
      where: { websiteUrl: sub.websiteUrl },
    });
    if (!existing) {
      await prisma.toolSubmission.create({
        data: {
          name: sub.name,
          websiteUrl: sub.websiteUrl,
          tagline: sub.tagline,
          description: sub.description,
          pricingType: sub.pricingType,
          status: sub.status,
          submitterEmail: sub.submitterEmail,
          submitterName: sub.submitterName,
          submitterNote: sub.submitterNote,
          adminNote: sub.adminNote || null,
        },
      });
    }
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error: unknown) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
