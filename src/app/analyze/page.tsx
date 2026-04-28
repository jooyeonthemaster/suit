'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { BrandHeader } from '@/components/BrandHeader';
import { useSession } from '@/lib/store';
import { buildAnalysisReport, buildPrompt } from '@/lib/report-builder';
import type { ShotKey } from '@/lib/types';

type Phase = 'idle' | 'preparing' | 'analyzing' | 'generating' | 'composing' | 'done' | 'error';

const STAGES: { phase: Phase; label: string; detail: string }[] = [
  {
    phase: 'preparing',
    label: '사진 정리',
    detail: '촬영된 프레임을 확인하고 보고서 생성에 맞게 정렬합니다.'
  },
  {
    phase: 'analyzing',
    label: '프로필 분석',
    detail: '체형 정보, 착용 목적, 원단과 컬러 선택을 하나의 방향으로 정리합니다.'
  },
  {
    phase: 'generating',
    label: '보고서 생성',
    detail: '16:9 비율의 단일 이미지 보고서를 생성하고 있습니다.'
  },
  {
    phase: 'composing',
    label: '마감 처리',
    detail: '완성 이미지를 세션에 저장하고 보고서 화면을 준비합니다.'
  }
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
      setError('필수 프로필 항목이 비어 있습니다.');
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
          size: '2048x1152',
          quality: 'high',
          inputFidelity: 'high',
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

  const activeStage = STAGES[stageIdx] ?? STAGES[0];
  const progress = phase === 'done' ? 100 : phase === 'error' ? Math.max(stageIdx * 25, 12) : (stageIdx + 1) * 25;
  const capturedCount = (['front', 'side', 'back'] as ShotKey[]).filter((key) => shots[key]).length;

  return (
    <div className="step-frame">
      <BrandHeader step={3} />

      <main className="analysis-minimal">
        <section className="analysis-minimal-card">
          <div className="analysis-minimal-topline">
            <span>STAGE 03</span>
            <span>{capturedCount} / 3 FRAMES</span>
          </div>

          <div className="analysis-minimal-heading">
            <div className="eyebrow mb-4">GENERATING REPORT</div>
            <h1 className="display-serif font-light">
              보고서 이미지를<br />
              생성하고 있습니다.
            </h1>
            <p>{activeStage.detail}</p>
          </div>

          <div className="analysis-minimal-progress" aria-label="analysis progress">
            <div>
              <span style={{ width: `${progress}%` }} />
            </div>
            <strong>{progress}%</strong>
          </div>

          <div className="analysis-minimal-steps">
            {STAGES.map((stage, index) => {
              const isActive = index === stageIdx && phase !== 'done' && phase !== 'error';
              const isDone = index < stageIdx || phase === 'done';
              return (
                <div key={stage.phase} data-active={isActive} data-done={isDone}>
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  <strong>{stage.label}</strong>
                </div>
              );
            })}
          </div>

          <div className="analysis-minimal-note">
            GPT-Image-2가 16:9 보고서 이미지를 생성 중입니다. 네트워크 상태에 따라 1분 이상 걸릴 수 있습니다.
          </div>

          {phase === 'error' && (
            <div className="analysis-minimal-error">
              <div className="eyebrow mb-2">RUN FAILED</div>
              <p>{error}</p>
              <div className="flex gap-2">
                <button
                  className="btn-outline"
                  onClick={() => {
                    setError(null);
                    startedRef.current = true;
                    runAnalysis();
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
        </section>
      </main>
    </div>
  );
}

function delay(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}
