import { theme } from '@/constants/theme';
import { useColorScheme } from '@/hooks/useColorScheme';
import { MaterialIcons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

export default function MessagesScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  return (
    <View style={[styles.container, isDark && styles.containerDark]}>
      <View style={[styles.placeholder, isDark && styles.placeholderDark]}>
        <MaterialIcons
          name="message"
          size={48}
          color={isDark ? theme.colors.textSecondaryDark : theme.colors.textSecondary}
        />
        <Text style={[styles.placeholderText, isDark && styles.placeholderTextDark]}>
          Your conversations will show here.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  containerDark: {
    backgroundColor: theme.colors.backgroundDark,
  },
  placeholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.xl,
  },
  placeholderDark: {},
  placeholderText: {
    marginTop: theme.spacing.md,
    fontSize: theme.typography.body,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
  placeholderTextDark: {
    color: theme.colors.textSecondaryDark,
  },
});
