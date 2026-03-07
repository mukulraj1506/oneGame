import { Tabs } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { theme } from '@/constants/theme';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Logo } from '@/components/Logo';

function HeaderProfileButton() {
  const router = useRouter();
  const isDark = useColorScheme() === 'dark';
  return (
    <Pressable
      onPress={() => router.push('/(tabs)/profile')}
      style={({ pressed }) => [styles.headerProfileBtn, pressed && styles.headerProfileBtnPressed]}
      accessibilityLabel="Profile"
    >
      <MaterialIcons
        name="person"
        size={26}
        color={isDark ? theme.colors.textDark : theme.colors.text}
      />
    </Pressable>
  );
}

function HeaderLeft() {
  const isDark = useColorScheme() === 'dark';
  return (
    <View style={styles.headerLeft}>
      <Logo size="small" variant={isDark ? 'dark' : 'light'} horizontal />
    </View>
  );
}

export default function TabLayout() {
  const isDark = useColorScheme() === 'dark';
  return (
    <Tabs
      screenOptions={{
        headerShown: true,
        headerShadowVisible: false,
        headerStyle: {
          backgroundColor: isDark ? theme.colors.backgroundDark : theme.colors.background,
        },
        headerTintColor: isDark ? theme.colors.textDark : theme.colors.text,
        headerTitle: '',
        headerLeft: () => <HeaderLeft />,
        headerRight: () => <HeaderProfileButton />,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: isDark
          ? theme.colors.textSecondaryDark
          : theme.colors.textSecondary,
        tabBarStyle: {
          backgroundColor: isDark ? theme.colors.surfaceDark : theme.colors.surface,
          borderTopColor: isDark ? theme.colors.borderDark : theme.colors.border,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Events near me',
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="event" size={size ?? 24} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="create-event"
        options={{
          title: 'Create event',
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="add-circle-outline" size={size ?? 26} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="created-events"
        options={{
          title: 'My events',
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="event-available" size={size ?? 24} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="messages"
        options={{
          title: 'Messages',
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="message" size={size ?? 24} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="edit-event"
        options={{
          title: 'Edit event',
          href: null,
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="edit" size={size ?? 24} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          href: null,
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="person" size={size ?? 24} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  headerLeft: {
    paddingLeft: 12,
  },
  headerProfileBtn: {
    padding: 8,
  },
  headerProfileBtnPressed: {
    opacity: 0.7,
  },
});
