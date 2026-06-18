import {
  getAllCategories,
  getAllPublishedGeoPages,
  getAllPublishedTools,
  getAllTags,
  siteUrl,
  textResponse,
} from "@/lib/sitemap";

export const dynamic = "force-dynamic";

export async function GET() {
  const baseUrl = siteUrl();
  const [categories, tags, geoPages, tools] = await Promise.all([
    getAllCategories(),
    getAllTags(),
    getAllPublishedGeoPages(),
    getAllPublishedTools(),
  ]);
  const featuredTools = tools.filter((tool) => tool.isFeatured).slice(0, 12);
  const toolList = featuredTools.length > 0 ? featuredTools : tools.slice(0, 12);

  const body = `# RunToAI Full Index

RunToAI helps readers discover practical AI tools by category, tag, pricing model, and use case. This file is generated dynamically from published content only.

## Core Pages
- Home: ${baseUrl}/
- AI Tools: ${baseUrl}/tools
- Categories: ${baseUrl}/categories
- Tags: ${baseUrl}/tags
- GEO Guides: ${baseUrl}/geo

## Categories
${categories.map((category) => `- ${category.name}: ${baseUrl}/categories/${category.slug}`).join("\n")}

## Featured Tags
${tags.slice(0, 24).map((tag) => `- ${tag.name}: ${baseUrl}/tags/${tag.slug}`).join("\n")}

## Published GEO Pages
${geoPages.map((page) => `- ${page.title} (${page.type}): ${baseUrl}/geo/${page.slug}`).join("\n")}

## Featured Tools
${toolList.map((tool) => `- ${tool.name}: ${baseUrl}/tools/${tool.slug}`).join("\n")}

## Discovery Files
- Sitemap Index: ${baseUrl}/sitemap.xml
- Tools Sitemap: ${baseUrl}/sitemap-tools.xml
- Categories Sitemap: ${baseUrl}/sitemap-categories.xml
- Tags Sitemap: ${baseUrl}/sitemap-tags.xml
- GEO Sitemap: ${baseUrl}/sitemap-geo.xml
- Robots: ${baseUrl}/robots.txt

Updated: ${new Date().toISOString()}
`;

  return textResponse(body);
}
