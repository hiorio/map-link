import * as Linking from 'expo-linking';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { colors } from '@/constants/colors';
import { usePlaceRepository } from '@/data/place-repository';
import { openExternalMap, type MapProvider } from '@/services/external-maps';

export default function PlaceDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getPlace, loading, updateMemo, deletePlace } = usePlaceRepository();
  const place = getPlace(id);
  const [memo, setMemo] = useState(place?.memo ?? '');
  const [editing, setEditing] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  useEffect(() => setMemo(place?.memo ?? ''), [place?.memo]);

  if (loading) return <Screen style={styles.center}><Text style={styles.muted}>장소를 불러오는 중...</Text></Screen>;
  if (!place) return <Screen style={styles.center}><Text style={styles.title}>장소를 찾을 수 없습니다</Text><Button style={{ marginTop: 18 }} onPress={() => router.replace('/')}>지도로 돌아가기</Button></Screen>;

  const saveMemo = async () => {
    await updateMemo(place.id, memo);
    setEditing(false);
  };
  const openMap = async (provider: MapProvider) => {
    try { await openExternalMap(place, provider); } catch { /* The platform has already tried the web fallback. */ }
  };
  const remove = async () => {
    await deletePlace(place.id);
    router.replace('/');
  };

  return (
    <Screen scroll>
      <View style={styles.hero}>
        <Text style={styles.pin}>●</Text>
        <Text style={styles.title}>{place.name}</Text>
        {place.category ? <Text style={styles.category}>{place.category}</Text> : null}
      </View>

      <View style={styles.infoCard}>
        <Info label="도로명" value={place.roadAddress} />
        <Info label="지번" value={place.address} />
        <Info label="전화" value={place.phone} />
        <Info label="저장일" value={new Intl.DateTimeFormat('ko-KR', { dateStyle: 'long' }).format(new Date(place.createdAt))} />
      </View>

      <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>내 메모</Text><Text onPress={() => setEditing(!editing)} style={styles.edit}>{editing ? '취소' : '수정'}</Text></View>
      {editing ? (
        <View style={styles.editBox}>
          <TextInput value={memo} onChangeText={setMemo} multiline maxLength={500} placeholder="이 장소에서 먹고 싶은 메뉴를 적어보세요" style={styles.memoInput} />
          <Button onPress={() => void saveMemo()}>메모 저장</Button>
        </View>
      ) : <Text style={[styles.memoText, !place.memo && styles.muted]}>{place.memo || '아직 작성한 메모가 없습니다.'}</Text>}

      <Text style={styles.sectionTitle}>지도에서 열기</Text>
      <View style={styles.mapButtons}>
        <Button variant="secondary" style={styles.mapButton} onPress={() => void openMap('kakao')}>카카오맵</Button>
        <Button variant="secondary" style={styles.mapButton} onPress={() => void openMap('naver')}>네이버지도</Button>
        <Button variant="secondary" style={styles.mapButton} onPress={() => void openMap('google')}>Google</Button>
      </View>

      {place.sourceUrl ? (
        <Button variant="ghost" style={styles.sourceButton} onPress={() => void Linking.openURL(place.sourceUrl!)}>원본 Instagram 게시물 열기 ↗</Button>
      ) : null}

      {confirmingDelete ? (
        <View style={styles.deleteConfirm}>
          <Text style={styles.deleteTitle}>이 장소를 삭제할까요?</Text>
          <Text style={styles.deleteBody}>삭제한 장소와 메모는 복구할 수 없습니다.</Text>
          <View style={styles.deleteRow}><Button variant="secondary" style={styles.deleteButton} onPress={() => setConfirmingDelete(false)}>취소</Button><Button variant="danger" style={styles.deleteButton} onPress={() => void remove()}>삭제</Button></View>
        </View>
      ) : <Button variant="danger" style={styles.deleteTrigger} onPress={() => setConfirmingDelete(true)}>저장 장소 삭제</Button>}
    </Screen>
  );
}

function Info({ label, value }: { label: string; value?: string }) {
  if (!value) return null;
  return <View style={styles.infoRow}><Text style={styles.infoLabel}>{label}</Text><Text selectable style={styles.infoValue}>{value}</Text></View>;
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center', padding: 24 },
  hero: { alignItems: 'center', paddingVertical: 20 },
  pin: { color: colors.accent, fontSize: 34, marginBottom: 8 },
  title: { color: colors.ink, fontSize: 27, fontWeight: '900', letterSpacing: -0.9, textAlign: 'center' },
  category: { marginTop: 8, color: colors.green, fontSize: 13, fontWeight: '700' },
  infoCard: { marginTop: 8, padding: 17, borderRadius: 18, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface, gap: 13 },
  infoRow: { flexDirection: 'row', gap: 14 },
  infoLabel: { width: 48, color: colors.inkMuted, fontSize: 12, fontWeight: '700' },
  infoValue: { flex: 1, color: colors.ink, fontSize: 13, lineHeight: 18 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 26, marginBottom: 10 },
  sectionTitle: { color: colors.ink, fontSize: 16, fontWeight: '900', marginTop: 26, marginBottom: 10 },
  edit: { color: colors.accentDark, fontSize: 13, fontWeight: '800' },
  memoText: { color: colors.ink, fontSize: 14, lineHeight: 21, padding: 16, borderRadius: 16, backgroundColor: colors.surfaceMuted },
  muted: { color: colors.inkMuted },
  editBox: { gap: 10 },
  memoInput: { minHeight: 100, textAlignVertical: 'top', padding: 14, borderRadius: 15, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface, color: colors.ink },
  mapButtons: { flexDirection: 'row', gap: 8 },
  mapButton: { flex: 1, paddingHorizontal: 4 },
  sourceButton: { marginTop: 18 },
  deleteTrigger: { marginTop: 30 },
  deleteConfirm: { marginTop: 28, padding: 17, backgroundColor: '#FFF1F0', borderRadius: 17, borderWidth: 1, borderColor: '#FECDCA' },
  deleteTitle: { color: colors.danger, fontWeight: '900' },
  deleteBody: { marginTop: 5, color: colors.inkMuted, fontSize: 13 },
  deleteRow: { flexDirection: 'row', gap: 8, marginTop: 14 },
  deleteButton: { flex: 1 },
});
