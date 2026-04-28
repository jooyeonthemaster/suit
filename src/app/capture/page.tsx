'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { BrandHeader } from '@/components/BrandHeader';
import { StepFooter } from '@/components/StepFooter';
import { useSession } from '@/lib/store';
import type { ShotKey } from '@/lib/types';

const SHOTS: { key: ShotKey; en: string; ko: string; guide: string }[] = [
  { key: 'front', en: 'FRONT', ko: '정면', guide: '카메라 정면을 응시하고 어깨를 정렬해 주세요.' },
  { key: 'side', en: 'SIDE', ko: '측면', guide: '몸 전체가 90도 측면이 되도록 회전해 주세요.' },
  { key: 'back', en: 'BACK', ko: '후면', guide: '카메라를 등진 상태에서 자연스럽게 서 주세요.' }
];

export default function CapturePage() {
  const router = useRouter();
  const shots = useSession((s) => s.shots);
  const setShot = useSession((s) => s.setShot);
  const clearShot = useSession((s) => s.clearShot);

  const [activeKey, setActiveKey] = useState<ShotKey>('front');
  const [streaming, setStreaming] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [captureFeedback, setCaptureFeedback] = useState<{
    key: ShotKey;
    dataUrl: string;
    stamp: number;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => {
      stopStream();
    };
  }, []);

  function stopStream() {
    setVideoReady(false);
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.srcObject = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setStreaming(false);
  }

  async function startCamera() {
    setError(null);
    setVideoReady(false);

    if (!navigator.mediaDevices?.getUserMedia) {
      setError('이 브라우저에서는 카메라를 직접 열 수 없습니다. 파일 업로드를 사용하세요.');
      return;
    }

    stopStream();

    try {
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } },
          audio: false
        });
      } catch (primaryError) {
        stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        console.warn('[capture] environment camera unavailable, fell back to default camera:', primaryError);
      }

      const video = videoRef.current;
      if (!video) {
        throw new Error('Camera preview is not ready yet.');
      }

      streamRef.current = stream;
      video.srcObject = stream;
      setStreaming(true);
      await video.play();
      if (video.videoWidth > 0 && video.videoHeight > 0) {
        setVideoReady(true);
      }
    } catch (e) {
      stopStream();
      const msg = e instanceof Error ? e.message : '카메라에 접근할 수 없습니다.';
      setError(msg + ' — 파일 업로드를 사용하세요.');
    }
  }

  function snapFromVideo() {
    if (!videoRef.current) return;
    const v = videoRef.current;
    if (!streaming || !videoReady || v.videoWidth === 0 || v.videoHeight === 0) {
      setError('카메라 영상이 아직 준비되지 않았습니다. 화면이 보이면 다시 촬영해 주세요.');
      return;
    }

    const canvas = document.createElement('canvas');
    canvas.width = v.videoWidth;
    canvas.height = v.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(v, 0, 0);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
    showCaptureFeedback(activeKey, dataUrl);
    setShot({
      key: activeKey,
      dataUrl,
      width: canvas.width,
      height: canvas.height,
      capturedAt: Date.now()
    });
    advance();
  }

  function onUpload(file: File) {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      const img = new Image();
      img.onload = () => {
        showCaptureFeedback(activeKey, dataUrl);
        setShot({
          key: activeKey,
          dataUrl,
          width: img.naturalWidth,
          height: img.naturalHeight,
          capturedAt: Date.now()
        });
        advance();
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  }

  function showCaptureFeedback(key: ShotKey, dataUrl: string) {
    const stamp = Date.now();
    setCaptureFeedback({ key, dataUrl, stamp });
    window.setTimeout(() => {
      setCaptureFeedback((current) => (current?.stamp === stamp ? null : current));
    }, 1200);
  }

  function advance() {
    const idx = SHOTS.findIndex((s) => s.key === activeKey);
    const next = SHOTS[idx + 1];
    if (next) setActiveKey(next.key);
  }

  const captured = SHOTS.filter((s) => shots[s.key]).length;
  const canContinue = !!shots.front;
  const active = SHOTS.find((s) => s.key === activeKey)!;

  return (
    <div className="step-frame">
      <BrandHeader step={1} />

      <main className="flex-1 grid grid-cols-12 gap-0">
        <section className="col-span-12 lg:col-span-8 border-r border-paper-line bg-ink relative overflow-hidden">
          <div className="absolute top-6 left-8 z-10 flex items-center gap-3 eyebrow text-paper">
            <span>{active.en}</span>
            <span className="text-ink-faint">·</span>
            <span style={{ letterSpacing: '0.18em' }}>{active.ko}</span>
          </div>

          <div className="absolute inset-0 flex items-center justify-center">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              onLoadedMetadata={() => setVideoReady(true)}
              onCanPlay={() => setVideoReady(true)}
              className={`absolute inset-0 w-full h-full object-cover transition-opacity ${
                streaming ? 'opacity-100' : 'opacity-0 pointer-events-none'
              }`}
            />
            {!streaming && shots[activeKey] ? (
              <img
                src={shots[activeKey]?.dataUrl}
                alt={active.en}
                className="w-full h-full object-cover"
              />
            ) : !streaming ? (
              <div className="text-center text-paper-warm fade-up">
                <div className="display-serif text-2xl italic mb-3 font-light">Awaiting capture</div>
                <p className="text-sm opacity-70 ko-tracking-tight">
                  카메라를 시작하거나 파일을 업로드해 주세요.
                </p>
              </div>
            ) : !videoReady ? (
              <div className="relative z-10 text-center text-paper-warm fade-up">
                <div className="display-serif text-2xl italic mb-3 font-light">Opening camera</div>
                <p className="text-sm opacity-70 ko-tracking-tight">
                  카메라 영상을 불러오는 중입니다.
                </p>
              </div>
            ) : null}
            <SilhouetteGuide shotKey={activeKey} />
            {captureFeedback && (
              <>
                <div key={`flash-${captureFeedback.stamp}`} className="capture-flash" />
                <div key={`confirm-${captureFeedback.stamp}`} className="capture-confirm">
                  <div className="capture-confirm-thumb">
                    <img src={captureFeedback.dataUrl} alt={`${captureFeedback.key} captured`} />
                  </div>
                  <div>
                    <div className="capture-confirm-kicker">FRAME SAVED</div>
                    <div className="capture-confirm-title">
                      {captureFeedback.key.toUpperCase()} CAPTURED
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-3 z-10">
            {!streaming ? (
              <>
                <button onClick={startCamera} className="btn-outline" style={{ background: 'transparent', borderColor: '#fff', color: '#fff' }}>
                  START CAMERA
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) onUpload(f);
                    e.currentTarget.value = '';
                  }}
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="btn-outline"
                  style={{ background: 'transparent', borderColor: '#fff', color: '#fff' }}
                >
                  UPLOAD FILE
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={snapFromVideo}
                  disabled={!videoReady}
                  className="btn-solid capture-button"
                  style={{ background: '#fff', color: '#000', borderColor: '#fff' }}
                >
                  {videoReady ? 'CAPTURE' : 'LOADING'}
                </button>
                <button
                  onClick={stopStream}
                  className="btn-outline"
                  style={{ background: 'transparent', borderColor: '#fff', color: '#fff' }}
                >
                  STOP
                </button>
              </>
            )}
          </div>

          {error && (
            <div className="absolute top-20 left-8 right-8 bg-paper text-ink p-4 text-sm border border-paper-line">
              {error}
            </div>
          )}
        </section>

        <section className="col-span-12 lg:col-span-4 p-10 flex flex-col">
          <div className="eyebrow mb-3">STAGE 01 · 촬영</div>
          <h2 className="display-serif text-2xl font-light leading-tight mb-2">
            Three measured frames.
          </h2>
          <p className="text-sm text-ink-mid leading-relaxed ko-tracking-tight mb-8">
            정면·측면·후면 — 3장의 사진이 패턴 분석의 기초가 됩니다. 정면 사진은 필수이며, 측면·후면은 선택 사항입니다.
          </p>

          <div className="vstack-divider flex-1">
            {SHOTS.map((s, idx) => {
              const has = !!shots[s.key];
              const isActive = s.key === activeKey;
              return (
                <div
                  key={s.key}
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    stopStream();
                    setActiveKey(s.key);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      stopStream();
                      setActiveKey(s.key);
                    }
                  }}
                  className={`w-full text-left py-5 first:pt-0 transition-colors cursor-pointer ${isActive ? '' : ''}`}
                >
                  <div className="flex items-center gap-5">
                    <div className="num-marker text-ink">{String(idx + 1).padStart(2, '0')}</div>
                    <div className="flex-1">
                      <div className="display-sans text-2xs tracking-widest uppercase text-ink-muted mb-1">
                        {s.en} · <span className="ko-tracking-tight">{s.ko}</span>
                      </div>
                      <div className="text-sm ko-tracking-tight text-ink-mid">{s.guide}</div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      {has ? (
                        <div className="flex items-center gap-2">
                          <span className="display-sans text-2xs tracking-widest uppercase text-ink">CAPTURED</span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              clearShot(s.key);
                            }}
                            className="display-sans text-2xs tracking-widest uppercase text-ink-muted hover:text-ink"
                          >
                            CLEAR
                          </button>
                        </div>
                      ) : (
                        <span className="display-sans text-2xs tracking-widest uppercase text-ink-faint">
                          {isActive ? 'ACTIVE' : 'PENDING'}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="rule-thin pt-5 mt-5 flex items-center justify-between">
            <div className="eyebrow-sans text-ink-muted">
              {captured} / {SHOTS.length} CAPTURED
            </div>
            <div className="eyebrow-sans text-ink-faint">FRONT REQUIRED</div>
          </div>
        </section>
      </main>

      <StepFooter
        backHref="/"
        nextHref="/profile"
        nextLabel="CONTINUE TO PROFILE"
        nextDisabled={!canContinue}
        meta={canContinue ? '정면 사진이 확보되었습니다.' : '정면 사진을 먼저 촬영해 주세요.'}
      />
    </div>
  );
}

function SilhouetteGuide({ shotKey }: { shotKey: ShotKey }) {
  const opacity = 0.18;
  const stroke = '#ffffff';
  return (
    <svg
      viewBox="0 0 200 400"
      className="absolute inset-0 m-auto pointer-events-none"
      style={{ width: '36%', height: '85%', opacity }}
      preserveAspectRatio="xMidYMid meet"
    >
      {shotKey === 'front' && (
        <g fill="none" stroke={stroke} strokeWidth="1.4">
          <circle cx="100" cy="42" r="22" />
          <path d="M75 64 L60 110 L55 200 L62 280 L72 380" />
          <path d="M125 64 L140 110 L145 200 L138 280 L128 380" />
          <path d="M75 64 L125 64" />
          <path d="M85 220 L115 220" />
        </g>
      )}
      {shotKey === 'side' && (
        <g fill="none" stroke={stroke} strokeWidth="1.4">
          <circle cx="115" cy="42" r="22" />
          <path d="M105 64 L92 100 L88 200 L94 280 L100 380" />
          <path d="M120 64 L130 110 L128 220 L120 300 L116 380" />
        </g>
      )}
      {shotKey === 'back' && (
        <g fill="none" stroke={stroke} strokeWidth="1.4">
          <circle cx="100" cy="42" r="22" />
          <path d="M75 64 L60 110 L55 200 L62 280 L72 380" />
          <path d="M125 64 L140 110 L145 200 L138 280 L128 380" />
          <path d="M75 64 L125 64" />
          <path d="M100 70 L100 220" />
        </g>
      )}
    </svg>
  );
}
