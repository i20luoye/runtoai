import {
  escapeXml,
  getAllPublishedTools,
  siteUrl,
  xmlResponse,
} from "@/lib/sitemap";

export const dynamic = "force-dynamic";

export async function GET() {
  const baseUrl = siteUrl();
  const tools = await getAllPublishedTools();
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${tools
  .map(
    (tool) => `  <url>
    <loc>${escapeXml(`${baseUrl}/tools/${tool.slug}`)}</loc>
    <lastmod>${new Date(tool.updatedAt).toISOString()}</lastmod>
  </url>`,
  )
  .join("\n")}
</urlset>`;

  return xmlResponse(body);
}
