import { createHash } from 'crypto';
import { getCacheClient } from '../config/redis';
import { env } from '../config/env';

const CACHE_TTL = 60 * 60; // 1 hour

class PromptService {
  private cacheKey(prompt: string, type: string) {
    const hash = createHash('md5').update(`${type}:${prompt}`).digest('hex');
    return `prompt:enhanced:${hash}`;
  }

  async enhance(prompt: string, type: 'image' | 'text'): Promise<string> {
    const cache = getCacheClient();
    const key = this.cacheKey(prompt, type);

    const cached = await cache.get(key);
    if (cached) return cached;

    const systemPrompt = type === 'image'
      ? 'You are an expert prompt engineer for AI image generation. Enhance the given prompt to be more detailed, vivid, and specific. Add artistic style, lighting, and composition details. Return only the enhanced prompt, no explanation.'
      : 'You are an expert prompt engineer for AI text generation. Enhance the given prompt to be clearer, more specific, and better structured. Return only the enhanced prompt, no explanation.';

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (env.POLLINATIONS_API_KEY) {
      headers['Authorization'] = `Bearer ${env.POLLINATIONS_API_KEY}`;
    }

    const response = await fetch('https://gen.pollinations.ai/v1/chat/completions', {
      method: 'POST',
      headers,
      signal: AbortSignal.timeout(30000),
      body: JSON.stringify({
        model: 'gemini-fast',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: prompt },
        ],
        temperature: 0.7,
        max_tokens: 512,
      }),
    });

    if (!response.ok) {
      throw new Error(`Prompt enhancement failed: HTTP ${response.status}`);
    }

    const data = await response.json() as any;
    const enhanced = data.choices?.[0]?.message?.content?.trim();

    if (!enhanced) {
      throw new Error('Empty response from enhancement API');
    }

    await cache.setex(key, CACHE_TTL, enhanced);
    return enhanced;
  }
}

export const promptService = new PromptService();
