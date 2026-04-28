import { NextRequest, NextResponse } from 'next/server';
import { generateImage } from '@/lib/atlas';

export const runtime = 'nodejs';
export const maxDuration = 300;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { prompt, images, size, quality, inputFidelity, outputFormat, enableBase64 } = body ?? {};

    if (typeof prompt !== 'string' || prompt.length < 10) {
      return NextResponse.json({ error: 'prompt is required (min 10 chars)' }, { status: 400 });
    }
    if (!Array.isArray(images) || images.length === 0) {
      return NextResponse.json({ error: 'images[] is required (min 1)' }, { status: 400 });
    }
    if (images.length > 10) {
      return NextResponse.json({ error: 'images[] max 10' }, { status: 400 });
    }

    const result = await generateImage({
      prompt,
      images,
      size,
      quality,
      inputFidelity,
      outputFormat,
      enableBase64
    });

    return NextResponse.json({
      ok: true,
      predictionId: result.predictionId,
      outputs: result.outputs.map(toDisplayImageUrl),
      rawOutputs: result.outputs
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'unknown error';
    const status = /^images\[\d+\]/.test(message) ? 400 : 500;
    console.error('[/api/generate-image] error:', message);
    return NextResponse.json({ ok: false, error: message }, { status });
  }
}

function toDisplayImageUrl(output: string) {
  if (output.startsWith('data:')) {
    return output;
  }

  try {
    const url = new URL(output);
    if (url.hostname === 'atlas-img.oss-us-west-1.aliyuncs.com' || url.hostname.endsWith('.atlascloud.ai')) {
      return `/api/image-proxy?url=${encodeURIComponent(url.toString())}`;
    }
  } catch {
    return output;
  }

  return output;
}
