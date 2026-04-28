'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { BrandHeader } from '@/components/BrandHeader';
import { useSession } from '@/lib/store';
import { buildAnalysisReport, buildPrompt } from '@/lib/report-builder';
import type { ShotKey } from '@/lib/types';

type Phase = 'idle' | 'preparing' | 'analyzing' | 'generating' | 'composing' | 'done' | 'error';

const STAGES: { phase: Phase; en: string; ko: string; detail: string }[] = [
  {
    phase: 'preparing',
    en: 'CALIBRATING FRAMES',
    ko: '촬영본 정렬',
    detail: '정면, 측면, 후면 프레임을 보고서 보드 기준으로 정렬합니다.'
  },
  {
    phase: 'analyzing',
    en: 'TAILORING INTELLIGENCE',
    ko: '체형 및 스타일 분석',
    detail: '체형, 목적, 원단, 색감, 실루엣을 하나의 테일러링 방향으로 묶습니다.'
  },
  {
    phase: 'generating',
    en: 'GENERATING 16:9 REPORT',
    ko: '16:9 이미지 보고서 생성',
    detail: '인물 착장, 원단 디테일, 아이템 구성, 텍스트 레이아웃을 한 장의 이미지로 생성합니다.'
  },
  {
    phase: 'composing',
    en: 'FINISHING PRESENTATION',
    ko: '프레젠테이션 마감',
    detail: '완성 이미지를 보고서 뷰어에 배치하고 세션을 저장합니다.'
  }
];

const SHOT_LABELS: Record<ShotKey, string> = {
  front: 'FRONT',
  side: 'SIDE',
  back: 'BACK'
};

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
  const capturedKeys = (['front', 'side', 'back'] as ShotKey[]).filter((key) => shots[key]);

  return (
    <div className="step-frame">
      <BrandHeader step={3} />

      <main className="analysis-workbench">
        <section className="analysis-preview">
          <div className="analysis-grain" />
          <div className="analysis-scan" />

          <div className="analysis-copy">
            <div className="eyebrow text-paper mb-5">STAGE 03 · REPORT GENERATION</div>
            <h2 className="display-serif font-light leading-tight">
              Building a full-board<br />
              <span className="italic">tailoring report.</span>
            </h2>
            <p className="ko-tracking-tight">
              텍스트와 이미지를 따로 붙이는 방식이 아니라, 고객 착장·원단·아이템·분석표가 들어간
              16:9 보고서 이미지 한 장을 생성합니다.
            </p>
          </div>

          <div className="analysis-board" aria-hidden="true">
            <div className="analysis-board-header">
              <span>BESPOKE SUIT REPORT</span>
              <span>{String(stageIdx + 1).padStart(2, '0')} / 04</span>
            </div>
            <div className="analysis-board-grid">
              <div className="analysis-board-hero">
                <div className="analysis-silhouette" />
              </div>
              <div className="analysis-board-stack">
                <div />
                <div />
                <div />
              </div>
              <div className="analysis-board-table">
                {Array.from({ length: 6 }).map((_, i) => (
                  <span key={i} />
                ))}
              </div>
              <div className="analysis-board-swatches">
                <span />
                <span />
                <span />
                <span />
              </div>
            </div>
          </div>
        </section>

        <aside className="analysis-panel">
          <div>
            <div className="eyebrow mb-3">ACTIVE PROCESS</div>
            <div className="analysis-active-stage">
              <span>{activeStage.en}</span>
              <strong>{activeStage.ko}</strong>
              <p>{activeStage.detail}</p>
            </div>
            <div className="analysis-progress-track" aria-label="analysis progress">
              <span style={{ width: `${progress}%` }} />
            </div>
          </div>

          <div className="analysis-frame-strip">
            {(['front', 'side', 'back'] as ShotKey[]).map((key) => (
              <div key={key} className="analysis-frame">
                {shots[key] ? (
                  <img src={shots[key]?.dataUrl} alt={`${SHOT_LABELS[key]} source`} />
                ) : (
                  <span>N/A</span>
                )}
                <em>{SHOT_LABELS[key]}</em>
              </div>
            ))}
          </div>

          <div className="analysis-stage-list">
            {STAGES.map((stage, index) => {
              const isActive = index === stageIdx && phase !== 'done' && phase !== 'error';
              const isDone = index < stageIdx || phase === 'done';
              return (
                <div key={stage.phase} data-active={isActive} data-done={isDone}>
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  <div>
                    <strong>{stage.en}</strong>
                    <p>{stage.ko}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="analysis-session">
            <div>
              <span>CLIENT</span>
              <strong>{profile.name || 'CLIENT'}</strong>
            </div>
            <div>
              <span>FRAMES</span>
              <strong>{capturedKeys.length} / 3</strong>
            </div>
            <div>
              <span>OUTPUT</span>
              <strong>16:9 IMAGE</strong>
            </div>
          </div>

          {phase === 'error' && (
            <div className="analysis-error">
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
        </aside>
      </main>
    </div>
  );
}

function delay(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}
