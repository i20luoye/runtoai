import * as fs from 'fs';
import * as path from 'path';

export interface PocInputSample {
  toolName: string;
  websiteUrl: string;
  readableText: string;
  fallbackVisibleText?: string;
  metadata: {
    title?: string;
    metaDescription?: string;
    canonicalUrl?: string;
    ogTitle?: string;
    ogDescription?: string;
    jsonLdCount?: number;
  };
}

export function loadPocInputs(rawDir: string): PocInputSample[] {
  if (!fs.existsSync(rawDir)) {
    console.warn(`Raw directory not found: ${rawDir}`);
    return [];
  }

  const files = fs.readdirSync(rawDir);
  const txtFiles = files.filter((f) => f.endsWith('.readable.txt'));

  const samples: PocInputSample[] = [];

  for (const txtFile of txtFiles) {
    const filePath = path.join(rawDir, txtFile);
    const readableText = fs.readFileSync(filePath, 'utf8').trim();

    // The tool name is derived from the filename (e.g. chatgpt.readable.txt -> chatgpt)
    const baseName = txtFile.replace('.readable.txt', '');
    const toolName = formatToolName(baseName);

    // Read the corresponding fetch JSON if it exists
    const jsonFile = txtFile.replace('.readable.txt', '.fetch.json');
    const jsonPath = path.join(rawDir, jsonFile);

    let title = '';
    let metaDescription = '';
    let websiteUrl = '';
    let canonicalUrl = '';
    let ogTitle = '';
    let ogDescription = '';
    let jsonLdCount = 0;
    let fallbackVisibleText = '';

    if (fs.existsSync(jsonPath)) {
      try {
        interface FetchJson {
          metadata?: {
            title?: string;
            metaDescription?: string;
            canonicalUrl?: string;
            ogTitle?: string;
            ogDescription?: string;
            jsonLdCount?: number;
          };
          excerpt?: string;
        }
        const jsonData = JSON.parse(
          fs.readFileSync(jsonPath, 'utf8'),
        ) as FetchJson;
        const metadata = jsonData?.metadata || {};
        title = metadata.title || '';
        metaDescription = metadata.metaDescription || '';
        canonicalUrl = metadata.canonicalUrl || '';
        websiteUrl = canonicalUrl;
        ogTitle = metadata.ogTitle || '';
        ogDescription = metadata.ogDescription || '';
        jsonLdCount = metadata.jsonLdCount || 0;
        fallbackVisibleText = jsonData.excerpt || '';
      } catch (err) {
        console.warn(`Failed to parse metadata JSON at ${jsonPath}:`, err);
      }
    }

    // Fallback if websiteUrl is not present in metadata json
    if (!websiteUrl) {
      // We can map it back or construct a generic one if we don't have it
      websiteUrl = `https://${baseName.replace(/_/g, '')}.com`;
    }

    samples.push({
      toolName,
      websiteUrl,
      readableText,
      fallbackVisibleText,
      metadata: {
        title,
        metaDescription,
        canonicalUrl,
        ogTitle,
        ogDescription,
        jsonLdCount,
      },
    });
  }

  return samples;
}

function formatToolName(baseName: string) {
  const displayName = baseName
    .split('_')
    .map((word) => {
      if (word.toLowerCase() === 'ai') return 'AI';
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(' ');

  const preferredNames: Record<string, string> = {
    elevenlabs: 'ElevenLabs',
    chatgpt: 'ChatGPT',
  };

  return preferredNames[baseName] ?? displayName;
}
