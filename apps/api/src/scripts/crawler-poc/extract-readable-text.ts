import { JSDOM } from 'jsdom';
import { Readability } from '@mozilla/readability';

export interface ReadableTextResult {
  title: string;
  excerpt: string;
  textContent: string;
  length: number;
}

export function extractReadableText(
  html: string,
  url: string,
): ReadableTextResult {
  try {
    // 1. Initialize JSDOM
    const doc = new JSDOM(html, { url });

    // 2. Parse using Readability
    const reader = new Readability(doc.window.document, {
      charThreshold: 20, // Lower character threshold for landing pages
    });
    const article = reader.parse();

    if (!article) {
      // Fallback: strip html tags manually if readability fails
      const text = html
        .replace(/<[^>]*>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      return {
        title: '',
        excerpt: '',
        textContent: text,
        length: text.length,
      };
    }

    // Clean up text content spacing
    const cleanText =
      article.textContent
        ?.replace(/\n\s*\n/g, '\n') // Remove multiple consecutive blank lines
        ?.trim() || '';

    return {
      title: article.title || '',
      excerpt: article.excerpt || '',
      textContent: cleanText,
      length: cleanText.length,
    };
  } catch {
    // Return empty content on error
    return {
      title: '',
      excerpt: '',
      textContent: '',
      length: 0,
    };
  }
}
