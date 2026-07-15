import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { PlaceRepositoryProvider } from '@/data/place-repository';
import { colors } from '@/constants/colors';

export default function RootLayout() {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: { queries: { retry: 1, staleTime: 30_000 } },
  }));
  return (
    <QueryClientProvider client={queryClient}>
      <PlaceRepositoryProvider>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerStyle: { backgroundColor: colors.background }, headerShadowVisible: false, headerTintColor: colors.ink }}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="handle-share" options={{ title: '게시물에서 장소 찾기', gestureEnabled: false }} />
          <Stack.Screen name="search" options={{ title: '장소 찾기' }} />
          <Stack.Screen name="save" options={{ title: '장소 저장' }} />
          <Stack.Screen name="place/[id]" options={{ title: '장소 상세' }} />
        </Stack>
      </PlaceRepositoryProvider>
    </QueryClientProvider>
  );
}
