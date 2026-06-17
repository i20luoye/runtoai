import { escapeXml, getAllTags, siteUrl, xmlResponse } from "@/lib/sitemap";

export const dynamic = "force-dynamic";

export async function GET() {
  const baseUrl = siteUrl();
  const tags = await getAllTags();
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${tags
  .map(
    (tag) => `  <url>
    <loc>${escapeXml(`${baseUrl}/tags/${tag.slug}`)}</loc>
  </url>`,
  )
  .join("\n")}
</urlset>`;

  return xmlResponse(body);
}
