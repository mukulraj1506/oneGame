import { useColorSchemeContext } from '@/context/ColorSchemeContext';
import { useEffect, useState } from 'react';

/**
 * Web: avoid hydration mismatch by returning a stable value until hydrated, then context.
 */
export function useColorScheme(): 'light' | 'dark' {
  const [hasHydrated, setHasHydrated] = useState(false);
  const { colorScheme } = useColorSchemeContext();

  useEffect(() => {
    setHasHydrated(true);
  }, []);

  if (!hasHydrated) return 'light';
  return colorScheme;
}
