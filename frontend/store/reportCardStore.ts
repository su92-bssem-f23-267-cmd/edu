import { create } from 'zustand';

interface ReportCardPreferences {
  showTeacherSignature: boolean;
  showPrincipalSignature: boolean;
  enableBorderDecorations: boolean;
  showClassRank: boolean;
}

interface ReportCardState {
  preferences: ReportCardPreferences;
  togglePreference: (key: keyof ReportCardPreferences) => void;
  setPreference: (key: keyof ReportCardPreferences, value: boolean) => void;
}

export const useReportCardStore = create<ReportCardState>((set) => ({
  preferences: {
    showTeacherSignature: true,
    showPrincipalSignature: true,
    enableBorderDecorations: true,
    showClassRank: true,
  },
  togglePreference: (key) =>
    set((state) => ({
      preferences: {
        ...state.preferences,
        [key]: !state.preferences[key],
      },
    })),
  setPreference: (key, value) =>
    set((state) => ({
      preferences: {
        ...state.preferences,
        [key]: value,
      },
    })),
}));

export default useReportCardStore;
