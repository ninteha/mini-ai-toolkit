import { GenerationProvider } from '../provider.interface';
import { env } from '../../config/env';

export class PollinationsTextProvider implements GenerationProvider {
  private baseUrl = 'https://gen.pollinations.ai/v1/chat/completions';

  async generate(prompt: string, parameters?: Record<string, any>): Promise<string> {
    const model = 'gemini-fast';
    const temperature = parameters?.temperature ?? 0.7;
    const maxTokens = parameters?.maxTokens ?? 1024;

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (env.POLLINATIONS_API_KEY) {
      headers['Authorization'] = `Bearer ${env.POLLINATIONS_API_KEY}`;
    }

    const response = await fetch(this.baseUrl, {
      method: 'POST',
      headers,
      signal: AbortSignal.timeout(60000),
      body: JSON.stringify({
        model,
        messages: [
          {
            role: 'system',
            content: 'You are a helpful creative assistant. Generate content based on the user prompt. Be creative, detailed, and engaging.',
          },
          { role: 'user', content: prompt },
        ],
        temperature,
        max_tokens: maxTokens,
      }),
    });

    if (!response.ok) {
      const body = await response.text().catch(() => '');
      throw new Error(`Text generation failed: HTTP ${response.status} - ${body.slice(0, 200)}`);
    }

    const data = await response.json() as any;
    const text = data.choices?.[0]?.message?.content;

    if (!text || text.trim().length === 0) {
      throw new Error('Empty response from text generation API');
    }

    return text.trim();
  }
}
