'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { BrandHeader } from '@/components/BrandHeader';
import { useSession } from '@/lib/store';

export default function ReportPage() {
  const router = useRouter();
  const report = useSession((s) => s.report);
  const profile = useSession((s) => s.profile);
  const resetAll = useSession((s) => s.resetAll);

  useEffect(() => {
    if (!report) {
      const t = setTimeout(() => router.replace('/'), 1500);
      return () => clearTimeout(t);
    }
  }, [report, router]);

  if (!report) {
    return (
      <div className="step-frame">
        <BrandHeader step={4} />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="eyebrow mb-3">NO REPORT</div>
            <p className="text-md ko-tracking-tight text-ink-mid">
              보고서 이미지가 없습니다. 메인으로 이동합니다.
            </p>
          </div>
        </main>
      </div>
    );
  }

  const generatedAt = new Date(report.generatedAt).toLocaleString('ko-KR');
  const reportImageUrl = toDisplayImageUrl(report.generatedImageUrl ?? report.generatedImageBase64);

  return (
    <div className="step-frame report-viewer">
      <BrandHeader step={4} />

      <main className="report-viewer-main">
        <section className="report-viewer-toolbar">
          <div>
            <div className="eyebrow mb-3">FINAL 16:9 REPORT IMAGE</div>
            <h1 className="display-serif font-light">
              {profile.name || 'Client'}'s bespoke board
            </h1>
            <p className="ko-tracking-tight">
              모든 텍스트, 착장, 원단 디테일, 아이템 구성이 한 장의 생성 이미지 안에 포함됩니다.
            </p>
          </div>

          <div className="report-viewer-actions">
            {reportImageUrl && (
              <button
                className="btn-outline"
                onClick={() => window.open(reportImageUrl, '_blank', 'noopener,noreferrer')}
              >
                OPEN IMAGE
              </button>
            )}
            <button onClick={() => window.print()} className="btn-outline">
              PRINT
            </button>
            <button
              onClick={() => {
                resetAll();
                router.push('/');
              }}
              className="btn-solid"
            >
              NEW SESSION
            </button>
          </div>
        </section>

        <section className="report-image-stage">
          {reportImageUrl ? (
            <img
              src={reportImageUrl}
              alt="Generated 16:9 bespoke tailoring report"
              className="report-image-output"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="report-image-empty">
              <div className="display-serif italic text-2xl mb-3">No image returned</div>
              <p className="text-sm text-ink-mid ko-tracking-tight">
                이미지 생성이 실패했습니다. 분석 단계에서 다시 시도해 주세요.
              </p>
            </div>
          )}
        </section>

        <section className="report-viewer-meta">
          <span>GENERATED · {generatedAt}</span>
          <span>FORMAT · 16:9 LANDSCAPE BOARD</span>
          <span>MODEL · GPT-IMAGE-2 EDIT</span>
        </section>
      </main>
    </div>
  );
}

function toDisplayImageUrl(src: string | null) {
  if (!src || src.startsWith('data:')) {
    return src;
  }

  try {
    const url = new URL(src);
    if (url.hostname === 'atlas-img.oss-us-west-1.aliyuncs.com' || url.hostname.endsWith('.atlascloud.ai')) {
      return `/api/image-proxy?url=${encodeURIComponent(url.toString())}`;
    }
  } catch {
    return src;
  }

  return src;
}
