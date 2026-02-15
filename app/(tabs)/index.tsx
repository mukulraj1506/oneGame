import { Logo } from '@/components/Logo';
import { theme } from '@/constants/theme';
import { useColorScheme } from '@/hooks/useColorScheme';
import { StyleSheet, Text, View } from 'react-native';

export default function HomeScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  return (
    <View style={[styles.container, isDark && styles.containerDark]}>
      <Logo size="medium" variant={isDark ? 'dark' : 'light'} />
      <Text style={[styles.tagline, isDark && styles.taglineDark]}>
        Your playground. Your playpals. Play when you want.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.background,
    padding: theme.spacing.lg,
  },
  containerDark: {
    backgroundColor: theme.colors.backgroundDark,
  },
  tagline: {
    marginTop: theme.spacing.lg,
    fontSize: theme.typography.body,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    maxWidth: 280,
  },
  taglineDark: {
    color: theme.colors.textSecondaryDark,
  },
});
