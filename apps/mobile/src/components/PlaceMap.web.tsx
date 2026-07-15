import { forwardRef, useImperativeHandle } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '@/constants/colors';
import type { SavedPlace } from '@/types/place';

export type PlaceMapHandle = { moveToCurrentLocation: () => Promise<void> };
type Props = { places: SavedPlace[]; selectedId?: string; onSelect: (place: SavedPlace) => void };

export const PlaceMap = forwardRef<PlaceMapHandle, Props>(function PlaceMap({ places, selectedId, onSelect }, ref) {
  useImperativeHandle(ref, () => ({ moveToCurrentLocation: async () => undefined }));
  return (
    <View style={styles.map}>
      <View style={[styles.road, styles.roadOne]} />
      <View style={[styles.road, styles.roadTwo]} />
      <View style={styles.river} />
      <Text style={styles.label}>LOCAL MAP PREVIEW</Text>
      {places.map((place, index) => {
        const positions = [
          { left: '23%', top: '28%' }, { left: '62%', top: '22%' }, { left: '52%', top: '57%' },
          { left: '18%', top: '67%' }, { left: '78%', top: '54%' }, { left: '40%', top: '40%' },
        ] as const;
        return (
          <Pressable
            key={place.id}
            onPress={() => onSelect(place)}
            style={[styles.pin, positions[index % positions.length], selectedId === place.id && styles.pinSelected]}
          >
            <Text style={styles.pinText}>●</Text>
          </Pressable>
        );
      })}
      {places.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>첫 맛집을 저장해 보세요</Text>
          <Text style={styles.emptyBody}>공유 흐름 테스트 또는 직접 검색으로 시작할 수 있어요.</Text>
        </View>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  map: { flex: 1, minHeight: 360, overflow: 'hidden', backgroundColor: '#E8E1D6' },
  river: { position: 'absolute', width: '130%', height: 54, top: '47%', left: '-15%', backgroundColor: '#BDD9DD', transform: [{ rotate: '-7deg' }] },
  road: { position: 'absolute', width: '140%', height: 18, backgroundColor: '#F8F4ED', borderColor: '#D6CEC2', borderWidth: 1 },
  roadOne: { top: '25%', left: '-20%', transform: [{ rotate: '18deg' }] },
  roadTwo: { top: '66%', left: '-20%', transform: [{ rotate: '-15deg' }] },
  label: { position: 'absolute', left: 16, top: 14, color: '#8B8178', fontSize: 10, fontWeight: '800', letterSpacing: 1.8 },
  pin: { position: 'absolute', width: 34, height: 34, borderRadius: 17, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: colors.accentSoft },
  pinSelected: { transform: [{ scale: 1.25 }], borderColor: colors.accent },
  pinText: { color: colors.accent, fontSize: 18, lineHeight: 20 },
  empty: { position: 'absolute', alignSelf: 'center', top: '36%', padding: 22, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.92)', alignItems: 'center', gap: 6 },
  emptyTitle: { fontSize: 17, fontWeight: '800', color: colors.ink },
  emptyBody: { fontSize: 13, color: colors.inkMuted, textAlign: 'center', maxWidth: 250 },
});
