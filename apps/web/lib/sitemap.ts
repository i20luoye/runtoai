import { getCategories, getGeoPages, getTags, getTools } from "@/lib/api";
import type { ToolListItem } from "@/lib/api";
import type { GeoPageListItem } from "@/lib/api";

export function siteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(
    /\/$/,
    "",
  );
}

export function xmlResponse(body: string) {
  return new Response(body, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
    },
  });
}

export function textResponse(body: string) {
  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
}

export function escapeXml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

export async function getAllPublishedTools() {
  const pageSize = 48;
  const firstPage = await getTools({ page: 1, pageSize });
  const tools: ToolListItem[] = [...firstPage.items];

  for (let page = 2; page <= firstPage.totalPages; page += 1) {
    const result = await getTools({ page, pageSize });
    tools.push(...result.items);
  }

  return tools;
}

export async function getAllPublishedGeoPages() {
  const limit = 48;
  const firstPage = await getGeoPages({ page: 1, limit });
  const pages: GeoPageListItem[] = [...firstPage.items];

  for (let page = 2; page <= firstPage.totalPages; page += 1) {
    const result = await getGeoPages({ page, limit });
    pages.push(...result.items);
  }

  return pages;
}

export async function getAllCategories() {
  return getCategories();
}

export async function getAllTags() {
  return getTags();
}
