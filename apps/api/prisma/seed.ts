import { config as loadEnv } from 'dotenv';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient, PricingType, ToolStatus } from '@prisma/client';

loadEnv({ path: '../../.env' });
loadEnv();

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

async function main() {
  const categoryBySlug = new Map<string, string>();
  const tagBySlug = new Map<string, string>();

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
