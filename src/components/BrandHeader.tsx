'use client';

import Link from 'next/link';

interface Props {
  step?: 1 | 2 | 3 | 4;
  hideRail?: boolean;
}

const STEPS = [
  { num: '01', en: 'CAPTURE', ko: '촬영' },
  { num: '02', en: 'PROFILE', ko: '데이터 입력' },
  { num: '03', en: 'ANALYZE', ko: '분석' },
  { num: '04', en: 'REPORT', ko: '보고서' }
] as const;

export function BrandHeader({ step, hideRail }: Props) {
  return (
    <header className="w-full border-b border-paper-line bg-paper">
      <div className="flex items-center justify-between px-10 py-5">
        <Link href="/" className="flex items-baseline gap-3">
          <span className="display-serif italic text-md">J.</span>
          <span className="display-serif tracking-track text-xs uppercase">Jinhomme&nbsp;Atelier</span>
        </Link>

        <div className="hidden md:flex items-center gap-3 eyebrow-sans text-ink-muted">
          <span>BESPOKE INTELLIGENCE</span>
          <span className="text-ink-faint">·</span>
          <span>SEOUL · CHUNGSHIN-DONG</span>
        </div>
      </div>

      {!hideRail && step && (
        <div className="border-t border-paper-line">
          <div className="grid grid-cols-4">
            {STEPS.map((s, i) => {
              const idx = (i + 1) as 1 | 2 | 3 | 4;
              const isActive = idx === step;
              const isPast = idx < step;
              return (
                <div
                  key={s.num}
                  className={[
                    'flex items-center gap-4 px-8 py-4 border-r border-paper-line last:border-r-0',
                    isActive ? 'bg-ink text-paper' : 'bg-paper text-ink',
                    isPast && !isActive ? 'opacity-50' : ''
                  ].join(' ')}
                >
                  <span className="display-serif italic text-md">{s.num}</span>
                  <div className="flex flex-col leading-tight">
                    <span className="display-sans text-2xs tracking-widest uppercase">{s.en}</span>
                    <span className="text-2xs ko-tracking-tight opacity-75">{s.ko}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}
