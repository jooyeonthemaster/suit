import type { ClientProfile, AnalysisReport, FabricFamily, LapelStyle, Silhouette, ColorMood, Occasion } from './types';

const FABRIC_LABEL: Record<FabricFamily, { en: string; ko: string }> = {
  'wool-superfine': { en: 'Super 130s Wool', ko: '슈퍼 130수 울' },
  'wool-flannel': { en: 'Wool Flannel', ko: '울 플란넬' },
  'wool-mohair': { en: 'Wool × Mohair', ko: '울 모헤어 블렌드' },
  'cashmere-blend': { en: 'Cashmere Blend', ko: '캐시미어 블렌드' },
  'cotton-linen': { en: 'Cotton × Linen', ko: '코튼 리넨' }
};

const COLOR_LABEL: Record<ColorMood, { en: string; ko: string; hex: string }> = {
  midnight: { en: 'Midnight Navy', ko: '미드나잇 네이비', hex: '#0c1830' },
  charcoal: { en: 'Charcoal', ko: '차콜 그레이', hex: '#2b2d31' },
  navy: { en: 'Heritage Navy', ko: '헤리티지 네이비', hex: '#1d2b4a' },
  graphite: { en: 'Graphite', ko: '그래파이트', hex: '#3a3c40' },
  taupe: { en: 'Taupe', ko: '토프 베이지', hex: '#7a6c5d' },
  ivory: { en: 'Bone Ivory', ko: '본 아이보리', hex: '#e6dccd' }
};

const LAPEL_LABEL: Record<LapelStyle, { en: string; ko: string }> = {
  notch: { en: 'Notched Lapel', ko: '노치드 라펠' },
  peak: { en: 'Peaked Lapel', ko: '피크드 라펠' },
  shawl: { en: 'Shawl Collar', ko: '숄 칼라' }
};

const SILHOUETTE_LABEL: Record<Silhouette, { en: string; ko: string }> = {
  classic: { en: 'Classic Drape', ko: '클래식 드레이프' },
  tailored: { en: 'Tailored Cut', ko: '테일러드 컷' },
  sharp: { en: 'Sharp Modern', ko: '샤프 모던' }
};

const OCCASION_LABEL: Record<Occasion, { en: string; ko: string; lead: number }> = {
  business: { en: 'Business Formal', ko: '비즈니스 포멀', lead: 21 },
  'wedding-groom': { en: 'Wedding · Groom', ko: '예식 · 신랑 본인', lead: 35 },
  'wedding-guest': { en: 'Wedding Guest', ko: '예식 · 하객', lead: 18 },
  evening: { en: 'Evening Black-Tie', ko: '이브닝 블랙타이', lead: 28 },
  'daily-formal': { en: 'Daily Formal', ko: '데일리 포멀', lead: 18 }
};

interface BodyArchetype {
  key: string;
  archetypeKo: string;
  proportionNotes: string[];
  correctionPoints: string[];
}

function deriveArchetype(profile: ClientProfile): BodyArchetype {
  const h = profile.heightCm ?? 175;
  const w = profile.weightKg ?? 70;
  const bmi = w / Math.pow(h / 100, 2);

  if (bmi < 21) {
    return {
      key: 'Lean Vertical',
      archetypeKo: '린 버티컬',
      proportionNotes: [
        '상체 면적 대비 어깨 라인이 시각적으로 좁게 인식될 수 있음',
        '바지 인심이 길어 다리 라인이 강조되는 비율',
        '자켓 길이가 길어질 경우 상하 균형이 무너질 수 있음'
      ],
      correctionPoints: [
        '어깨 패드 미세 보강(3~4mm) 으로 수평 라인 안정화',
        '자켓 총장은 표준 대비 -1cm, 라펠 폭은 +3mm 보정',
        '바지 밑단 헴 1.5cm 노턴, 슈즈 노출 균형'
      ]
    };
  }
  if (bmi < 25) {
    return {
      key: 'Balanced Standard',
      archetypeKo: '밸런스드 스탠다드',
      proportionNotes: [
        '어깨·가슴·허리의 표준 비율, 패턴 변형 폭이 가장 넓음',
        '대부분의 라펠/실루엣 옵션이 핏 전반에 무리 없이 안착',
        '소매 길이와 바지 인심에 의해 인상이 결정되는 구간'
      ],
      correctionPoints: [
        '어깨 경사 0.5cm 단위 보정으로 라펠 곡선 정렬',
        '허리 서프레션 표준값 +5mm 로 V라인 강조',
        '소매 길이는 셔츠 커프스 8mm 노출 기준으로 실측 보정'
      ]
    };
  }
  if (bmi < 28) {
    return {
      key: 'Solid Frame',
      archetypeKo: '솔리드 프레임',
      proportionNotes: [
        '가슴/복부 볼륨이 라펠과 단추 라인의 균형에 영향',
        '바지 라이즈가 낮아질 경우 허리 라인이 끊겨 보일 수 있음',
        '자켓 단추 위치가 시선 분산의 핵심 지점'
      ],
      correctionPoints: [
        '2버튼 + 단추 위치 표준 대비 -1cm 상향 조정',
        '허리 다트 깊이 +2mm, 사이드 벤트로 볼륨 분산',
        '바지 미드라이즈 + 살짝의 테이퍼드로 다리 라인 정돈'
      ]
    };
  }
  return {
    key: 'Powerful Build',
    archetypeKo: '파워풀 빌드',
    proportionNotes: [
      '흉위·복위 볼륨에 의해 자켓 어깨 너비 인식이 다소 좁아짐',
      '단추 텐션이 핏 인상의 결정 요소',
      '라펠 폭과 자켓 총장으로 비율 조정 가능'
    ],
    correctionPoints: [
      '어깨 익스텐션 +5mm 로 가슴 라인과의 균형 회복',
      '단추 위치 -1.5cm 상향, 사이드 벤트 플레어 보정',
      '라펠 폭 표준 대비 +5mm 확장으로 비율 강화'
    ]
  };
}

function defaultRecommendation(profile: ClientProfile): {
  fabric: FabricFamily;
  lapel: LapelStyle;
  silhouette: Silhouette;
  color: ColorMood;
} {
  const occ = profile.occasion;
  if (occ === 'wedding-groom') {
    return { fabric: 'wool-mohair', lapel: 'peak', silhouette: 'tailored', color: 'midnight' };
  }
  if (occ === 'evening') {
    return { fabric: 'wool-mohair', lapel: 'shawl', silhouette: 'sharp', color: 'midnight' };
  }
  if (occ === 'wedding-guest') {
    return { fabric: 'wool-superfine', lapel: 'notch', silhouette: 'tailored', color: 'navy' };
  }
  if (occ === 'business') {
    return { fabric: 'wool-superfine', lapel: 'notch', silhouette: 'classic', color: 'charcoal' };
  }
  return { fabric: 'wool-flannel', lapel: 'notch', silhouette: 'tailored', color: 'graphite' };
}

export function buildAnalysisReport(args: {
  profile: ClientProfile;
  generatedImageUrl: string | null;
  generatedImageBase64: string | null;
  promptUsed: string;
}): AnalysisReport {
  const { profile, generatedImageUrl, generatedImageBase64, promptUsed } = args;
  const archetype = deriveArchetype(profile);
  const fallback = defaultRecommendation(profile);
  const fabric = profile.fabric ?? fallback.fabric;
  const lapel = profile.lapel ?? fallback.lapel;
  const silhouette = profile.silhouette ?? fallback.silhouette;
  const color = profile.colorMood ?? fallback.color;
  const occasion = profile.occasion ?? 'daily-formal';
  const occMeta = OCCASION_LABEL[occasion];

  const fabricMeta = FABRIC_LABEL[fabric];
  const colorMeta = COLOR_LABEL[color];
  const lapelMeta = LAPEL_LABEL[lapel];
  const silMeta = SILHOUETTE_LABEL[silhouette];

  const headline = `${colorMeta.ko} · ${fabricMeta.ko} · ${silMeta.ko}`;

  const rationale = [
    `고객의 ${archetype.archetypeKo} 체형 분석에 따르면, ${archetype.proportionNotes[0]}.`,
    `${occMeta.ko} 의 격에 가장 부합하는 ${fabricMeta.ko} 원단으로, 계절감과 광택을 동시에 확보합니다.`,
    `${lapelMeta.ko} 와 ${silMeta.ko} 의 조합은 본 체형의 보정 포인트를 가장 자연스럽게 흡수하는 패턴 구성입니다.`
  ].join(' ');

  const detailRecommendations = [
    '안감: 비스코스/큐프라 100수, 등판은 통기성 메쉬 처리',
    '단추: 정통 호스혼(black horn) 또는 옅은 머더오브펄, 4구 본수 + 2구 절단',
    '주머니: 플랩 사이드 + 체스트 웰트, 티켓 포켓은 격에 따라 옵션',
    '실루엣 마감: 사이드 벤트, 어깨 드레이프는 내추럴 노패드 + 2mm 보강',
    '바지: 미드라이즈, 무플리츠, 1.5cm 노턴 헴'
  ];

  const sessions = [
    { label: '1차 가봉 · 패턴 검증', focus: '어깨 라인, 라펠 곡선, 가슴 드레이프 검수' },
    { label: '2차 가봉 · 실루엣 정렬', focus: '허리 서프레션, 자켓 총장, 소매 길이 확정' },
    { label: '최종 인도 · 시야게 검품', focus: '마도메 마감, 다림질 라인, 버튼 텐션 점검' }
  ];

  return {
    generatedAt: new Date().toISOString(),
    bodyAnalysis: {
      archetype: archetype.key,
      archetypeKo: archetype.archetypeKo,
      proportionNotes: archetype.proportionNotes,
      correctionPoints: archetype.correctionPoints
    },
    styleProposal: {
      headline,
      rationale,
      fabricRecommendation: `${fabricMeta.en} · ${fabricMeta.ko}`,
      lapelRecommendation: `${lapelMeta.en} · ${lapelMeta.ko}`,
      silhouetteRecommendation: `${silMeta.en} · ${silMeta.ko}`,
      colorRecommendation: `${colorMeta.en} (${colorMeta.hex}) · ${colorMeta.ko}`,
      detailRecommendations
    },
    fittingPlan: {
      sessions,
      estimatedLeadTimeDays: occMeta.lead
    },
    generatedImageUrl,
    generatedImageBase64,
    promptUsed
  };
}

export function buildPrompt(profile: ClientProfile): string {
  const fb = defaultRecommendation(profile);
  const fabric = profile.fabric ?? fb.fabric;
  const lapel = profile.lapel ?? fb.lapel;
  const silhouette = profile.silhouette ?? fb.silhouette;
  const color = profile.colorMood ?? fb.color;
  const colorMeta = COLOR_LABEL[color];
  const fabricMeta = FABRIC_LABEL[fabric];
  const lapelMeta = LAPEL_LABEL[lapel];
  const silMeta = SILHOUETTE_LABEL[silhouette];
  const occasion = profile.occasion ?? 'daily-formal';
  const occMeta = OCCASION_LABEL[occasion];

  return [
    `Editorial bespoke tailoring lookbook portrait of THE EXACT SAME PERSON shown in the reference photo.`,
    `Preserve the subject's face, identity, skin tone, and hair exactly. Do not alter facial features.`,
    `Dress the subject in a custom-tailored two-piece suit:`,
    `- Fabric: ${fabricMeta.en} (${fabricMeta.ko}), refined matte finish, subtle natural drape.`,
    `- Color: ${colorMeta.en} ${colorMeta.hex}, photographed under neutral 5500K studio light.`,
    `- Lapel: ${lapelMeta.en}, tailored to anatomical shoulder slope.`,
    `- Silhouette: ${silMeta.en}, half-canvas hand-pad chest, natural shoulder, soft suppression at the waist.`,
    `- Pairing: crisp white spread-collar dress shirt, slim silk tie tonal to the suit, minimal pocket square.`,
    `- Trousers: mid-rise, no-pleat, gentle taper, finished with a 1.5cm cuff.`,
    `Setting: ${occMeta.en}. Atmosphere is restrained Korean editorial — quiet luxury, North-window soft light, off-white backdrop with a 5% warm vignette.`,
    `Composition: 3/4 length portrait, slight 8° body rotation, subject's posture upright and grounded, hands relaxed, gaze off-camera.`,
    `Render at editorial photography quality with film-like grain, accurate fabric texture, hand-stitched lapel roll visible, no plastic skin.`,
    `Strictly no text, no logos, no watermarks, no graphic elements in the frame.`
  ].join('\n');
}
