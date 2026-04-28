'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { BrandHeader } from '@/components/BrandHeader';
import { useSession } from '@/lib/store';
import { buildAnalysisReport, buildPrompt } from '@/lib/report-builder';

type Phase = 'idle' | 'preparing' | 'analyzing' | 'generating' | 'composing' | 'done' | 'error';

const STAGES: { phase: Phase; en: string; ko: string }[] = [
  { phase: 'preparing', en: 'PREPARING SOURCE FRAMES', ko: '입력 프레임 정합' },
  { phase: 'analyzing', en: 'BODY · ARCHETYPE ANALYSIS', ko: '체형 아키타입 분석' },
  { phase: 'generating', en: 'GPT-IMAGE-2 · BESPOKE RENDER', ko: '비스포크 렌더링' },
  { phase: 'composing', en: 'COMPOSING REPORT', ko: '보고서 합성' }
];

export default function AnalyzePage() {
  const router = useRouter();
  const profile = useSession((s) => s.profile);
  const shots = useSession((s) => s.shots);
  const setReport = useSession((s) => s.setReport);

  const [phase, setPhase] = useState<Phase>('idle');
  const [stageIdx, setStageIdx] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const startedRef = useRef(false);

  useEffect(() => {
    if (startedRef.current) return;
    if (!shots.front) {
      setError('정면 사진이 없습니다. 촬영 단계로 돌아가 주세요.');
      setPhase('error');
      return;
    }
    if (!profile.name || !profile.heightCm || !profile.weightKg || !profile.occasion) {
      setError('필수 프로필 항목이 누락되었습니다.');
      setPhase('error');
      return;
    }
    startedRef.current = true;
    runAnalysis();
  }, []);

  async function runAnalysis() {
    try {
      setPhase('preparing');
      setStageIdx(0);
      await delay(700);

      setPhase('analyzing');
      setStageIdx(1);
      await delay(900);

      setPhase('generating');
      setStageIdx(2);

      const prompt = buildPrompt(profile);
      const sourceImages = [shots.front?.dataUrl, shots.side?.dataUrl, shots.back?.dataUrl]
        .filter((x): x is string => typeof x === 'string')
        .slice(0, 3);

      const res = await fetch('/api/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          images: sourceImages,
          size: '1024x1536',
          quality: 'high',
          inputFidelity: 'high',
          outputFormat: 'png',
          enableBase64: false
        })
      });

      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error ?? `API ${res.status}`);
      }
      const generatedUrl: string | null = data.outputs?.[0] ?? null;

      setPhase('composing');
      setStageIdx(3);
      await delay(700);

      const report = buildAnalysisReport({
        profile,
        generatedImageUrl: generatedUrl,
        generatedImageBase64: null,
        promptUsed: prompt
      });
      setReport(report);

      setPhase('done');
      setTimeout(() => router.push('/report'), 600);
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'unknown error';
      setError(msg);
      setPhase('error');
    }
  }

  return (
    <div className="step-frame">
      <BrandHeader step={3} />

      <main className="flex-1 grid grid-cols-12 gap-0">
        <section className="col-span-12 lg:col-span-7 border-r border-paper-line bg-ink text-paper relative overflow-hidden">
          <div className="absolute inset-0 grain" />
          <div className="relative h-full flex flex-col justify-center px-14 py-16">
            <div className="eyebrow text-paper mb-6">STAGE 03 · 분석 진행 중</div>
            <h2 className="display-serif text-3xl font-light leading-tight mb-3">
              The system is reading<br />
              <span className="italic">your form.</span>
            </h2>
            <p className="text-sm text-paper opacity-70 ko-tracking-tight max-w-md">
              GPT-Image-2 모델이 입력된 사진과 프로필을 기반으로 비스포크 룩을 생성합니다.
              평균 60–120초 소요됩니다.
            </p>

            <div className="mt-12 vstack-divider border-paper-line/30">
              {STAGES.map((s, i) => {
                const isActive = i === stageIdx && phase !== 'done';
                const isPast = i < stageIdx || phase === 'done';
                return (
                  <div
                    key={s.phase}
                    className="grid grid-cols-12 gap-4 py-5 first:pt-0 items-center"
                    style={{ borderColor: 'rgba(255,255,255,0.18)' }}
                  >
                    <div className="col-span-1 num-marker text-paper opacity-90">
                      {String(i + 1).padStart(2, '0')}
                    </div>
                    <div className="col-span-7">
                      <div className="display-sans text-2xs tracking-widest uppercase opacity-80">
                        {s.en}
                      </div>
                      <div className="text-sm ko-tracking-tight opacity-90">{s.ko}</div>
                    </div>
                    <div className="col-span-4 text-right">
                      {isPast && (
                        <span className="display-sans text-2xs tracking-widest uppercase">DONE ✓</span>
                      )}
                      {isActive && (
                        <span className="display-sans text-2xs tracking-widest uppercase animate-pulse">
                          IN PROGRESS
                        </span>
                      )}
                      {!isPast && !isActive && (
                        <span className="display-sans text-2xs tracking-widest uppercase opacity-50">
                          PENDING
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="col-span-12 lg:col-span-5 p-10 lg:p-14 flex flex-col">
          <div className="eyebrow mb-3">SESSION SUMMARY · 세션 요약</div>
          <div className="rule-ink mb-6" />

          <div className="vstack-divider mb-auto">
            {[
              ['CLIENT', profile.name || '—'],
              ['AGE', profile.age ? `${profile.age}` : '—'],
              ['OCCUPATION', profile.occupation || '—'],
              ['HEIGHT / WEIGHT', `${profile.heightCm ?? '—'} cm · ${profile.weightKg ?? '—'} kg`],
              ['OCCASION', profile.occasion ?? '—'],
              ['FABRIC', profile.fabric ?? 'AUTO-RECOMMEND'],
              ['LAPEL · SILHOUETTE', `${profile.lapel ?? 'AUTO'} · ${profile.silhouette ?? 'AUTO'}`],
              ['COLOR MOOD', profile.colorMood ?? 'AUTO']
            ].map(([k, v]) => (
              <div key={k as string} className="grid grid-cols-12 gap-4 py-3 first:pt-0">
                <div className="col-span-5 display-sans text-2xs tracking-widest uppercase text-ink-muted">
                  {k}
                </div>
                <div className="col-span-7 text-sm text-ink ko-tracking-tight uppercase">
                  {String(v)}
                </div>
              </div>
            ))}
          </div>

          {phase === 'error' && (
            <div className="border border-ink p-5 mt-8">
              <div className="eyebrow mb-2">RUN FAILED · 오류</div>
              <p className="text-sm text-ink-mid mb-4 ko-tracking-tight break-all">{error}</p>
              <div className="flex gap-2">
                <button
                  className="btn-outline"
                  onClick={() => {
                    setError(null);
                    startedRef.current = false;
                    setPhase('idle');
                    setStageIdx(0);
                    setTimeout(() => {
                      startedRef.current = true;
                      runAnalysis();
                    }, 50);
                  }}
                >
                  RETRY
                </button>
                <button className="btn-outline" onClick={() => router.push('/profile')}>
                  EDIT PROFILE
                </button>
              </div>
            </div>
          )}

          {phase === 'done' && (
            <div className="border border-ink p-5 mt-8 fade-up">
              <div className="eyebrow mb-2">COMPLETED · 완료</div>
              <p className="text-sm text-ink-mid ko-tracking-tight">
                보고서 페이지로 이동합니다…
              </p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

function delay(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}
