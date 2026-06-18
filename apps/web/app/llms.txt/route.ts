import {
  getAllCategories,
  getAllPublishedGeoPages,
  siteUrl,
  textResponse,
} from "@/lib/sitemap";

export const dynamic = "force-dynamic";

export async function GET() {
  const baseUrl = siteUrl();
  const [categories, geoPages] = await Promise.all([
    getAllCategories(),
    getAllPublishedGeoPages(),
  ]);
  const featuredCategories = categories.slice(0, 8);
  const featuredGeoPages = geoPages.slice(0, 8);
  const updatedAt = new Date().toISOString();

  const body = `# RunToAI

RunToAI is an AI tools directory and discovery platform for finding useful AI tools by category, use case, pricing, and scenario.

## Core Pages
- Home: ${baseUrl}/
- AI Tools: ${baseUrl}/tools
- Categories: ${baseUrl}/categories
- GEO Guides: ${baseUrl}/geo

## Featured Categories
${featuredCategories.map((category) => `- ${category.name}: ${baseUrl}/categories/${category.slug}`).join("\n")}

## Featured GEO Pages
${featuredGeoPages.map((page) => `- ${page.title}: ${baseUrl}/geo/${page.slug}`).join("\n")}

## Sitemaps
- Sitemap Index: ${baseUrl}/sitemap.xml
- GEO Sitemap: ${baseUrl}/sitemap-geo.xml

Updated: ${updatedAt}
`;

  return textResponse(body);
}
