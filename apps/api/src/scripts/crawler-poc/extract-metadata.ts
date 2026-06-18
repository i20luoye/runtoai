import * as cheerio from 'cheerio';

export interface PageMetadata {
  title: string;
  metaDescription: string;
  canonicalUrl: string;
  ogImage: string;
  faviconUrl: string;
  jsonLdCount: number;
}

export function extractMetadata(html: string, baseUrl: string): PageMetadata {
  const $ = cheerio.load(html);

  // 1. Title
  const title =
    $('title').text()?.trim() ||
    $('meta[property="og:title"]').attr('content')?.trim() ||
    '';

  // 2. Meta description
  const metaDescription =
    $('meta[name="description"]').attr('content')?.trim() ||
    $('meta[property="og:description"]').attr('content')?.trim() ||
    '';

  // 3. Canonical URL
  let canonicalUrl = $('link[rel="canonical"]').attr('href')?.trim() || '';
  if (canonicalUrl && !canonicalUrl.startsWith('http')) {
    try {
      canonicalUrl = new URL(canonicalUrl, baseUrl).toString();
    } catch {
      // ignore
    }
  }

  // 4. OG Image
  let ogImage = $('meta[property="og:image"]').attr('content')?.trim() || '';
  if (ogImage && !ogImage.startsWith('http')) {
    try {
      ogImage = new URL(ogImage, baseUrl).toString();
    } catch {
      // ignore
    }
  }

  // 5. Favicon
  let faviconUrl =
    $('link[rel="apple-touch-icon"]').attr('href')?.trim() ||
    $('link[rel="icon"]').attr('href')?.trim() ||
    $('link[rel="shortcut icon"]').attr('href')?.trim() ||
    '';
  if (faviconUrl) {
    if (!faviconUrl.startsWith('http')) {
      try {
        faviconUrl = new URL(faviconUrl, baseUrl).toString();
      } catch {
        // ignore
      }
    }
  } else {
    // Default fallback to /favicon.ico
    try {
      const parsedUrl = new URL(baseUrl);
      faviconUrl = `${parsedUrl.protocol}//${parsedUrl.host}/favicon.ico`;
    } catch {
      // ignore
    }
  }

  // 6. JSON-LD scripts count
  const jsonLdCount = $('script[type="application/ld+json"]').length;

  return {
    title,
    metaDescription,
    canonicalUrl,
    ogImage,
    faviconUrl,
    jsonLdCount,
  };
}
