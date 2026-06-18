import {
  escapeXml,
  getAllPublishedGeoPages,
  siteUrl,
  xmlResponse,
} from "@/lib/sitemap";

export const dynamic = "force-dynamic";

export async function GET() {
  const baseUrl = siteUrl();
  const pages = await getAllPublishedGeoPages();
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages
  .map(
    (page) => `  <url>
    <loc>${escapeXml(`${baseUrl}/geo/${page.slug}`)}</loc>
    <lastmod>${new Date(page.updatedAt).toISOString()}</lastmod>
  </url>`,
  )
  .join("\n")}
</urlset>`;

  return xmlResponse(body);
}
