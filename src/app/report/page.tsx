'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { BrandHeader } from '@/components/BrandHeader';
import { useSession } from '@/lib/store';

export default function ReportPage() {
  const router = useRouter();
  const report = useSession((s) => s.report);
  const profile = useSession((s) => s.profile);
  const shots = useSession((s) => s.shots);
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
              보고서 데이터가 없습니다. 메인으로 이동합니다…
            </p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="step-frame">
      <BrandHeader step={4} />

      <main className="flex-1">
        <section className="border-b border-paper-line px-10 lg:px-14 pt-12 pb-10">
          <div className="grid grid-cols-12 gap-10 items-end">
            <div className="col-span-12 lg:col-span-7 fade-up">
              <div className="eyebrow mb-4">
                BESPOKE ANALYSIS REPORT
                <span className="mx-3 text-ink-faint">·</span>
                <span style={{ letterSpacing: '0.18em' }}>분석 보고서</span>
              </div>
              <h1 className="display-serif text-4xl font-light leading-tight mb-3">
                {profile.name || 'Client'},<br />
                <span className="italic">{report.styleProposal.headline}</span>
              </h1>
              <p className="text-md ko-tracking-tight text-ink-mid leading-relaxed max-w-xl">
                {report.styleProposal.rationale}
              </p>
            </div>

            <div className="col-span-12 lg:col-span-5">
              <div className="vstack-divider">
                {[
                  ['ARCHETYPE', `${report.bodyAnalysis.archetype} · ${report.bodyAnalysis.archetypeKo}`],
                  ['LEAD TIME', `${report.fittingPlan.estimatedLeadTimeDays} days`],
                  ['GENERATED AT', new Date(report.generatedAt).toLocaleString('ko-KR')]
                ].map(([k, v]) => (
                  <div key={k} className="grid grid-cols-12 gap-4 py-3 first:pt-0">
                    <div className="col-span-5 display-sans text-2xs tracking-widest uppercase text-ink-muted">
                      {k}
                    </div>
                    <div className="col-span-7 text-sm text-ink ko-tracking-tight uppercase">{v}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-12 gap-0 border-b border-paper-line">
          <div className="col-span-12 lg:col-span-7 border-r border-paper-line bg-paper-cool relative" style={{ minHeight: 540 }}>
            <div className="absolute top-6 left-8 eyebrow text-ink z-10">
              GPT-IMAGE-2 · BESPOKE RENDER
            </div>
            {report.generatedImageUrl ? (
              <img
                src={report.generatedImageUrl}
                alt="Generated bespoke render"
                className="w-full h-full object-contain"
                style={{ maxHeight: 720 }}
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <div className="display-serif italic text-2xl mb-3">No image returned</div>
                  <p className="text-sm text-ink-mid ko-tracking-tight">
                    이미지 생성에 실패했습니다. 분석 단계에서 재시도해 주세요.
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="col-span-12 lg:col-span-5 p-10 lg:p-12">
            <div className="eyebrow mb-4">SOURCE FRAMES · 입력 사진</div>
            <div className="rule-ink mb-5" />
            <div className="grid grid-cols-3 gap-3 mb-10">
              {(['front', 'side', 'back'] as const).map((k) => (
                <div key={k} className="bg-paper-cool aspect-[3/4] flex items-center justify-center overflow-hidden">
                  {shots[k] ? (
                    <img src={shots[k]?.dataUrl} alt={k} className="w-full h-full object-cover" />
                  ) : (
                    <span className="display-sans text-2xs tracking-widest uppercase text-ink-faint">N/A</span>
                  )}
                </div>
              ))}
            </div>

            <div className="eyebrow mb-4">PROPOSAL · 제안</div>
            <div className="rule-ink mb-4" />
            <dl className="vstack-divider">
              {[
                ['FABRIC', report.styleProposal.fabricRecommendation],
                ['LAPEL', report.styleProposal.lapelRecommendation],
                ['SILHOUETTE', report.styleProposal.silhouetteRecommendation],
                ['COLOR', report.styleProposal.colorRecommendation]
              ].map(([k, v]) => (
                <div key={k} className="grid grid-cols-12 gap-3 py-3 first:pt-0">
                  <dt className="col-span-4 display-sans text-2xs tracking-widest uppercase text-ink-muted">
                    {k}
                  </dt>
                  <dd className="col-span-8 text-sm ko-tracking-tight">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className="grid grid-cols-12 gap-0 border-b border-paper-line">
          <div className="col-span-12 lg:col-span-6 border-r border-paper-line p-10 lg:p-12">
            <div className="eyebrow mb-4">BODY ANALYSIS · 체형 분석</div>
            <div className="rule-ink mb-6" />
            <div className="display-serif italic text-2xl font-light mb-6 leading-tight">
              {report.bodyAnalysis.archetypeKo}
              <span className="text-ink-faint"> · </span>
              <span className="text-md not-italic display-sans tracking-widest uppercase text-ink-mid">
                {report.bodyAnalysis.archetype}
              </span>
            </div>

            <div className="display-sans text-2xs tracking-widest uppercase text-ink-muted mb-3">
              PROPORTION NOTES · 비율 노트
            </div>
            <ul className="vstack-divider mb-8">
              {report.bodyAnalysis.proportionNotes.map((n, i) => (
                <li key={i} className="grid grid-cols-12 gap-3 py-3 first:pt-0">
                  <span className="col-span-1 num-marker text-md">{String(i + 1).padStart(2, '0')}</span>
                  <span className="col-span-11 text-sm ko-tracking-tight text-ink-mid">{n}</span>
                </li>
              ))}
            </ul>

            <div className="display-sans text-2xs tracking-widest uppercase text-ink-muted mb-3">
              CORRECTION POINTS · 보정 포인트
            </div>
            <ul className="vstack-divider">
              {report.bodyAnalysis.correctionPoints.map((n, i) => (
                <li key={i} className="grid grid-cols-12 gap-3 py-3 first:pt-0">
                  <span className="col-span-1 num-marker text-md">{String(i + 1).padStart(2, '0')}</span>
                  <span className="col-span-11 text-sm ko-tracking-tight text-ink-mid">{n}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="col-span-12 lg:col-span-6 p-10 lg:p-12 bg-paper-warm">
            <div className="eyebrow mb-4">DETAIL SPEC · 디테일 사양</div>
            <div className="rule-ink mb-6" />
            <ul className="vstack-divider mb-10">
              {report.styleProposal.detailRecommendations.map((d, i) => (
                <li key={i} className="grid grid-cols-12 gap-3 py-3 first:pt-0">
                  <span className="col-span-1 display-serif italic text-md">·</span>
                  <span className="col-span-11 text-sm ko-tracking-tight text-ink-mid">{d}</span>
                </li>
              ))}
            </ul>

            <div className="eyebrow mb-4">FITTING PLAN · 가봉 계획</div>
            <div className="rule-ink mb-6" />
            <ul className="vstack-divider">
              {report.fittingPlan.sessions.map((s, i) => (
                <li key={i} className="grid grid-cols-12 gap-3 py-4 first:pt-0">
                  <span className="col-span-1 num-marker text-md">{String(i + 1).padStart(2, '0')}</span>
                  <div className="col-span-11">
                    <div className="display-serif italic text-md mb-1">{s.label}</div>
                    <div className="text-sm ko-tracking-tight text-ink-mid">{s.focus}</div>
                  </div>
                </li>
              ))}
            </ul>

            <div className="rule-thin mt-8 pt-5 grid grid-cols-12 gap-3">
              <div className="col-span-5 display-sans text-2xs tracking-widest uppercase text-ink-muted">
                ESTIMATED LEAD TIME
              </div>
              <div className="col-span-7 display-serif italic text-2xl">
                {report.fittingPlan.estimatedLeadTimeDays} days
              </div>
            </div>
          </div>
        </section>

        <section className="px-10 lg:px-14 py-10">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <div className="eyebrow mb-2">SESSION CLOSE · 세션 종료</div>
              <p className="text-sm text-ink-mid ko-tracking-tight max-w-xl leading-relaxed">
                보고서를 인쇄하거나, 새로운 고객 세션을 시작하세요. 모든 데이터는 매장 내 세션 저장소에 보존됩니다.
              </p>
            </div>
            <div className="flex gap-3">
              <button onClick={() => window.print()} className="btn-outline">PRINT</button>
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
          </div>
        </section>
      </main>
    </div>
  );
}
