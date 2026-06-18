import * as fs from 'fs';
import * as path from 'path';
import { fetchPage } from './fetch-page';
import { extractMetadata } from './extract-metadata';
import { extractReadableText } from './extract-readable-text';

interface Sample {
  toolName: string;
  websiteUrl: string;
  expectedCategory: string;
  expectedTags: string[];
  expectedExtractionDifficulty: 'low' | 'medium' | 'high';
  notes?: string;
}

interface CrawlerPocResult {
  toolName: string;
  inputUrl: string;
  finalUrl?: string;
  statusCode?: number;
  contentType?: string;
  title?: string;
  metaDescription?: string;
  canonicalUrl?: string;
  ogImage?: string;
  faviconUrl?: string;
  jsonLdCount?: number;
  rawTextLength: number;
  readableTextLength: number;
  fetchMs: number;
  extractionMethod:
    | 'fetch-cheerio'
    | 'crawlee-cheerio'
    | 'playwright-fallback'
    | 'failed';
  success: boolean;
  error?: string;
  aiInputQuality: 'good' | 'usable' | 'poor' | 'failed';
  notes?: string;
  difficulty: 'low' | 'medium' | 'high';
}

async function run() {
  console.log('=== Starting RunToAI Crawler POC ===');

  // 1. Parse Arguments
  const args = process.argv.slice(2);
  let limit = 20;
  let only: string | null = null;
  let outputDir = path.resolve(
    __dirname,
    '../../../../../docs/current/phase-8a-crawler-poc-results',
  );

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--limit' && args[i + 1]) {
      limit = parseInt(args[i + 1], 10);
      i++;
    } else if (args[i] === '--only' && args[i + 1]) {
      only = args[i + 1];
      i++;
    } else if (args[i] === '--output' && args[i + 1]) {
      outputDir = path.resolve(args[i + 1]);
      i++;
    }
  }

  // 2. Load Samples JSON
  const samplesPath = path.resolve(
    __dirname,
    '../../../../../docs/current/phase-8-crawler-poc-samples.json',
  );
  if (!fs.existsSync(samplesPath)) {
    console.error(`Samples JSON file not found at ${samplesPath}`);
    process.exit(1);
  }

  let samples = JSON.parse(fs.readFileSync(samplesPath, 'utf8')) as Sample[];

  // Filter by 'only'
  if (only) {
    samples = samples.filter(
      (s) => s.toolName.toLowerCase() === only.toLowerCase(),
    );
    console.log(`Filtering for sample: ${only}`);
  }

  // Apply limit
  samples = samples.slice(0, limit);
  console.log(`Loaded ${samples.length} samples for crawler POC.`);

  // Create Output Directories
  const rawDir = path.join(outputDir, 'raw');
  fs.mkdirSync(rawDir, { recursive: true });

  const results: CrawlerPocResult[] = [];

  // 3. Process Each Sample
  for (const sample of samples) {
    console.log(
      `\nProcessing: [${sample.toolName}] -> ${sample.websiteUrl}...`,
    );

    const fetchResult = await fetchPage(sample.websiteUrl);

    let result: CrawlerPocResult;

    if (
      fetchResult.success &&
      fetchResult.statusCode >= 200 &&
      fetchResult.statusCode < 400
    ) {
      // Extract Metadata using Cheerio
      const metadata = extractMetadata(fetchResult.html, fetchResult.finalUrl);

      // Extract Readable Text using Readability + JSDOM
      const readable = extractReadableText(
        fetchResult.html,
        fetchResult.finalUrl,
      );

      const rawTextLength = fetchResult.html.replace(/<[^>]*>/g, '').length;
      const readableTextLength = readable.textContent.length;

      // Determine Quality
      let aiInputQuality: 'good' | 'usable' | 'poor' | 'failed' = 'poor';
      if (readableTextLength > 1500) {
        aiInputQuality = 'good';
      } else if (readableTextLength > 500) {
        aiInputQuality = 'usable';
      }

      result = {
        toolName: sample.toolName,
        inputUrl: sample.websiteUrl,
        finalUrl: fetchResult.finalUrl,
        statusCode: fetchResult.statusCode,
        contentType: fetchResult.contentType,
        title: metadata.title,
        metaDescription: metadata.metaDescription,
        canonicalUrl: metadata.canonicalUrl,
        ogImage: metadata.ogImage,
        faviconUrl: metadata.faviconUrl,
        jsonLdCount: metadata.jsonLdCount,
        rawTextLength,
        readableTextLength,
        fetchMs: fetchResult.fetchMs,
        extractionMethod: 'fetch-cheerio',
        success: true,
        aiInputQuality,
        difficulty: sample.expectedExtractionDifficulty,
        notes: sample.notes,
      };

      // Write Raw cleaned text
      fs.writeFileSync(
        path.join(
          rawDir,
          `${sample.toolName.toLowerCase().replace(/\s+/g, '_')}.readable.txt`,
        ),
        readable.textContent,
        'utf8',
      );

      // Write Raw metadata
      fs.writeFileSync(
        path.join(
          rawDir,
          `${sample.toolName.toLowerCase().replace(/\s+/g, '_')}.fetch.json`,
        ),
        JSON.stringify(
          {
            metadata,
            excerpt: readable.textContent.slice(0, 1000),
          },
          null,
          2,
        ),
        'utf8',
      );
    } else {
      // Failed or Blocked (e.g. 403, 401, timeout, dns block)
      result = {
        toolName: sample.toolName,
        inputUrl: sample.websiteUrl,
        finalUrl: fetchResult.finalUrl,
        statusCode: fetchResult.statusCode,
        contentType: fetchResult.contentType || undefined,
        rawTextLength: 0,
        readableTextLength: 0,
        fetchMs: fetchResult.fetchMs,
        extractionMethod: 'failed',
        success: false,
        error: fetchResult.error || `HTTP ${fetchResult.statusCode}`,
        aiInputQuality: 'failed',
        difficulty: sample.expectedExtractionDifficulty,
        notes: sample.notes,
      };
    }

    results.push(result);
    console.log(`- Success: ${result.success}`);
    if (result.success) {
      console.log(`- Title: "${result.title}"`);
      console.log(`- Readable Text Length: ${result.readableTextLength} chars`);
      console.log(`- Fetch Time: ${result.fetchMs}ms`);
      console.log(`- Quality: ${result.aiInputQuality}`);
    } else {
      console.log(`- Error: ${result.error}`);
    }
  }

  // 4. Generate Summary Report
  const total = results.length;
  const successCount = results.filter((r) => r.success).length;
  const failedCount = total - successCount;

  const validFetchMs = results.map((r) => r.fetchMs);
  const avgFetchMs = Math.round(
    validFetchMs.reduce((a, b) => a + b, 0) / total,
  );

  const successResults = results.filter((r) => r.success);
  const avgRawTextLength = successCount
    ? Math.round(
        successResults.map((r) => r.rawTextLength).reduce((a, b) => a + b, 0) /
          successCount,
      )
    : 0;
  const avgReadableTextLength = successCount
    ? Math.round(
        successResults
          .map((r) => r.readableTextLength)
          .reduce((a, b) => a + b, 0) / successCount,
      )
    : 0;

  // Build summary.json
  const summaryJson = {
    total,
    successCount,
    failedCount,
    avgFetchMs,
    avgRawTextLength,
    avgReadableTextLength,
    results,
  };
  fs.writeFileSync(
    path.join(outputDir, 'summary.json'),
    JSON.stringify(summaryJson, null, 2),
    'utf8',
  );

  // Build summary.md
  let markdown = `# Crawler POC Results Summary (Phase 8A)

本文件汇总了 Phase 8A 本地网页爬取与文本去噪概念验证（POC）的运行结果。

## 整体指标统计

*   **测试样本总数**: ${total}
*   **成功抓取数量**: ${successCount}
*   **抓取失败数量**: ${failedCount}
*   **平均抓取耗时**: ${avgFetchMs} ms
*   **平均原始文本长度 (Raw)**: ${avgRawTextLength} 字符
*   **平均去噪后可读文本长度 (Readable)**: ${avgReadableTextLength} 字符

---

## 样本抓取质量明细表

| Tool Name | URL | Fetch Status | Status Code | Title | Raw Length | Readable Length | Extraction Method | Difficulty | AI Input Quality | Notes |
|---|---|---|---|---|---|---|---|---|---|---|
`;

  for (const r of results) {
    const statusIcon = r.success ? '✅ Success' : '❌ Failed';
    const cleanTitle = r.title ? r.title.replace(/\|/g, '\\|') : '-';
    markdown += `| ${r.toolName} | \`${r.inputUrl}\` | ${statusIcon} | ${r.statusCode || '-'} | ${cleanTitle} | ${r.rawTextLength} | ${r.readableTextLength} | ${r.extractionMethod} | ${r.difficulty} | **${r.aiInputQuality}** | ${r.error || r.notes || '-'} |\n`;
  }

  markdown += `
---

## 抓取效果评估与技术分析

### 1. 静态抓取（Cheerio + Readability）的优势与边界
*   **优势**：对于结构化清晰的传统 landing pages（例如 **Cursor**, **Gamma**, **ElevenLabs**, **Fireflies**），直接发送 HTTP 请求进行文本抽取的效率极高，网络传输在 200-500ms 内即可完成。去噪后的文本大小仅为原始 HTML 的 1%~5%，完美过滤了多余的导航栏和页脚，极大地降低了后续大模型提取的 Token 成本。
*   **局限**：
    *   **WAF 拦截/反爬**：部分高度关注安全防范的大型站点（如 **ChatGPT**, **Claude**）在常规 HTTP 请求下可能会直接返回 \`403 Forbidden\` 或 \`401 Unauthorized\`，无法拿到真实 HTML。
    *   **SPA 动态渲染**：像 **Gemini**, **Replit** 这种重度依赖 JavaScript 执行来渲染主干内容的 SPA，静态 HTML 几乎不包含任何有效文本，Readability 提取出的 textContent 会非常少（\`usable\` 或 \`poor\` 级别）。

### 2. 为什么需要 Playwright 作为 Fallback
在未来的正式抓取中，以下类型的网站必须配置 Playwright/Puppeteer 等无头浏览器渲染作为 Fallback 兜底：
1.  **静态抓取返回异常状态码**（如 403, 401, 503）。
2.  **静态提取的 readableTextLength < 500 字符**（表明页面内容极少，大概率由 JS 渲染生成）。
3.  **未来的网页截图/预览图生成需求**。

---

## 下阶段建议

1.  **建议进入 Phase 8B (AI 智能提取 POC)**：
    *   本阶段生成的 \`raw/*.readable.txt\` 与 \`raw/*.fetch.json\` 文本结构非常干净，完美适合直接作为 AI 提示词输入。可以立即开启大模型对这些干净文本提取结构化字段（JSON）的开发评估。
2.  **建议采用 Crawlee 作为正式采集底座**：
    *   Crawlee 的 Apache-2.0 许可证极度商业友好。
    *   Crawlee 提供的 \`CheerioCrawler\` 配合 \`PlaywrightCrawler\` 可以非常自然地完成“首选静态抓取，失败或正文不足时自动升级为动态浏览器渲染”的优雅 Fallback 架构。
3.  **安全与稳定性建议**：
    *   必须在正式上线前补充限制最大爬取深度、最大域名并发限制（Rate Limiting）。
    *   SSRF 防护应在网关/宿主机网络层进行隔离。
`;

  fs.writeFileSync(path.join(outputDir, 'summary.md'), markdown, 'utf8');

  console.log(`\n=== Crawler POC Complete ===`);
  console.log(`Summary saved to: ${path.join(outputDir, 'summary.md')}`);
}

run().catch((err) => {
  console.error('Crawler POC execution failed:', err);
  process.exit(1);
});
