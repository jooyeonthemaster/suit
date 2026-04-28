export type ShotKey = 'front' | 'side' | 'back';

export interface CapturedShot {
  key: ShotKey;
  dataUrl: string;
  width: number;
  height: number;
  capturedAt: number;
}

export type Occasion = 'business' | 'wedding-groom' | 'wedding-guest' | 'evening' | 'daily-formal';
export type FabricFamily = 'wool-superfine' | 'wool-flannel' | 'wool-mohair' | 'cashmere-blend' | 'cotton-linen';
export type LapelStyle = 'notch' | 'peak' | 'shawl';
export type Silhouette = 'classic' | 'tailored' | 'sharp';
export type ColorMood = 'midnight' | 'charcoal' | 'navy' | 'graphite' | 'taupe' | 'ivory';

export interface ClientProfile {
  name: string;
  age: number | null;
  heightCm: number | null;
  weightKg: number | null;
  occupation: string;
  occasion: Occasion | null;
  fabric: FabricFamily | null;
  lapel: LapelStyle | null;
  silhouette: Silhouette | null;
  colorMood: ColorMood | null;
  notes: string;
}

export interface AnalysisReport {
  generatedAt: string;
  bodyAnalysis: {
    archetype: string;
    archetypeKo: string;
    proportionNotes: string[];
    correctionPoints: string[];
  };
  styleProposal: {
    headline: string;
    rationale: string;
    fabricRecommendation: string;
    lapelRecommendation: string;
    silhouetteRecommendation: string;
    colorRecommendation: string;
    detailRecommendations: string[];
  };
  fittingPlan: {
    sessions: { label: string; focus: string }[];
    estimatedLeadTimeDays: number;
  };
  generatedImageUrl: string | null;
  generatedImageBase64: string | null;
  promptUsed: string;
}

export interface SessionState {
  shots: Partial<Record<ShotKey, CapturedShot>>;
  profile: ClientProfile;
  report: AnalysisReport | null;
}
