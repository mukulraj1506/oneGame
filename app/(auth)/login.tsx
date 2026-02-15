import { Logo } from '@/components/Logo';
import { theme } from '@/constants/theme';
import { useColorScheme } from '@/hooks/useColorScheme';
import { router } from 'expo-router';
import { FontAwesome5, MaterialIcons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export default function LoginScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const handleGoogleSignIn = () => {
    // TODO: wire Google sign-in
    router.replace('/(tabs)');
  };

  const handleMobileSignIn = () => {
    router.push('/phone');
  };

  return (
    <View style={[styles.screen, isDark && styles.screenDark]}>
      <View style={styles.content}>
        <Logo size="medium" variant={isDark ? 'dark' : 'light'} />
        <Text style={[styles.heading, isDark && styles.headingDark]}>
          Welcome to oneGame
        </Text>
        <Text style={[styles.subtext, isDark && styles.subtextDark]}>
          Sign in to find playpals, venues, and your next game.
        </Text>

        <View style={styles.actions}>
          <Pressable
            style={({ pressed }) => [
              styles.button,
              styles.buttonGoogle,
              isDark && styles.buttonGoogleDark,
              pressed && styles.buttonPressed,
            ]}
            onPress={handleGoogleSignIn}
            accessibilityLabel="Sign in with Google"
          >
            <FontAwesome5
              name="google"
              size={20}
              color={isDark ? theme.colors.textDark : theme.colors.text}
            />
            <Text style={[styles.buttonText, isDark && styles.buttonTextDark]}>
              Continue with Google
            </Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.button,
              styles.buttonMobile,
              isDark && styles.buttonMobileDark,
              pressed && styles.buttonPressed,
            ]}
            onPress={handleMobileSignIn}
            accessibilityLabel="Sign in with mobile number"
          >
            <MaterialIcons
              name="phone-android"
              size={22}
              color={isDark ? theme.colors.textDark : theme.colors.text}
            />
            <Text style={[styles.buttonText, isDark && styles.buttonTextDark]}>
              Continue with mobile number
            </Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.lg,
  },
  screenDark: {
    backgroundColor: theme.colors.backgroundDark,
  },
  content: {
    width: '100%',
    maxWidth: 340,
    alignItems: 'center',
  },
  heading: {
    marginTop: theme.spacing.xl,
    fontSize: theme.typography.title,
    fontWeight: '700',
    color: theme.colors.text,
  },
  headingDark: {
    color: theme.colors.textDark,
  },
  subtext: {
    marginTop: theme.spacing.sm,
    fontSize: theme.typography.body,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
  subtextDark: {
    color: theme.colors.textSecondaryDark,
  },
  actions: {
    marginTop: theme.spacing.xxl,
    width: '100%',
    gap: theme.spacing.md,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.sm,
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.lg,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  buttonGoogle: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
  },
  buttonGoogleDark: {
    backgroundColor: theme.colors.surfaceDark,
    borderColor: theme.colors.borderDark,
  },
  buttonMobile: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  buttonMobileDark: {
    backgroundColor: theme.colors.primaryDark,
    borderColor: theme.colors.primaryDark,
  },
  buttonText: {
    fontSize: theme.typography.body,
    fontWeight: '600',
    color: theme.colors.text,
  },
  buttonTextDark: {
    color: theme.colors.textDark,
  },
  buttonPressed: {
    opacity: 0.85,
  },
});
