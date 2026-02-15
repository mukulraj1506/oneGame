import { Logo } from '@/components/Logo';
import { theme } from '@/constants/theme';
import { useColorScheme } from '@/hooks/useColorScheme';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

const INTRO_DURATION = theme.animation.introDurationMs;
const OUTRO_DURATION = theme.animation.outroDurationMs;

export default function IntroScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const logoOpacity = useSharedValue(0);
  const logoScale = useSharedValue(0.6);
  const taglineOpacity = useSharedValue(0);
  const taglineTranslateY = useSharedValue(16);
  const screenOpacity = useSharedValue(1);

  useEffect(() => {
    // Entrance: logo fades in and scales up
    logoOpacity.value = withTiming(1, { duration: 600 });
    logoScale.value = withTiming(1, { duration: 600 });

    // Tagline follows shortly after
    taglineOpacity.value = withDelay(
      400,
      withTiming(1, { duration: 500 })
    );
    taglineTranslateY.value = withDelay(
      400,
      withTiming(0, { duration: 500 })
    );

    // Outro: fade out entire screen then navigate
    const startOutro = () => {
      screenOpacity.value = withTiming(
        0,
        { duration: OUTRO_DURATION },
        (finished) => {
          if (finished) {
            runOnJS(goToLogin)();
          }
        }
      );
    };

    const timeout = setTimeout(startOutro, INTRO_DURATION);
    return () => clearTimeout(timeout);
  }, []);

  const goToLogin = () => {
    router.replace('/login');
  };

  const logoAnimatedStyle = useAnimatedStyle(() => ({
    opacity: logoOpacity.value,
    transform: [{ scale: logoScale.value }],
  }));

  const taglineAnimatedStyle = useAnimatedStyle(() => ({
    opacity: taglineOpacity.value,
    transform: [{ translateY: taglineTranslateY.value }],
  }));

  const screenAnimatedStyle = useAnimatedStyle(() => ({
    opacity: screenOpacity.value,
  }));

  return (
    <Animated.View
      style={[
        styles.screen,
        isDark && styles.screenDark,
        screenAnimatedStyle,
      ]}
    >
      <View style={styles.content}>
        <Animated.View style={logoAnimatedStyle}>
          <Logo size="large" variant={isDark ? 'dark' : 'light'} />
        </Animated.View>
        <Animated.Text
          style={[
            styles.tagline,
            isDark && styles.taglineDark,
            taglineAnimatedStyle,
          ]}
        >
          Happiness is a dish best served on the field.
        </Animated.Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.spacing.lg,
  },
  screenDark: {
    backgroundColor: theme.colors.backgroundDark,
  },
  content: {
    alignItems: 'center',
    maxWidth: 320,
  },
  tagline: {
    marginTop: theme.spacing.xl,
    fontSize: theme.typography.tagline,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 26,
    fontStyle: 'italic',
  },
  taglineDark: {
    color: theme.colors.textSecondaryDark,
  },
});
