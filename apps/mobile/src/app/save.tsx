import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { Button } from '@/components/Button';
import { PlaceCard } from '@/components/PlaceCard';
import { Screen } from '@/components/Screen';
import { colors } from '@/constants/colors';
import { usePlaceRepository } from '@/data/place-repository';
import { useImportStore } from '@/store/import-store';

export default function SaveScreen() {
  const router = useRouter();
  const selectedPlace = useImportStore((state) => state.selectedPlace);
  const sourceUrl = useImportStore((state) => state.sourceUrl);
  const sharedText = useImportStore((state) => state.sharedText);
  const resetImport = useImportStore((state) => state.reset);
  const { savePlace } = usePlaceRepository();
  const [memo, setMemo] = useState('');
  const [saving, setSaving] = useState(false);
  const [duplicateId, setDuplicateId] = useState<string>();
  const [error, setError] = useState<string>();

  if (!selectedPlace) {
    return <Screen style={styles.center}><Text style={styles.title}>선택한 장소가 없습니다</Text><Button style={{ marginTop: 18 }} onPress={() => router.replace('/search')}>장소 검색으로 이동</Button></Screen>;
  }

  const save = async () => {
    setSaving(true);
    setError(undefined);
    try {
      const result = await savePlace({
        provider: selectedPlace.provider,
        providerPlaceId: selectedPlace.providerPlaceId,
        name: selectedPlace.name,
        category: selectedPlace.category,
        address: selectedPlace.address,
        roadAddress: selectedPlace.roadAddress,
        latitude: selectedPlace.latitude,
        longitude: selectedPlace.longitude,
        phone: selectedPlace.phone,
        providerPlaceUrl: selectedPlace.placeUrl,
        sourceType: sourceUrl || sharedText ? 'instagram' : 'manual',
        sourceUrl,
        sourceSharedText: sharedText,
        memo: memo.trim() || undefined,
      });
      if (result.kind === 'duplicate') {
        setDuplicateId(result.place.id);
        return;
      }
      resetImport();
      router.replace(`/place/${result.place.id}`);
    } catch {
      setError('장소를 저장하지 못했습니다. 다시 시도해 주세요.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen scroll>
      <Text style={styles.eyebrow}>FINAL CHECK</Text>
      <Text style={styles.title}>이 장소를 저장할까요?</Text>
      <View style={styles.place}><PlaceCard place={selectedPlace} /></View>

      <Text style={styles.label}>메모</Text>
      <TextInput
        value={memo}
        onChangeText={setMemo}
        placeholder="예: 감자치즈 베이글 먹기"
        placeholderTextColor="#A49489"
        multiline
        maxLength={500}
        style={styles.memo}
      />
      {sourceUrl ? <View style={styles.source}><Text style={styles.sourceIcon}>◎</Text><Text style={styles.sourceText}>원본 Instagram 게시물 링크가 함께 저장됩니다.</Text></View> : null}
      {duplicateId ? (
        <View style={styles.warning}>
          <Text style={styles.warningTitle}>이미 저장한 장소입니다</Text>
          <Text style={styles.warningBody}>중복으로 저장하지 않았습니다. 기존 장소에서 메모를 수정할 수 있어요.</Text>
          <Button variant="secondary" style={{ marginTop: 12 }} onPress={() => router.replace(`/place/${duplicateId}`)}>기존 장소 보기</Button>
        </View>
      ) : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {!duplicateId ? <Button loading={saving} style={styles.save} onPress={() => void save()}>저장하기</Button> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center', padding: 24 },
  eyebrow: { marginTop: 8, color: colors.accent, fontSize: 10, fontWeight: '900', letterSpacing: 1.4 },
  title: { marginTop: 5, color: colors.ink, fontSize: 27, fontWeight: '900', letterSpacing: -0.9 },
  place: { marginTop: 22 },
  label: { marginTop: 26, marginBottom: 9, color: colors.ink, fontSize: 14, fontWeight: '800' },
  memo: { minHeight: 112, padding: 15, borderRadius: 16, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface, color: colors.ink, fontSize: 15, textAlignVertical: 'top' },
  source: { marginTop: 14, flexDirection: 'row', gap: 9, alignItems: 'center', padding: 13, borderRadius: 14, backgroundColor: colors.surfaceMuted },
  sourceIcon: { color: colors.accent, fontSize: 19 },
  sourceText: { flex: 1, color: colors.inkMuted, fontSize: 12 },
  warning: { marginTop: 18, padding: 16, borderRadius: 16, backgroundColor: '#FFF7E6', borderWidth: 1, borderColor: '#FAD7A0' },
  warningTitle: { color: colors.ink, fontWeight: '900' },
  warningBody: { marginTop: 6, color: colors.inkMuted, fontSize: 13, lineHeight: 19 },
  error: { color: colors.danger, marginTop: 14 },
  save: { marginTop: 22 },
});
