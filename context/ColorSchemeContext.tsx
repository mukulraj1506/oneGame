import { defaultColorScheme } from '@/constants/theme';
import React, { createContext, useCallback, useContext, useState } from 'react';

type ColorScheme = 'light' | 'dark';

interface ColorSchemeContextValue {
  colorScheme: ColorScheme;
  setColorScheme: (scheme: ColorScheme) => void;
}

const ColorSchemeContext = createContext<ColorSchemeContextValue | null>(null);

export function ColorSchemeProvider({ children }: { children: React.ReactNode }) {
  const [colorScheme, setColorSchemeState] = useState<ColorScheme>(defaultColorScheme);
  const setColorScheme = useCallback((scheme: ColorScheme) => setColorSchemeState(scheme), []);
  return (
    <ColorSchemeContext.Provider value={{ colorScheme, setColorScheme }}>
      {children}
    </ColorSchemeContext.Provider>
  );
}

export function useColorSchemeContext(): ColorSchemeContextValue {
  const ctx = useContext(ColorSchemeContext);
  if (!ctx) {
    return {
      colorScheme: defaultColorScheme,
      setColorScheme: () => {},
    };
  }
  return ctx;
}
