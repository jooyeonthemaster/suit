'use client';

import { useRouter } from 'next/navigation';

interface Props {
  backHref?: string;
  backLabel?: string;
  nextHref?: string;
  nextLabel?: string;
  nextDisabled?: boolean;
  onNextClick?: () => void | Promise<void>;
  meta?: string;
}

export function StepFooter({
  backHref,
  backLabel = 'BACK',
  nextHref,
  nextLabel = 'CONTINUE',
  nextDisabled,
  onNextClick,
  meta
}: Props) {
  const router = useRouter();

  const handleNext = async () => {
    if (onNextClick) await onNextClick();
    if (nextHref) router.push(nextHref);
  };

  return (
    <footer className="border-t border-paper-line bg-paper">
      <div className="flex items-center justify-between px-10 py-6">
        <div className="flex items-center gap-6">
          {backHref ? (
            <button
              onClick={() => router.push(backHref)}
              className="display-sans text-2xs tracking-widest uppercase text-ink-muted hover:text-ink transition-colors"
            >
              ← {backLabel}
            </button>
          ) : (
            <span />
          )}
          {meta && (
            <span className="hidden md:inline eyebrow-sans text-ink-faint">{meta}</span>
          )}
        </div>

        <button
          onClick={handleNext}
          disabled={nextDisabled}
          className="btn-solid"
        >
          {nextLabel}
        </button>
      </div>
    </footer>
  );
}
