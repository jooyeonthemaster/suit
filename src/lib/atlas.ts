const BASE_URL = process.env.ATLASCLOUD_BASE_URL ?? 'https://api.atlascloud.ai/api/v1';
const API_KEY = process.env.ATLASCLOUD_API_KEY;
const MODEL = process.env.ATLASCLOUD_MODEL ?? 'openai/gpt-image-2/edit';

if (!API_KEY) {
  console.warn('[atlas] ATLASCLOUD_API_KEY is not set');
}

export interface GenerateImageRequest {
  prompt: string;
  images: string[];
  size?: '1024x1024' | '1024x1536' | '1536x1024' | '2048x2048' | '2048x1152' | '3840x2160' | '2160x3840';
  quality?: 'low' | 'medium' | 'high';
  inputFidelity?: 'low' | 'high';
  outputFormat?: 'jpeg' | 'png';
  enableBase64?: boolean;
}

interface AtlasCreateResponse {
  code: number;
  data: { id: string };
  message?: string;
}

interface AtlasResultResponse {
  model?: string;
  created_at?: string;
  has_nsfw_contents?: boolean[];
  id?: string;
  outputs?: string[];
  status?: string;
  urls?: Record<string, string>;
}

interface AtlasResultEnvelope {
  code: number;
  data: AtlasResultResponse & { error?: string };
  message?: string;
}

function authHeaders(): HeadersInit {
  return {
    Authorization: `Bearer ${API_KEY}`,
    'Content-Type': 'application/json'
  };
}

function normalizeBase64Image(image: unknown, index: number): string {
  if (typeof image !== 'string') {
    throw new Error(`images[${index}] must be a base64 string`);
  }

  const value = image.trim();
  if (!value) {
    throw new Error(`images[${index}] is empty`);
  }

  let payload = value;
  if (value.startsWith('data:')) {
    const commaIndex = value.indexOf(',');
    const metadata = commaIndex >= 0 ? value.slice(0, commaIndex).toLowerCase() : '';
    if (commaIndex < 0 || !metadata.includes(';base64')) {
      throw new Error(`images[${index}] must be a base64 image data URL or raw base64 string`);
    }
    payload = value.slice(commaIndex + 1);
  }

  payload = payload.replace(/\s/g, '');
  if (!payload || payload.length % 4 === 1 || !/^[A-Za-z0-9+/]+={0,2}$/.test(payload)) {
    throw new Error(`images[${index}] is not valid base64 image data`);
  }

  return payload;
}

async function startGeneration(req: GenerateImageRequest): Promise<string> {
  const images = req.images.map((image, index) => normalizeBase64Image(image, index));
  const body = {
    model: MODEL,
    prompt: req.prompt,
    images,
    size: req.size ?? '1024x1536',
    quality: req.quality ?? 'high',
    input_fidelity: req.inputFidelity ?? 'high',
    output_format: req.outputFormat ?? 'png',
    enable_sync_mode: false,
    enable_base64_output: req.enableBase64 ?? false
  };

  const res = await fetch(`${BASE_URL}/model/generateImage`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(body),
    cache: 'no-store'
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Atlas generateImage failed (${res.status}): ${text}`);
  }

  const json = (await res.json()) as AtlasCreateResponse;
  if (!json?.data?.id) {
    throw new Error(`Atlas response missing prediction id: ${JSON.stringify(json)}`);
  }
  return json.data.id;
}

async function pollResult(id: string, opts: { timeoutMs: number; intervalMs: number }): Promise<AtlasResultResponse> {
  const start = Date.now();
  while (Date.now() - start < opts.timeoutMs) {
    const res = await fetch(`${BASE_URL}/model/result/${id}`, {
      method: 'GET',
      headers: authHeaders(),
      cache: 'no-store'
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Atlas result poll failed (${res.status}): ${text}`);
    }
    const env = (await res.json()) as AtlasResultEnvelope;
    const data = env.data;
    const status = (data?.status ?? '').toLowerCase();

    if (status === 'completed' || status === 'succeeded') {
      return data;
    }
    if (status === 'failed') {
      const reason = data?.error || env.message || 'unknown reason';
      throw new Error(`Atlas generation failed (code ${env.code}): ${reason}`);
    }
    await new Promise((r) => setTimeout(r, opts.intervalMs));
  }
  throw new Error(`Atlas generation timed out after ${opts.timeoutMs}ms`);
}

export async function generateImage(req: GenerateImageRequest): Promise<{
  outputs: string[];
  predictionId: string;
}> {
  const id = await startGeneration(req);
  const result = await pollResult(id, { timeoutMs: 250_000, intervalMs: 3000 });
  return { outputs: result.outputs ?? [], predictionId: id };
}
