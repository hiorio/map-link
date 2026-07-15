import { useRouter } from 'expo-router';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { PlaceCard } from '@/components/PlaceCard';
import { Screen } from '@/components/Screen';
import { colors } from '@/constants/colors';
import { usePlaceRepository } from '@/data/place-repository';

export default function ListScreen() {
  const router = useRouter();
  const { places } = usePlaceRepository();
  return (
    <Screen>
      <View style={styles.header}>
        <View><Text style={styles.eyebrow}>SAVED PLACES</Text><Text style={styles.title}>저장한 맛집</Text></View>
        <Pressable style={styles.add} onPress={() => router.push('/search')}><Text style={styles.addText}>＋</Text></Pressable>
      </View>
      <FlatList
        data={places}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[styles.list, places.length === 0 && styles.emptyList]}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        renderItem={({ item }) => (
          <PlaceCard
            place={item}
            rightLabel={new Intl.DateTimeFormat('ko-KR', { month: 'short', day: 'numeric' }).format(new Date(item.createdAt))}
            onPress={() => router.push(`/place/${item.id}`)}
          />
        )}
        ListEmptyComponent={(
          <View style={styles.empty}>
            <Text style={styles.emptyMark}>⌖</Text>
            <Text style={styles.emptyTitle}>아직 저장한 장소가 없어요</Text>
            <Text style={styles.emptyBody}>인스타그램 공유 또는 직접 검색으로 첫 장소를 저장해 보세요.</Text>
          </View>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 20, height: 86, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  eyebrow: { color: colors.green, fontSize: 10, fontWeight: '900', letterSpacing: 1.4, marginBottom: 3 },
  title: { color: colors.ink, fontSize: 26, fontWeight: '900', letterSpacing: -0.8 },
  add: { width: 46, height: 46, borderRadius: 17, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  addText: { color: '#FFF', fontSize: 27, lineHeight: 29 },
  list: { paddingHorizontal: 16, paddingBottom: 30 },
  emptyList: { flex: 1, justifyContent: 'center' },
  empty: { alignItems: 'center', padding: 28, gap: 8 },
  emptyMark: { fontSize: 44, color: colors.accent },
  emptyTitle: { color: colors.ink, fontWeight: '800', fontSize: 18 },
  emptyBody: { color: colors.inkMuted, fontSize: 14, lineHeight: 21, textAlign: 'center', maxWidth: 290 },
});
