import {
  escapeXml,
  getAllCategories,
  siteUrl,
  xmlResponse,
} from "@/lib/sitemap";

export const dynamic = "force-dynamic";

export async function GET() {
  const baseUrl = siteUrl();
  const categories = await getAllCategories();
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${categories
  .map(
    (category) => `  <url>
    <loc>${escapeXml(`${baseUrl}/categories/${category.slug}`)}</loc>
  </url>`,
  )
  .join("\n")}
</urlset>`;

  return xmlResponse(body);
}
