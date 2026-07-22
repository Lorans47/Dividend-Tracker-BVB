import { Platform } from 'react-native';
import { FONT_FAMILY } from './fonts';
import { fs } from './responsive';

export type ThemeMode = 'light' | 'dark';

export const lightColors = {
  bg: '#f8fafc',
  card: '#ffffff',
  border: '#e2e8f0',
  borderStrong: '#cbd5e1',
  text: '#0f172a',
  textMuted: '#64748b',
  textFaint: '#94a3b8',
  primary: '#2563eb',
  primarySoft: '#eff6ff',
  success: '#059669',
  danger: '#dc2626',
  dangerSoft: '#fef2f2',
  chipBg: '#f1f5f9',
  overlay: 'rgba(15,23,42,0.35)',
  donutTrackA: '#f1f5f9',
  donutTrackB: '#e2e8f0',
  barMutedA: '#e2e8f0',
  barMutedB: '#cbd5e1',
};

export const darkColors = {
  bg: '#0b1220',
  card: '#111a2e',
  border: '#1e293b',
  borderStrong: '#334155',
  text: '#f1f5f9',
  textMuted: '#94a3b8',
  textFaint: '#64748b',
  primary: '#3b82f6',
  primarySoft: '#1e293b',
  success: '#10b981',
  danger: '#ef4444',
  dangerSoft: '#2a1217',
  chipBg: '#1e293b',
  overlay: 'rgba(0,0,0,0.55)',
  donutTrackA: '#1e293b',
  donutTrackB: '#111a2e',
  barMutedA: '#1e293b',
  barMutedB: '#0f172a',
};

export type ThemeColors = typeof lightColors;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  pill: 999,
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
};

export const buildTypography = (colors: ThemeColors) => ({
  h1: {
    fontFamily: FONT_FAMILY,
    fontSize: fs(24),
    fontWeight: '800' as const,
    letterSpacing: -0.4,
    color: colors.text,
  },
  h2: {
    fontFamily: FONT_FAMILY,
    fontSize: fs(18),
    fontWeight: '700' as const,
    letterSpacing: -0.2,
    color: colors.text,
  },
  sectionLabel: {
    fontFamily: FONT_FAMILY,
    fontSize: fs(11),
    fontWeight: '700' as const,
    letterSpacing: 1.1,
    color: colors.textMuted,
    textTransform: 'uppercase' as const,
  },
  body: { fontFamily: FONT_FAMILY, fontSize: fs(14), color: colors.text },
  meta: { fontFamily: FONT_FAMILY, fontSize: fs(12), color: colors.textMuted },
  tiny: { fontFamily: FONT_FAMILY, fontSize: fs(11), color: colors.textFaint },
});

export const buildShadow = (mode: ThemeMode) => {
  if (Platform.OS === 'web') {
    return mode === 'dark'
      ? ({ boxShadow: '0 1px 2px rgba(0,0,0,0.35), 0 6px 16px rgba(0,0,0,0.35)' } as any)
      : ({ boxShadow: '0 1px 2px rgba(15,23,42,0.04), 0 4px 12px rgba(15,23,42,0.04)' } as any);
  }
  return mode === 'dark'
    ? {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.4,
        shadowRadius: 10,
        elevation: 4,
      }
    : {
        shadowColor: '#0f172a',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
      };
};

export const colors = lightColors;
export const typography = buildTypography(lightColors);
export const shadow = buildShadow('light');
