import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { theme } from '@/constants/theme';

interface LogoProps {
  size?: 'small' | 'medium' | 'large';
  variant?: 'light' | 'dark';
}

const sizeMap = {
  small: { container: 48, text: 22 },
  medium: { container: 72, text: 32 },
  large: { container: 100, text: 42 },
};

/**
 * oneGame logo component.
 * Logo asset source: constants/theme.ts → LOGO_SOURCE_URL (replace when final asset is ready).
 */
export function Logo({ size = 'medium', variant = 'light' }: LogoProps) {
  const { container: ballSize, text: fontSize } = sizeMap[size];
  const isDark = variant === 'dark';

  return (
    <View style={styles.wrapper}>
      <View
        style={[
          styles.ball,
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
  ball: {
    marginBottom: theme.spacing.sm,
  },
  text: {
    fontWeight: '800',
    letterSpacing: 0.5,
  },
});
