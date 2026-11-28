/** Rally design system - "Ink & Gold"
 * Source of truth: the Rally UX guide, Styling guide (colour, type, spacing, radius).
 * Dark: --ink #0C0D12 with gold primary. Light: warm paper #F6F4EF with deeper gold.
 * Old key names (primary, surface, border, ...) are kept so existing screens keep working.
 */
import { Dimensions, PixelRatio, Platform, useWindowDimensions } from 'react-native';
import { useMemo } from 'react';

/* ------------------------------------------------------------------ */
/*  Palettes (tokens from the guide: ink, panel, panel2, line, ...)    */
/* ------------------------------------------------------------------ */
const dark = {
  // guide tokens
  ink: '#0C0D12', panel: '#15171F', panel2: '#1E212C', line: '#2A2E3C',
  mute: '#9CA1B4', dim: '#6B7086',
  gold: '#FFB429', gold2: '#FF8A1F', teal: '#33D6B5', coral: '#FF5468', violet: '#8B7BFF',
  // legacy / semantic aliases
  primary: '#FFB429', primaryHover: '#FFC24D', primaryPressed: '#E69F1F',
  primaryMuted: 'rgba(255, 180, 41, 0.16)',
  gradient: ['#FFB429', '#FF8A1F'] as const,
  gradientHot: ['#FF5468', '#FF8A1F'] as const,
  accent: '#8B7BFF', accent2: '#FF5468', warning: '#FFB429',
  secondary: '#15171F', galactic: '#1E212C',
  bg: '#0C0D12', surface: '#15171F', surfaceElevated: '#1E212C', surfaceHover: '#272B38',
  text: '#F4F2EE', textSecondary: '#C9CCD8', muted: '#9CA1B4',
  border: '#2A2E3C', borderSubtle: '#1E212C',
  success: '#33D6B5', danger: '#FF5468', tabInactive: '#9CA1B4',
  onPrimary: '#2A1700',          // label colour on gold (never white on gold)
  onTeal: '#06231D',
  overlay: 'rgba(0, 0, 0, 0.5)', shadow: 'rgba(0, 0, 0, 0.45)',
};

export const palettes = {
  dark,
  light: {
    ...dark,
    ink: '#F6F4EF', panel: '#FFFFFF', panel2: '#ECE8E1', line: '#DEDAD1',
    mute: '#666B7E', dim: '#8F95A8',
    gold: '#E8920A', gold2: '#E5740B', teal: '#0B9680', coral: '#E5384F', violet: '#6D5BF0',
    primary: '#E8920A', primaryHover: '#D98309', primaryPressed: '#C97708',
    primaryMuted: 'rgba(232, 146, 10, 0.14)',
    gradient: ['#E8920A', '#E5740B'] as const,
    gradientHot: ['#E5384F', '#E5740B'] as const,
    accent: '#6D5BF0', accent2: '#E5384F', warning: '#E8920A',
    secondary: '#FFFFFF', galactic: '#ECE8E1',
    bg: '#F6F4EF', surface: '#FFFFFF', surfaceElevated: '#ECE8E1', surfaceHover: '#E4DFD6',
    text: '#15151B', textSecondary: '#3F4454', muted: '#666B7E',
    border: '#DEDAD1', borderSubtle: '#ECE8E1',
    success: '#0B9680', danger: '#E5384F', tabInactive: '#666B7E',
    onPrimary: '#2A1700', onTeal: '#FFFFFF',
    overlay: 'rgba(0, 0, 0, 0.5)', shadow: 'rgba(21, 21, 27, 0.08)',
  },
};

export type ThemeColors = typeof palettes.dark;
export type ThemeMode = keyof typeof palettes;

/** Legacy export so existing screens keep working while we migrate */
export const colors: ThemeColors = palettes.dark;

/* ------------------------------------------------------------------ */
/*  Typography (Inter). Scale from the guide.                          */
/* ------------------------------------------------------------------ */
export const type = {
  display: { fontSize: 30, fontWeight: '800' as const, letterSpacing: -0.6, lineHeight: 36 },
  h1:      { fontSize: 25, fontWeight: '800' as const, letterSpacing: -0.5, lineHeight: 31 },
  h2:      { fontSize: 19, fontWeight: '700' as const, letterSpacing: -0.3, lineHeight: 25 },
  h3:      { fontSize: 15.5, fontWeight: '700' as const, letterSpacing: -0.1, lineHeight: 21 },
  body:    { fontSize: 15.5, fontWeight: '500' as const, lineHeight: 22 },
  bodyBold:{ fontSize: 15.5, fontWeight: '600' as const, lineHeight: 22 },
  caption: { fontSize: 12.5, fontWeight: '500' as const, lineHeight: 17 },
  micro:   { fontSize: 11, fontWeight: '700' as const, letterSpacing: 0.4, lineHeight: 14 },
  stat:    { fontSize: 26, fontWeight: '800' as const, letterSpacing: -0.5, lineHeight: 32 },
  button:  { fontSize: 16, fontWeight: '700' as const, letterSpacing: -0.1 },
} as const;

/* ------------------------------------------------------------------ */
/*  Spacing, radii and control sizes                                   */
/* ------------------------------------------------------------------ */
export const spacing = {
  xxs: 2, xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 44, xxxl: 64,
} as const;

export const radii = {
  xs: 6, sm: 11, md: 16, lg: 20, xl: 26, xxl: 36, full: 999,
} as const;

/** Control sizes from the component table */
export const sizes = {
  button: 54, buttonCompact: 44, input: 56, touch: 44, iconWell: 36,
  topBar: 44, tabBar: 86, tabBarAndroid: 70, segmented: 40,
  icon: 24, iconRow: 21, switchW: 38, switchH: 22,
} as const;

/* ------------------------------------------------------------------ */
/*  Shadows – soft, modern, theme-aware                                */
/* ------------------------------------------------------------------ */
export const shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 16,
    elevation: 8,
  },
  glow: (color: string = '#FFB429') => ({
    shadowColor: color,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 6,
  }),
} as const;

/* ------------------------------------------------------------------ */
/*  Layout helpers – mobile-first & highly responsive                  */
/* ------------------------------------------------------------------ */
export function useLayout() {
  const { width, height } = useWindowDimensions();

  return useMemo(() => {
    const isPhone     = width < 360;
    const isCompact   = width < 480;
    const isTablet    = width >= 768;
    const isLandscape = width > height;

    const contentMax    = isTablet ? 640 : width;
    const horizontalPad = isPhone ? 14 : isTablet ? 28 : 18;
    const columns       = isTablet ? 3 : isCompact ? 2 : 2;
    const fontScale     = Math.min(PixelRatio.getFontScale(), 1.3);

    return {
      width,
      height,
      isPhone,
      isCompact,
      isTablet,
      isLandscape,
      contentMax,
      horizontalPad,
      columns,
      fontScale,
      isIOS: Platform.OS === 'ios',
      isAndroid: Platform.OS === 'android',
      // Handy derived values
      bottomSafe: Platform.OS === 'ios' ? 34 : 16,
      topSafe: Platform.OS === 'ios' ? 44 : 24,
    };
  }, [width, height]);
}

/** Scale a font size while respecting system accessibility settings */
export function scaleFont(size: number, fontScale = 1) {
  return Math.round(size * Math.min(fontScale, 1.25));
}

/** Quick helper for consistent horizontal padding */
export function contentPadding(horizontalPad: number) {
  return { paddingHorizontal: horizontalPad };
}

/* ------------------------------------------------------------------ */
/*  Animation presets (for use with Reanimated / Moti / etc.)          */
/* ------------------------------------------------------------------ */
export const motion = {
  spring: { damping: 18, stiffness: 220, mass: 0.9 },
  springSoft: { damping: 22, stiffness: 160, mass: 1 },
  timingFast: 180,
  timingMed: 280,
  timingSlow: 420,
} as const;
