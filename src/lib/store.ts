'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { AnalysisReport, CapturedShot, ClientProfile, ShotKey } from './types';

const emptyProfile: ClientProfile = {
  name: '',
  age: null,
  heightCm: null,
  weightKg: null,
  occupation: '',
  occasion: null,
  fabric: null,
  lapel: null,
  silhouette: null,
  colorMood: null,
  notes: ''
};

interface Store {
  shots: Partial<Record<ShotKey, CapturedShot>>;
  profile: ClientProfile;
  report: AnalysisReport | null;
  setShot: (shot: CapturedShot) => void;
  clearShot: (key: ShotKey) => void;
  updateProfile: (patch: Partial<ClientProfile>) => void;
  setReport: (report: AnalysisReport | null) => void;
  resetAll: () => void;
}

export const useSession = create<Store>()(
  persist(
    (set) => ({
      shots: {},
      profile: emptyProfile,
      report: null,
      setShot: (shot) => set((s) => ({ shots: { ...s.shots, [shot.key]: shot } })),
      clearShot: (key) =>
        set((s) => {
          const next = { ...s.shots };
          delete next[key];
          return { shots: next };
        }),
      updateProfile: (patch) => set((s) => ({ profile: { ...s.profile, ...patch } })),
      setReport: (report) => set(() => ({ report })),
      resetAll: () => set({ shots: {}, profile: emptyProfile, report: null })
    }),
    {
      name: 'jjin-atelier-session',
      storage: createJSONStorage(() => sessionStorage)
    }
  )
);
