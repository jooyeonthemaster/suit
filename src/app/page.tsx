'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect } from 'react';
import { BrandHeader } from '@/components/BrandHeader';
import { AtelierConstellation } from '@/components/landing/AtelierConstellation';

const PROCESS = [
  {
    num: '01',
    en: 'CAPTURE',
    ko: '촬영',
    title: '세 장의 프레임으로 체형의 기준선을 잡습니다.',
    body:
      '정면, 측면, 후면 사진을 매장 세션 안에서 정렬합니다. 어깨 기울기, 골반 균형, 등 라인을 패턴 언어로 변환할 수 있도록 원본 데이터를 정돈합니다.',
    asset: '/landing/capture-analysis.png',
    meta: '3 source frames'
  },
  {
    num: '02',
    en: 'PROFILE',
    ko: '프로필',
    title: '목적, 직업, 취향을 하나의 브리프로 묶습니다.',
    body:
      '비즈니스, 예식, 데일리 포멀처럼 착용 맥락을 먼저 확정하고 선호 원단, 라펠, 실루엣을 함께 기록해 제안의 방향을 좁힙니다.',
    asset: '/landing/fabric-intelligence.png',
    meta: 'occasion first'
  },
  {
    num: '03',
    en: 'ANALYZE',
    ko: '분석',
    title: 'AI가 체형 아키타입과 보정 포인트를 추출합니다.',
    body:
      '촬영 프레임과 프로필을 기반으로 체형 아키타입, 비율 노트, 패턴 보정 포인트를 계산하고 원단과 실루엣 후보를 추천합니다.',
    asset: '/landing/atelier-hero.png',
    meta: 'body intelligence'
  },
  {
    num: '04',
    en: 'REPORT',
    ko: '보고서',
    title: '고객에게 보여줄 수 있는 비스포크 제안서를 완성합니다.',
    body:
      'GPT-Image 기반 렌더와 스타일 근거, 가봉 계획, 디테일 스펙을 한 화면에 구성해 상담의 마지막 순간까지 일관된 언어를 제공합니다.',
    asset: '/landing/report-preview.png',
    meta: 'proposal ready'
  }
] as const;

const SIGNALS = [
  ['20년', '직영 공정 노하우'],
  ['4단계', '촬영부터 보고서까지'],
  ['100+', '원단 및 디테일 후보'],
  ['1세션', '고객 상담용 통합 플로우']
] as const;

const INTELLIGENCE = [
  {
    k: '체형 기준선',
    v: '어깨선, 허리선, 골반 균형, 등판 흐름을 촬영 프레임에서 상담자가 읽기 쉬운 보정 언어로 정리합니다.'
  },
  {
    k: '패턴 보정',
    v: '드롭, 라펠 밸런스, 버튼 포지션, 재킷 기장처럼 실제 제작에 연결되는 변수 중심으로 제안합니다.'
  },
  {
    k: '원단 매칭',
    v: '목적과 체형에 따라 울, 플란넬, 모헤어, 캐시미어 블렌드의 밀도와 광택감을 추천합니다.'
  },
  {
    k: '제안서 자동화',
    v: '분석 근거와 렌더 이미지를 한 보고서에 배치해 고객에게 즉시 설명 가능한 상담 자료를 만듭니다.'
  }
] as const;

const FABRICS = [
  { name: 'Midnight Wool', hex: '#111216', note: '정갈한 비즈니스 슈트' },
  { name: 'Graphite Flannel', hex: '#4b4a45', note: '부드러운 드레이프' },
  { name: 'Mohair Sheen', hex: '#242b2a', note: '예식과 이브닝' },
  { name: 'Ivory Canvas', hex: '#e8dfcf', note: '패턴 기준지' }
] as const;

export default function HomePage() {
  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const reveals = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));

    if (reduceMotion) {
      reveals.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.18, rootMargin: '0px 0px -10% 0px' }
    );

    reveals.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="landing-page min-h-screen bg-paper text-ink">
      <BrandHeader hideRail />

      <main>
        <section className="landing-hero">
          <Image
            src="/landing/atelier-hero.png"
            alt="AI 기반 비스포크 테일러 아틀리에"
            fill
            priority
            sizes="100vw"
            className="landing-hero-image"
          />
          <div className="landing-hero-shade" />
          <AtelierConstellation className="landing-hero-canvas" />

          <div className="landing-hero-copy" data-reveal>
            <div className="landing-kicker landing-kicker-light">
              Bespoke Intelligence · Seoul Atelier
            </div>
            <h1 className="display-serif">J.JINHOMME AI Atelier</h1>
            <p>
              전문 테일러의 감각은 유지하고, 고객 촬영과 프로필, 체형 분석, AI 렌더 보고서까지
              하나의 매장 세션으로 연결합니다. 정장은 재단되기 전에 이미 설계됩니다.
            </p>
            <div className="landing-hero-actions">
              <Link href="/capture" className="landing-button landing-button-primary">
                Start Client Session
              </Link>
              <a href="#process" className="landing-button landing-button-ghost">
                View Service Flow
              </a>
            </div>
          </div>

          <div className="landing-hero-panel" data-reveal>
            <div className="landing-panel-top">
              <span>Live Atelier System</span>
              <span>4-stage flow</span>
            </div>
            <div className="landing-scan-line" />
            <div className="landing-panel-grid">
              <span>Capture</span>
              <strong>01</strong>
              <span>Analyze</span>
              <strong>03</strong>
              <span>Report</span>
              <strong>04</strong>
            </div>
          </div>
        </section>

        <section className="landing-signal-band" aria-label="서비스 핵심 지표">
          {SIGNALS.map(([value, label], index) => (
            <div
              key={label}
              className="landing-signal"
              data-reveal
              style={{ transitionDelay: `${index * 70}ms` }}
            >
              <span className="display-serif">{value}</span>
              <p>{label}</p>
            </div>
          ))}
        </section>

        <section id="process" className="landing-section landing-process">
          <div className="landing-section-head" data-reveal>
            <div className="landing-kicker">Service Architecture</div>
            <h2 className="display-serif">상담의 모든 순간을 하나의 정밀한 흐름으로.</h2>
            <p>
              사진을 찍고, 고객 브리프를 작성하고, 체형을 분석하고, 제안서를 보여주는 일련의
              과정을 테일러샵 현장에 맞는 속도와 언어로 재구성했습니다.
            </p>
          </div>

          <div className="landing-process-grid">
            {PROCESS.map((item, index) => (
              <article
                key={item.num}
                className="landing-process-card"
                data-reveal
                style={{ transitionDelay: `${index * 90}ms` }}
              >
                <div className="landing-process-image">
                  <Image
                    src={item.asset}
                    alt={`${item.ko} 단계 이미지`}
                    fill
                    sizes="(min-width: 1024px) 25vw, 100vw"
                    className="object-cover"
                  />
                </div>
                <div className="landing-process-content">
                  <div className="landing-process-meta">
                    <span>{item.num}</span>
                    <span>{item.en}</span>
                    <span>{item.meta}</span>
                  </div>
                  <h3 className="display-serif">{item.title}</h3>
                  <p>{item.body}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="landing-ai-room">
          <div className="landing-ai-canvas-wrap" aria-hidden="true">
            <AtelierConstellation className="landing-ai-canvas" compact />
          </div>
          <div className="landing-ai-copy" data-reveal>
            <div className="landing-kicker landing-kicker-light">AI Fitting Mirror</div>
            <h2 className="display-serif">손끝의 체촌과 화면 위의 분석이 같은 결론을 향하도록.</h2>
            <p>
              이 페이지의 3D 스캔 오버레이는 실제 기능의 분위기를 시각화한 장면입니다. 현장에서는
              촬영 데이터와 고객 목적을 기반으로 체형 보정, 소재, 실루엣 선택지를 상담자가 바로
              설명할 수 있는 형태로 정리합니다.
            </p>
          </div>
          <div className="landing-ai-rail" data-reveal>
            {INTELLIGENCE.map((item, index) => (
              <div key={item.k} className="landing-ai-row">
                <span className="display-serif">{String(index + 1).padStart(2, '0')}</span>
                <div>
                  <h3>{item.k}</h3>
                  <p>{item.v}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="landing-section landing-materials">
          <div className="landing-material-image" data-reveal>
            <Image
              src="/landing/fabric-intelligence.png"
              alt="프리미엄 원단과 패턴 인텔리전스"
              fill
              sizes="(min-width: 1024px) 52vw, 100vw"
              className="object-cover"
            />
          </div>
          <div className="landing-material-copy" data-reveal>
            <div className="landing-kicker">Material Intelligence</div>
            <h2 className="display-serif">원단은 색이 아니라 구조로 추천됩니다.</h2>
            <p>
              울의 밀도, 모헤어의 광택, 플란넬의 드레이프, 캔버스의 안정감까지 고객의 목적과
              체형 보정 방향에 맞춰 제안합니다. 상담자는 원단을 설명하고, 시스템은 선택의 근거를
              놓치지 않습니다.
            </p>
            <div className="landing-fabric-list">
              {FABRICS.map((fabric) => (
                <div key={fabric.name} className="landing-fabric-item">
                  <span style={{ background: fabric.hex }} />
                  <div>
                    <strong>{fabric.name}</strong>
                    <p>{fabric.note}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="landing-section landing-report">
          <div className="landing-report-copy" data-reveal>
            <div className="landing-kicker">Client-ready Proposal</div>
            <h2 className="display-serif">보고서는 설명을 대신하지 않고, 설명을 선명하게 만듭니다.</h2>
            <p>
              AI 렌더 이미지는 최종 결과의 감각을 미리 보여주고, 보고서는 왜 이 원단과 실루엣이
              맞는지 테일러의 언어로 정리합니다. 고객 상담의 설득력은 이미지와 근거가 함께 있을 때
              가장 강해집니다.
            </p>
            <Link href="/capture" className="landing-button landing-button-ink">
              Build New Report
            </Link>
          </div>
          <div className="landing-report-stack" data-reveal>
            <Image
              src="/landing/report-preview.png"
              alt="AI 비스포크 보고서 프리뷰"
              fill
              sizes="(min-width: 1024px) 48vw, 100vw"
              className="object-cover"
            />
            <div className="landing-report-overlay">
              <span>Generated Look</span>
              <strong>Pattern-ready</strong>
            </div>
          </div>
        </section>

        <section className="landing-final">
          <Image
            src="/landing/capture-analysis.png"
            alt="AI 테일러 상담 시작"
            fill
            sizes="100vw"
            className="landing-final-image"
          />
          <div className="landing-final-shade" />
          <div className="landing-final-copy" data-reveal>
            <div className="landing-kicker landing-kicker-light">Session Entry</div>
            <h2 className="display-serif">오늘의 상담을 더 정교한 첫인상으로 시작하세요.</h2>
            <p>
              촬영부터 보고서까지 4단계로 이어지는 J.JINHOMME AI Atelier 세션을 시작합니다.
            </p>
            <Link href="/capture" className="landing-button landing-button-primary">
              Enter Atelier
            </Link>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <span>J.JINHOMME · ATELIER MIRROR</span>
        <span>2026 J.JINHOMME · INTERNAL TOOL</span>
      </footer>
    </div>
  );
}
