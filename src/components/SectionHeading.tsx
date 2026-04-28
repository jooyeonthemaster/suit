interface Props {
  eyebrowEn: string;
  eyebrowKo?: string;
  titleEn?: string;
  titleKo: string;
  align?: 'left' | 'center';
  size?: 'md' | 'lg';
}

export function SectionHeading({
  eyebrowEn,
  eyebrowKo,
  titleEn,
  titleKo,
  align = 'left',
  size = 'lg'
}: Props) {
  const justify = align === 'center' ? 'justify-center' : 'justify-start';
  return (
    <div className={align === 'center' ? 'text-center' : ''}>
      <div className={`flex items-center gap-3 eyebrow text-ink mb-4 ${justify}`}>
        <span>{eyebrowEn}</span>
        {eyebrowKo && (
          <>
            <span className="text-ink-faint">·</span>
            <span className="ko-tracking-tight" style={{ letterSpacing: '0.18em' }}>{eyebrowKo}</span>
          </>
        )}
      </div>
      {titleEn && (
        <h1 className={`display-serif ${size === 'lg' ? 'text-3xl' : 'text-2xl'} font-light leading-tight mb-2`}>
          {titleEn}
        </h1>
      )}
      <p className={`${size === 'lg' ? 'text-md' : 'text-base'} ko-tracking-tight text-ink-mid leading-snug`}>
        {titleKo}
      </p>
    </div>
  );
}
