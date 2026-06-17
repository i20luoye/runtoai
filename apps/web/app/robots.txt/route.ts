import { siteUrl, textResponse } from "@/lib/sitemap";

export const dynamic = "force-dynamic";

export async function GET() {
  return textResponse(`User-agent: *
Allow: /
Sitemap: ${siteUrl()}/sitemap.xml
`);
}
