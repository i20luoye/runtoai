import * as dotenv from 'dotenv';
import * as path from 'path';

// Load .env from workspace root
dotenv.config({ path: path.resolve(__dirname, '../../../../../.env') });

export interface AiCallConfig {
  provider: string;
  baseUrl: string;
  apiKey: string;
  model: string;
  timeoutMs: number;
  maxInputChars: number;
}

export interface AiResponse {
  success: boolean;
  rawResponse?: string;
  durationMs: number;
  inputTokens?: number;
  outputTokens?: number;
  modelNameUsed?: string;
  error?: string;
}

export function getAiConfig(): AiCallConfig {
  return {
    provider: process.env.AI_EXTRACTION_POC_PROVIDER || 'openai-compatible',
    baseUrl:
      process.env.AI_EXTRACTION_POC_BASE_URL || 'https://api.openai.com/v1',
    apiKey: process.env.AI_EXTRACTION_POC_API_KEY || '',
    model: process.env.AI_EXTRACTION_POC_MODEL || 'gpt-4o-mini',
    timeoutMs: parseInt(
      process.env.AI_EXTRACTION_POC_TIMEOUT_MS || '60000',
      10,
    ),
    maxInputChars: parseInt(
      process.env.AI_EXTRACTION_POC_MAX_INPUT_CHARS || '30000',
      10,
    ),
  };
}

export async function callAiCompletion(
  systemPrompt: string,
  userPrompt: string,
  config: AiCallConfig,
): Promise<AiResponse> {
  const startTime = Date.now();

  if (!config.apiKey) {
    return {
      success: false,
      durationMs: Date.now() - startTime,
      error: 'API Key is missing. Please configure AI_EXTRACTION_POC_API_KEY.',
    };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), config.timeoutMs);

  try {
    const url = `${config.baseUrl.replace(/\/$/, '')}/chat/completions`;

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model: config.model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.1, // 低温度以获得更稳定的结构化输出
        response_format: { type: 'json_object' }, // 强制 JSON 输出
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    const durationMs = Date.now() - startTime;

    if (!response.ok) {
      const errorText = await response.text();
      return {
        success: false,
        durationMs,
        error: `HTTP ${response.status}: ${errorText}`,
      };
    }

    interface ChatCompletionResponse {
      choices?: Array<{
        message?: {
          content?: string;
        };
      }>;
      usage?: {
        prompt_tokens?: number;
        completion_tokens?: number;
      };
      model?: string;
    }

    const data = (await response.json()) as ChatCompletionResponse;
    const choice = data?.choices?.[0];
    const content = choice?.message?.content;
    const usage = data?.usage;

    if (!content) {
      return {
        success: false,
        durationMs,
        error: 'Empty response content from AI model.',
      };
    }

    return {
      success: true,
      rawResponse: content,
      durationMs,
      inputTokens: usage?.prompt_tokens,
      outputTokens: usage?.completion_tokens,
      modelNameUsed: data?.model || config.model,
    };
  } catch (err) {
    clearTimeout(timeoutId);
    return {
      success: false,
      durationMs: Date.now() - startTime,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}
