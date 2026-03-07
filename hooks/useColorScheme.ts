import { useColorSchemeContext } from '@/context/ColorSchemeContext';

/**
 * Returns the app color scheme. Can be changed via Profile theme toggle.
 */
export function useColorScheme(): 'light' | 'dark' {
  const { colorScheme } = useColorSchemeContext();
  return colorScheme;
}
