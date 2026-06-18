import { escapeXml, siteUrl, xmlResponse } from "@/lib/sitemap";

export const dynamic = "force-dynamic";

export async function GET() {
  const baseUrl = siteUrl();
  const paths = [
    "/sitemap-tools.xml",
    "/sitemap-categories.xml",
    "/sitemap-tags.xml",
    "/sitemap-geo.xml",
  ];
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths
  .map((path) => `  <sitemap><loc>${escapeXml(`${baseUrl}${path}`)}</loc></sitemap>`)
  .join("\n")}
</sitemapindex>`;

  return xmlResponse(body);
}
