import { isIpSafe } from './url-safety';

export interface FetchResult {
  html: string;
  statusCode: number;
  contentType: string;
  finalUrl: string;
  fetchMs: number;
  success: boolean;
  error?: string;
}

export async function fetchPage(
  urlStr: string,
  timeoutMs = 15000,
  maxBytes = 5 * 1024 * 1024,
): Promise<FetchResult> {
  const startTime = Date.now();

  try {
    // 1. Validate safety before request
    const safe = await isIpSafe(urlStr);
    if (!safe) {
      throw new Error('SSRF / Unsafe URL blocked');
    }

    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), timeoutMs);

    // 2. Fetch with headers and abort controller
    const response = await fetch(urlStr, {
      method: 'GET',
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        Accept:
          'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
      },
      signal: controller.signal,
    });

    clearTimeout(id);

    const fetchMs = Date.now() - startTime;
    const statusCode = response.status;
    const contentType = response.headers.get('content-type') || 'text/html';

    // 3. Ensure response is HTML
    if (
      !contentType.includes('text/html') &&
      !contentType.includes('application/xhtml+xml')
    ) {
      throw new Error(`Non-HTML content type: ${contentType}`);
    }

    // 4. Validate body size chunk by chunk or using arrayBuffer limit
    const reader = response.body?.getReader();
    if (!reader) {
      throw new Error('Failed to get response body reader');
    }

    let receivedLength = 0;
    const chunks: Uint8Array[] = [];

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      if (value) {
        receivedLength += value.length;
        if (receivedLength > maxBytes) {
          throw new Error(`Content length exceeds limit of ${maxBytes} bytes`);
        }
        chunks.push(value);
      }
    }

    // Concatenate chunks and decode as UTF-8
    const totalBuffer = new Uint8Array(receivedLength);
    let offset = 0;
    for (const chunk of chunks) {
      totalBuffer.set(chunk, offset);
      offset += chunk.length;
    }

    const html = new TextDecoder('utf-8').decode(totalBuffer);

    return {
      html,
      statusCode,
      contentType,
      finalUrl: response.url || urlStr,
      fetchMs,
      success: true,
    };
  } catch (error) {
    return {
      html: '',
      statusCode: 0,
      contentType: '',
      finalUrl: urlStr,
      fetchMs: Date.now() - startTime,
      success: false,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}
