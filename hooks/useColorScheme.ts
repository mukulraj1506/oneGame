import { defaultColorScheme } from '@/constants/theme';

/**
 * Returns the app color scheme. Uses defaultColorScheme from theme (single source).
 * Change constants/theme.ts → defaultColorScheme to switch app default.
 */
export function useColorScheme(): 'light' | 'dark' {
  return defaultColorScheme;
}
