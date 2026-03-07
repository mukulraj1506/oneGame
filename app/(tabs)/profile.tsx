import { useColorSchemeContext } from '@/context/ColorSchemeContext';
import { theme } from '@/constants/theme';
import { useColorScheme } from '@/hooks/useColorScheme';
import { MaterialIcons } from '@expo/vector-icons';
import { StyleSheet, Switch, Text, View } from 'react-native';

export default function ProfileScreen() {
  const colorScheme = useColorScheme();
  const { setColorScheme } = useColorSchemeContext();
  const isDark = colorScheme === 'dark';

  return (
    <View style={[styles.container, isDark && styles.containerDark]}>
      <View style={[styles.section, isDark && styles.sectionDark]}>
        <Text style={[styles.sectionLabel, isDark && styles.sectionLabelDark]}>
          Appearance
        </Text>
        <View style={[styles.row, isDark && styles.rowDark]}>
          <Text style={[styles.rowLabel, isDark && styles.rowLabelDark]}>Theme</Text>
          <View style={styles.toggleWrap}>
            <Text
              style={[
                styles.toggleOption,
                isDark && styles.toggleOptionDark,
                !isDark && styles.toggleOptionActive,
              ]}
            >
              Light
            </Text>
            <Switch
              value={isDark}
              onValueChange={(value) => setColorScheme(value ? 'dark' : 'light')}
              trackColor={{
                false: theme.colors.border,
                true: theme.colors.primaryDark,
              }}
              thumbColor="#fff"
            />
            <Text
              style={[
                styles.toggleOption,
                isDark && styles.toggleOptionDark,
                isDark && styles.toggleOptionActive,
              ]}
            >
              Dark
            </Text>
          </View>
        </View>
      </View>
      <View style={[styles.placeholder, isDark && styles.placeholderDark]}>
        <MaterialIcons
          name="person"
          size={48}
          color={isDark ? theme.colors.textSecondaryDark : theme.colors.textSecondary}
        />
        <Text style={[styles.placeholderText, isDark && styles.placeholderTextDark]}>
          Your profile and settings will show here.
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
  section: {
    paddingHorizontal: theme.spacing.md,
    paddingTop: theme.spacing.sm,
    paddingBottom: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  sectionDark: {
    borderBottomColor: theme.colors.borderDark,
  },
  sectionLabel: {
    fontSize: theme.typography.caption,
    fontWeight: '600',
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.sm,
  },
  sectionLabelDark: {
    color: theme.colors.textSecondaryDark,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: theme.colors.surface,
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.md,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  rowDark: {
    backgroundColor: theme.colors.surfaceDark,
    borderColor: theme.colors.borderDark,
  },
  rowLabel: {
    fontSize: theme.typography.body,
    fontWeight: '500',
    color: theme.colors.text,
  },
  rowLabelDark: {
    color: theme.colors.textDark,
  },
  toggleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  toggleOption: {
    fontSize: theme.typography.caption,
    color: theme.colors.textSecondary,
  },
  toggleOptionDark: {
    color: theme.colors.textSecondaryDark,
  },
  toggleOptionActive: {
    color: theme.colors.primary,
    fontWeight: '600',
  },
  placeholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.xl,
    paddingTop: theme.spacing.sm,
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
