import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { theme } from '@/constants/theme';

interface LogoProps {
  size?: 'small' | 'medium' | 'large';
  variant?: 'light' | 'dark';
  /** When true, circle and text are side-by-side (e.g. for header). Default is vertical stack. */
  horizontal?: boolean;
}

const sizeMap = {
  small: { container: 48, text: 22 },
  medium: { container: 72, text: 32 },
  large: { container: 100, text: 42 },
};

const headerSizeMap = {
  small: { container: 28, text: 16 },
  medium: { container: 36, text: 20 },
  large: { container: 44, text: 24 },
};

/**
 * oneGame logo component.
 * Logo asset source: constants/theme.ts → LOGO_SOURCE_URL (replace when final asset is ready).
 */
export function Logo({ size = 'medium', variant = 'light', horizontal = false }: LogoProps) {
  const sizeConfig = horizontal ? headerSizeMap[size] : sizeMap[size];
  const { container: ballSize, text: fontSize } = sizeConfig;
  const isDark = variant === 'dark';

  return (
    <View style={[styles.wrapper, horizontal && styles.wrapperHorizontal]}>
      <View
        style={[
          styles.ball,
          horizontal && styles.ballHorizontal,
          {
            width: ballSize,
            height: ballSize,
            borderRadius: ballSize / 2,
            backgroundColor: isDark ? theme.colors.accentMuted : theme.colors.accent,
          },
        ]}
      />
      <Text
        style={[
          styles.text,
          {
            fontSize,
            color: isDark ? theme.colors.textDark : theme.colors.text,
          },
        ]}
      >
        oneGame
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  wrapperHorizontal: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  ball: {
    marginBottom: theme.spacing.sm,
  },
  ballHorizontal: {
    marginBottom: 0,
  },
  text: {
    fontWeight: '800',
    letterSpacing: 0.5,
  },
});
