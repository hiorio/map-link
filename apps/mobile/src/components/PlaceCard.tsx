import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '@/constants/colors';
import type { PlaceItem, SavedPlace } from '@/types/place';

type Props = {
  place: PlaceItem | SavedPlace;
  onPress?: () => void;
  compact?: boolean;
  rightLabel?: string;
};

export function PlaceCard({ place, onPress, compact, rightLabel }: Props) {
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [styles.card, compact && styles.compact, pressed && styles.pressed]}
    >
      <View style={styles.icon}><Text style={styles.iconText}>●</Text></View>
      <View style={styles.copy}>
        <View style={styles.titleRow}>
          <Text numberOfLines={1} style={styles.name}>{place.name}</Text>
          {rightLabel ? <Text style={styles.rightLabel}>{rightLabel}</Text> : null}
        </View>
        <Text numberOfLines={1} style={styles.address}>{place.roadAddress ?? place.address ?? '주소 정보 없음'}</Text>
        {place.category ? <Text numberOfLines={1} style={styles.category}>{place.category}</Text> : null}
        {'memo' in place && place.memo ? <Text numberOfLines={1} style={styles.memo}>“{place.memo}”</Text> : null}
      </View>
      {onPress ? <Text style={styles.chevron}>›</Text> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16,
    borderWidth: 1, borderColor: colors.line, borderRadius: 18, backgroundColor: colors.surface,
  },
  compact: { padding: 14 },
  pressed: { opacity: 0.72 },
  icon: { width: 38, height: 38, borderRadius: 14, backgroundColor: colors.accentSoft, alignItems: 'center', justifyContent: 'center' },
  iconText: { color: colors.accent, fontSize: 16 },
  copy: { flex: 1, gap: 4 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  name: { flex: 1, color: colors.ink, fontSize: 16, fontWeight: '800' },
  address: { color: colors.inkMuted, fontSize: 13 },
  category: { color: colors.green, fontSize: 12, fontWeight: '600' },
  memo: { color: colors.accentDark, fontSize: 12, marginTop: 2 },
  rightLabel: { color: colors.inkMuted, fontSize: 11 },
  chevron: { color: colors.inkMuted, fontSize: 28, lineHeight: 28 },
});
