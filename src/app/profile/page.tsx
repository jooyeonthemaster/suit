'use client';

import { BrandHeader } from '@/components/BrandHeader';
import { StepFooter } from '@/components/StepFooter';
import { useSession } from '@/lib/store';
import type { ColorMood, FabricFamily, LapelStyle, Occasion, Silhouette } from '@/lib/types';

const OCCASIONS: { key: Occasion; en: string; ko: string }[] = [
  { key: 'business', en: 'BUSINESS', ko: '비즈니스 포멀' },
  { key: 'wedding-groom', en: 'WEDDING · GROOM', ko: '예식 · 신랑 본인' },
  { key: 'wedding-guest', en: 'WEDDING GUEST', ko: '예식 하객' },
  { key: 'evening', en: 'EVENING', ko: '이브닝 · 블랙타이' },
  { key: 'daily-formal', en: 'DAILY', ko: '데일리 포멀' }
];

const FABRICS: { key: FabricFamily; en: string; ko: string }[] = [
  { key: 'wool-superfine', en: 'SUPER 130s WOOL', ko: '슈퍼 130수 울' },
  { key: 'wool-flannel', en: 'WOOL FLANNEL', ko: '울 플란넬' },
  { key: 'wool-mohair', en: 'WOOL × MOHAIR', ko: '울 모헤어' },
  { key: 'cashmere-blend', en: 'CASHMERE BLEND', ko: '캐시미어 블렌드' },
  { key: 'cotton-linen', en: 'COTTON × LINEN', ko: '코튼 리넨' }
];

const LAPELS: { key: LapelStyle; en: string; ko: string }[] = [
  { key: 'notch', en: 'NOTCHED', ko: '노치드' },
  { key: 'peak', en: 'PEAKED', ko: '피크드' },
  { key: 'shawl', en: 'SHAWL', ko: '숄' }
];

const SILHOUETTES: { key: Silhouette; en: string; ko: string }[] = [
  { key: 'classic', en: 'CLASSIC DRAPE', ko: '클래식 드레이프' },
  { key: 'tailored', en: 'TAILORED', ko: '테일러드' },
  { key: 'sharp', en: 'SHARP MODERN', ko: '샤프 모던' }
];

const COLORS: { key: ColorMood; en: string; ko: string; hex: string }[] = [
  { key: 'midnight', en: 'MIDNIGHT NAVY', ko: '미드나잇 네이비', hex: '#0c1830' },
  { key: 'charcoal', en: 'CHARCOAL', ko: '차콜', hex: '#2b2d31' },
  { key: 'navy', en: 'HERITAGE NAVY', ko: '헤리티지 네이비', hex: '#1d2b4a' },
  { key: 'graphite', en: 'GRAPHITE', ko: '그래파이트', hex: '#3a3c40' },
  { key: 'taupe', en: 'TAUPE', ko: '토프', hex: '#7a6c5d' },
  { key: 'ivory', en: 'IVORY', ko: '아이보리', hex: '#e6dccd' }
];

export default function ProfilePage() {
  const profile = useSession((s) => s.profile);
  const updateProfile = useSession((s) => s.updateProfile);
  const shotsCount = useSession((s) => Object.keys(s.shots).length);

  const requiredFilled =
    profile.name.trim().length > 0 &&
    profile.heightCm !== null &&
    profile.weightKg !== null &&
    profile.occasion !== null;

  return (
    <div className="step-frame">
      <BrandHeader step={2} />

      <main className="flex-1 grid grid-cols-12 gap-0">
        <section className="col-span-12 lg:col-span-3 border-r border-paper-line p-10 bg-paper-warm flex flex-col">
          <div className="eyebrow mb-3">STAGE 02 · 데이터 입력</div>
          <h2 className="display-serif text-2xl font-light leading-tight mb-3">
            The brief that<br />precedes the cut.
          </h2>
          <p className="text-sm text-ink-mid leading-relaxed ko-tracking-tight">
            맞춤정장은 ‘무엇을 위해 입는가’에서 시작합니다. 목적·신체·취향이 한 페이지에 정렬될 때, 패턴은 그 자리에서 결정됩니다.
          </p>

          <div className="rule-thin pt-5 mt-auto">
            <div className="eyebrow-sans text-ink-muted mb-3">CAPTURED FRAMES</div>
            <div className="display-serif italic text-2xl">{shotsCount} / 3</div>
            <div className="text-xs text-ink-mid mt-2 ko-tracking-tight">
              {shotsCount === 0
                ? '촬영이 없습니다. 직전 단계로 돌아가 주세요.'
                : '체촌의 출발점이 되는 사진이 확보되었습니다.'}
            </div>
          </div>
        </section>

        <section className="col-span-12 lg:col-span-9 p-10 lg:p-14">
          <div className="grid grid-cols-12 gap-x-8 gap-y-10">
            <div className="col-span-12">
              <div className="eyebrow mb-2">CLIENT IDENTITY · 인적사항</div>
              <div className="rule-ink mb-6" />
            </div>

            <div className="col-span-12 md:col-span-5">
              <label className="field-label">FULL NAME · 성명</label>
              <input
                className="field-input"
                value={profile.name}
                onChange={(e) => updateProfile({ name: e.target.value })}
                placeholder="홍길동"
              />
            </div>
            <div className="col-span-12 md:col-span-3">
              <label className="field-label">AGE · 연령</label>
              <input
                type="number"
                inputMode="numeric"
                className="field-input"
                value={profile.age ?? ''}
                onChange={(e) => updateProfile({ age: e.target.value === '' ? null : Number(e.target.value) })}
                placeholder="34"
              />
            </div>
            <div className="col-span-12 md:col-span-4">
              <label className="field-label">OCCUPATION · 직업·역할</label>
              <input
                className="field-input"
                value={profile.occupation}
                onChange={(e) => updateProfile({ occupation: e.target.value })}
                placeholder="예: 변호사 / 임원 / 신랑"
              />
            </div>

            <div className="col-span-12">
              <div className="eyebrow mb-2">BODY · 신체</div>
              <div className="rule-ink mb-6" />
            </div>

            <div className="col-span-6 md:col-span-3">
              <label className="field-label">HEIGHT · 신장 (cm)</label>
              <input
                type="number"
                inputMode="numeric"
                className="field-input"
                value={profile.heightCm ?? ''}
                onChange={(e) =>
                  updateProfile({ heightCm: e.target.value === '' ? null : Number(e.target.value) })
                }
                placeholder="175"
              />
            </div>
            <div className="col-span-6 md:col-span-3">
              <label className="field-label">WEIGHT · 체중 (kg)</label>
              <input
                type="number"
                inputMode="numeric"
                className="field-input"
                value={profile.weightKg ?? ''}
                onChange={(e) =>
                  updateProfile({ weightKg: e.target.value === '' ? null : Number(e.target.value) })
                }
                placeholder="72"
              />
            </div>
            <div className="col-span-12 md:col-span-6 flex items-end">
              <p className="text-xs text-ink-muted ko-tracking-tight leading-relaxed">
                정밀한 체촌은 가봉 단계에서 진행됩니다. 본 입력값은 체형 아키타입 분류와 보정 포인트 도출에 사용됩니다.
              </p>
            </div>

            <div className="col-span-12">
              <div className="eyebrow mb-2">OCCASION · 목적</div>
              <div className="rule-ink mb-6" />
              <div className="flex flex-wrap gap-2">
                {OCCASIONS.map((o) => (
                  <button
                    key={o.key}
                    type="button"
                    className="chip"
                    data-active={profile.occasion === o.key}
                    onClick={() => updateProfile({ occasion: o.key })}
                  >
                    <span className="display-sans text-2xs tracking-widest uppercase mr-2">{o.en}</span>
                    <span className="ko-tracking-tight">{o.ko}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="col-span-12 md:col-span-6">
              <div className="eyebrow mb-2">FABRIC PREFERENCE · 원단</div>
              <div className="rule-ink mb-5" />
              <div className="flex flex-wrap gap-2">
                {FABRICS.map((f) => (
                  <button
                    key={f.key}
                    type="button"
                    className="chip"
                    data-active={profile.fabric === f.key}
                    onClick={() => updateProfile({ fabric: f.key })}
                  >
                    <span className="display-sans text-2xs tracking-widest uppercase mr-2">{f.en}</span>
                    <span className="ko-tracking-tight">{f.ko}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="col-span-12 md:col-span-6">
              <div className="eyebrow mb-2">LAPEL · 라펠</div>
              <div className="rule-ink mb-5" />
              <div className="flex flex-wrap gap-2 mb-6">
                {LAPELS.map((l) => (
                  <button
                    key={l.key}
                    type="button"
                    className="chip"
                    data-active={profile.lapel === l.key}
                    onClick={() => updateProfile({ lapel: l.key })}
                  >
                    <span className="display-sans text-2xs tracking-widest uppercase mr-2">{l.en}</span>
                    <span className="ko-tracking-tight">{l.ko}</span>
                  </button>
                ))}
              </div>

              <div className="eyebrow mb-2">SILHOUETTE · 실루엣</div>
              <div className="rule-ink mb-5" />
              <div className="flex flex-wrap gap-2">
                {SILHOUETTES.map((s) => (
                  <button
                    key={s.key}
                    type="button"
                    className="chip"
                    data-active={profile.silhouette === s.key}
                    onClick={() => updateProfile({ silhouette: s.key })}
                  >
                    <span className="display-sans text-2xs tracking-widest uppercase mr-2">{s.en}</span>
                    <span className="ko-tracking-tight">{s.ko}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="col-span-12">
              <div className="eyebrow mb-2">COLOR MOOD · 컬러</div>
              <div className="rule-ink mb-5" />
              <div className="flex flex-wrap gap-2">
                {COLORS.map((c) => (
                  <button
                    key={c.key}
                    type="button"
                    className="chip flex items-center gap-3"
                    data-active={profile.colorMood === c.key}
                    onClick={() => updateProfile({ colorMood: c.key })}
                  >
                    <span
                      className="inline-block"
                      style={{
                        width: 16,
                        height: 16,
                        background: c.hex,
                        border: '1px solid rgba(0,0,0,0.15)'
                      }}
                    />
                    <span className="display-sans text-2xs tracking-widest uppercase">{c.en}</span>
                    <span className="ko-tracking-tight">{c.ko}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="col-span-12">
              <div className="eyebrow mb-2">NOTES · 비고</div>
              <div className="rule-ink mb-5" />
              <textarea
                className="field-input min-h-[88px] resize-none"
                value={profile.notes}
                onChange={(e) => updateProfile({ notes: e.target.value })}
                placeholder="체형 보정 포인트, 알레르기/피부 자극, 좌·우 비대칭, 과거 정장 이슈 등을 기록해 주세요."
              />
            </div>
          </div>
        </section>
      </main>

      <StepFooter
        backHref="/capture"
        backLabel="BACK TO CAPTURE"
        nextHref="/analyze"
        nextLabel="ANALYZE"
        nextDisabled={!requiredFilled}
        meta={requiredFilled ? '필수 항목이 입력되었습니다.' : '성명·신장·체중·목적은 필수 항목입니다.'}
      />
    </div>
  );
}
