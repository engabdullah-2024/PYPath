import { Redirect, Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CodeIcon, PathIcon, UserIcon } from '../../components/Icons';
import { useProgress } from '../../store/progress';
import { font, useTheme } from '../../theme';

export default function TabsLayout() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const nickname = useProgress((s) => s.nickname);
  if (!nickname) return <Redirect href="/onboarding" />;
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: t.primary,
        tabBarInactiveTintColor: t.muted,
        tabBarStyle: { backgroundColor: t.surface, borderTopColor: t.line, borderTopWidth: 2, height: 64 + insets.bottom, paddingTop: 6 },
        tabBarLabelStyle: { fontFamily: font.bold, fontSize: 12 },
        sceneStyle: { backgroundColor: t.bg },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Learn', tabBarIcon: ({ color }) => <PathIcon color={String(color)} /> }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile', tabBarIcon: ({ color }) => <UserIcon color={String(color)} /> }} />
      <Tabs.Screen name="dev" options={{ title: 'Developer', tabBarIcon: ({ color }) => <CodeIcon color={String(color)} /> }} />
    </Tabs>
  );
}
