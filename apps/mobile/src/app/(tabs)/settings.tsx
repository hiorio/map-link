import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { API_URL, getHealth } from '@/api/client';
import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { colors } from '@/constants/colors';

export default function SettingsScreen() {
  const router = useRouter();
  const health = useQuery({ queryKey: ['health'], queryFn: getHealth, retry: false });
  return (
    <Screen scroll>
      <Text style={styles.eyebrow}>LOCAL MVP</Text>
      <Text style={styles.title}>설정과 테스트</Text>
      <Text style={styles.lead}>실제 배포 없이 브라우저에서 공유 → 검색 → 저장 흐름을 확인할 수 있습니다.</Text>

      <View style={styles.card}>
        <View style={styles.statusRow}>
          <View style={[styles.dot, { backgroundColor: health.isSuccess ? colors.green : health.isError ? colors.danger : '#D99A28' }]} />
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle}>로컬 API 서버</Text>
            <Text style={styles.mono}>{API_URL}</Text>
          </View>
          <Text style={styles.badge}>{health.data?.placeProvider ?? (health.isPending ? '확인 중' : '오프라인')}</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>공유 흐름 시뮬레이션</Text>
      <View style={styles.stack}>
        <Button onPress={() => router.push({ pathname: '/handle-share', params: { demo: 'text' } })}>
          텍스트가 있는 Instagram 공유
        </Button>
        <Button variant="secondary" onPress={() => router.push({ pathname: '/handle-share', params: { demo: 'url-only' } })}>
          URL만 있는 공유 · 수동 검색 확인
        </Button>
        <Button variant="ghost" onPress={() => router.push('/search')}>장소 직접 검색</Button>
      </View>

      <View style={styles.note}>
        <Text style={styles.noteTitle}>현재 로컬 테스트 방식</Text>
        <Text style={styles.noteText}>• 웹 저장소: 브라우저 localStorage</Text>
        <Text style={styles.noteText}>• iOS/Android 저장소: Expo SQLite</Text>
        <Text style={styles.noteText}>• 장소 검색: 서버 mock 모드</Text>
        <Text style={styles.noteText}>• 네이티브 공유: Development Build에서 활성화</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  eyebrow: { marginTop: 12, color: colors.accent, fontSize: 11, fontWeight: '900', letterSpacing: 1.5 },
  title: { marginTop: 5, color: colors.ink, fontSize: 29, fontWeight: '900', letterSpacing: -1 },
  lead: { marginTop: 10, color: colors.inkMuted, fontSize: 14, lineHeight: 22 },
  card: { marginTop: 24, padding: 17, borderRadius: 18, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  cardTitle: { color: colors.ink, fontSize: 15, fontWeight: '800' },
  mono: { marginTop: 3, color: colors.inkMuted, fontSize: 11 },
  badge: { color: colors.green, fontSize: 11, fontWeight: '800', paddingHorizontal: 10, paddingVertical: 6, backgroundColor: '#E9F5F0', borderRadius: 12 },
  sectionTitle: { marginTop: 28, marginBottom: 12, color: colors.ink, fontSize: 16, fontWeight: '900' },
  stack: { gap: 10 },
  note: { marginTop: 24, padding: 18, borderRadius: 18, backgroundColor: colors.surfaceMuted, gap: 6 },
  noteTitle: { color: colors.ink, fontWeight: '800', marginBottom: 4 },
  noteText: { color: colors.inkMuted, fontSize: 13, lineHeight: 19 },
});
