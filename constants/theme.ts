/**
 * oneGame – Sports Community
 *
 * Single source for app look: change colors and default theme here for app-wide updates.
 * - defaultColorScheme: 'light' | 'dark' – app default appearance
 * - colors: all UI colors (screens, buttons, text) use these keys
 */

/** Logo/asset source – replace with final logo URL when ready */
export const LOGO_SOURCE_URL =
  'https://www.freepik.com/free-photos-vectors/sport-world/2';

/** App default theme – change to 'dark' to make the app dark by default */
export const defaultColorScheme = 'light' as const;

export const theme = {
  colors: {
    /** Primary – field green, energetic and inclusive */
    primary: '#0D7B4C',
    primaryDark: '#065A36',
    /** Backgrounds */
    background: '#F8FAF6',
    backgroundDark: '#0F1412',
    /** Surfaces (cards, modals) */
    surface: '#FFFFFF',
    surfaceDark: '#1A231F',
    /** Accent – warmth and play */
    accent: '#E85D04',
    accentMuted: '#F4A261',
    /** Text */
    text: '#1A231F',
    textSecondary: '#5C6B66',
    textDark: '#F8FAF6',
    textSecondaryDark: '#A8B5B0',
    /** Borders */
    border: '#E2E8E6',
    borderDark: '#2D3B36',
    /** Validation / errors */
    error: '#B91C1C',
    errorMuted: '#FECACA',
    /** Disabled button – visible outline and muted fill */
    buttonDisabledBg: '#E2E8E6',
    buttonDisabledText: '#64748B',
    buttonDisabledBorder: '#94A3B8',
    buttonDisabledBgDark: '#2D3B36',
    buttonDisabledTextDark: '#94A3B8',
    buttonDisabledBorderDark: '#475569',
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },
  typography: {
    /** Intro / hero */
    logo: 42,
    tagline: 18,
    /** General */
    title: 24,
    body: 16,
    caption: 14,
  },
  animation: {
    introDurationMs: 2800,
    outroDurationMs: 600,
  },
} as const;

export type Theme = typeof theme;
