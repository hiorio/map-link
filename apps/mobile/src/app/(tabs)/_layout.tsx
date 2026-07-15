import { Tabs } from 'expo-router';
import { StyleSheet, Text } from 'react-native';
import { colors } from '@/constants/colors';

const icons = { index: '⌖', list: '≡', settings: '•••' } as const;

export default function TabsLayout() {
  return (
    <Tabs screenOptions={({ route }) => ({
      headerShown: false,
      tabBarActiveTintColor: colors.accent,
      tabBarInactiveTintColor: colors.inkMuted,
      tabBarStyle: styles.tabBar,
      tabBarLabelStyle: styles.label,
      tabBarIcon: ({ color }) => <Text style={[styles.icon, { color }]}>{icons[route.name as keyof typeof icons] ?? '•'}</Text>,
    })}>
      <Tabs.Screen name="index" options={{ title: '지도' }} />
      <Tabs.Screen name="list" options={{ title: '목록' }} />
      <Tabs.Screen name="settings" options={{ title: '설정' }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: { height: 72, paddingTop: 7, paddingBottom: 10, borderTopColor: colors.line, backgroundColor: colors.surface },
  label: { fontSize: 11, fontWeight: '700' },
  icon: { fontSize: 24, fontWeight: '800', lineHeight: 27 },
});
