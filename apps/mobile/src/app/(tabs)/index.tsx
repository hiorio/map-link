import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { PlaceCard } from '@/components/PlaceCard';
import { PlaceMap, type PlaceMapHandle } from '@/components/PlaceMap';
import { Screen } from '@/components/Screen';
import { colors } from '@/constants/colors';
import { usePlaceRepository } from '@/data/place-repository';
import type { SavedPlace } from '@/types/place';

export default function MapScreen() {
  const router = useRouter();
  const { places } = usePlaceRepository();
  const [selected, setSelected] = useState<SavedPlace>();
  const mapRef = useRef<PlaceMapHandle>(null);

  return (
    <Screen>
      <View style={styles.header}>
        <View>
          <Text style={styles.eyebrow}>MY FOOD ATLAS</Text>
          <Text style={styles.title}>내 맛집 지도</Text>
        </View>
        <Pressable style={styles.searchButton} onPress={() => router.push('/search')}>
          <Text style={styles.searchIcon}>⌕</Text>
        </Pressable>
      </View>
      <View style={styles.mapWrap}>
        <PlaceMap ref={mapRef} places={places} selectedId={selected?.id} onSelect={setSelected} />
        <View style={styles.countPill}><Text style={styles.countText}>{places.length}곳 저장됨</Text></View>
        {selected ? (
          <View style={styles.selectedCard}>
            <PlaceCard compact place={selected} onPress={() => router.push(`/place/${selected.id}`)} />
          </View>
        ) : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { height: 86, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: colors.background },
  eyebrow: { color: colors.accent, fontSize: 10, fontWeight: '900', letterSpacing: 1.4, marginBottom: 3 },
  title: { color: colors.ink, fontSize: 26, fontWeight: '900', letterSpacing: -0.8 },
  searchButton: { width: 46, height: 46, borderRadius: 17, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  searchIcon: { fontSize: 26, color: colors.ink, lineHeight: 28 },
  mapWrap: { flex: 1, overflow: 'hidden' },
  countPill: { position: 'absolute', left: 16, top: 16, paddingHorizontal: 13, paddingVertical: 9, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.94)' },
  countText: { color: colors.ink, fontSize: 12, fontWeight: '800' },
  selectedCard: { position: 'absolute', bottom: 18, left: 14, right: 14, shadowColor: colors.shadow, shadowOpacity: 0.16, shadowRadius: 16, elevation: 5 },
});
