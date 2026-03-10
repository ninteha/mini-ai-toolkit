import { GenerationProvider } from '../provider.interface';
import { env } from '../../config/env';

export class PollinationsImageProvider implements GenerationProvider {
  private baseUrl = 'https://gen.pollinations.ai/image';

  async generate(prompt: string, parameters?: Record<string, any>): Promise<string> {
    const width = parameters?.width ?? 1024;
    const height = parameters?.height ?? 1024;
    const model = parameters?.model ?? 'flux';
    const seed = parameters?.seed ?? Math.floor(Math.random() * 1000000);

    let fullPrompt = prompt;
    if (parameters?.style) {
      fullPrompt = `${prompt}, ${parameters.style} style`;
    }

    const encodedPrompt = encodeURIComponent(fullPrompt);

    const params = new URLSearchParams({
      width: String(width),
      height: String(height),
      model,
      seed: String(seed),
      nologo: 'true',
    });

    if (env.POLLINATIONS_API_KEY) {
      params.set('key', env.POLLINATIONS_API_KEY);
    }

    const fetchUrl = `${this.baseUrl}/${encodedPrompt}?${params.toString()}`;

    console.log(`[Pollinations] Fetching image (model: ${model}, ${width}x${height})`);

    const response = await fetch(fetchUrl, {
      method: 'GET',
      signal: AbortSignal.timeout(60000), // 1 min timeout
    });

    const contentType = response.headers.get('content-type') || '';

    if (response.ok && contentType.startsWith('image/')) {
      // Return a public URL without the API key
      const publicParams = new URLSearchParams({
        width: String(width),
        height: String(height),
        model,
        seed: String(seed),
        nologo: 'true',
      });
      const publicUrl = `${this.baseUrl}/${encodedPrompt}?${publicParams.toString()}`;
      console.log(`[Pollinations] Image generated successfully`);
      return publicUrl;
    }

    const body = await response.text().catch(() => '');
    throw new Error(`Image generation failed: HTTP ${response.status} - ${body.slice(0, 200)}`);
  }
}
