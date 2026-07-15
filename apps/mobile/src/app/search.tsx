import { useMutation } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Keyboard, StyleSheet, Text, TextInput, View } from 'react-native';
import { searchPlaces } from '@/api/client';
import { Button } from '@/components/Button';
import { PlaceCard } from '@/components/PlaceCard';
import { Screen } from '@/components/Screen';
import { colors } from '@/constants/colors';
import { useImportStore } from '@/store/import-store';

export default function SearchScreen() {
  const router = useRouter();
  const { auto } = useLocalSearchParams<{ auto?: string }>();
  const queries = useImportStore((state) => state.queries);
  const sourceUrl = useImportStore((state) => state.sourceUrl);
  const selectPlace = useImportStore((state) => state.selectPlace);
  const setStatus = useImportStore((state) => state.setStatus);
  const [query, setQuery] = useState(queries[0] ?? '');
  const autoStarted = useRef(false);
  const search = useMutation({ mutationFn: searchPlaces });

  const submit = (value = query) => {
    const normalized = value.trim();
    if (normalized.length < 2) return;
    Keyboard.dismiss();
    setStatus('SEARCHING');
    search.mutate(normalized);
  };

  useEffect(() => {
    if (auto === '1' && queries[0] && !autoStarted.current) {
      autoStarted.current = true;
      setQuery(queries[0]);
      submit(queries[0]);
    }
  // submit intentionally uses the initial candidate once.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auto, queries]);

  return (
    <Screen scroll>
      <Text style={styles.eyebrow}>{sourceUrl ? 'INSTAGRAM IMPORT' : 'MANUAL SEARCH'}</Text>
      <Text style={styles.title}>{queries.length ? '이 장소가 맞나요?' : '어디를 저장할까요?'}</Text>
      <Text style={styles.lead}>
        {queries.length ? '공유 문구에서 찾은 검색어입니다. 결과 중 실제 장소를 직접 선택해 주세요.' : '가게 이름과 지역을 함께 입력하면 더 정확합니다.'}
      </Text>

      <View style={styles.searchRow}>
        <TextInput
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={() => submit()}
          placeholder="예: 런던베이글 안국"
          placeholderTextColor="#A49489"
          returnKeyType="search"
          style={styles.input}
        />
        <Button loading={search.isPending} disabled={query.trim().length < 2} style={styles.searchButton} onPress={() => submit()}>검색</Button>
      </View>

      {queries.length > 1 ? (
        <View style={styles.chips}>
          {queries.map((candidate) => (
            <Text key={candidate} onPress={() => { setQuery(candidate); submit(candidate); }} style={styles.chip}>{candidate}</Text>
          ))}
        </View>
      ) : null}

      {search.isError ? <Text style={styles.error}>{search.error.message}</Text> : null}
      {search.data ? (
        <View style={styles.resultsHeader}>
          <Text style={styles.resultTitle}>검색 결과 {search.data.items.length}개</Text>
          <Text style={styles.mode}>{search.data.mode === 'mock' ? 'LOCAL MOCK' : 'KAKAO'}</Text>
        </View>
      ) : null}
      <View style={styles.results}>
        {search.data?.items.map((place) => (
          <PlaceCard key={place.providerPlaceId} place={place} onPress={() => { selectPlace(place); router.push('/save'); }} />
        ))}
        {search.data && search.data.items.length === 0 ? (
          <View style={styles.empty}><Text style={styles.emptyTitle}>검색 결과가 없습니다</Text><Text style={styles.emptyBody}>지역이나 지점명을 바꿔 다시 검색해 주세요.</Text></View>
        ) : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  eyebrow: { marginTop: 8, color: colors.accent, fontSize: 10, fontWeight: '900', letterSpacing: 1.4 },
  title: { marginTop: 5, color: colors.ink, fontSize: 27, fontWeight: '900', letterSpacing: -0.9 },
  lead: { marginTop: 8, color: colors.inkMuted, fontSize: 14, lineHeight: 21 },
  searchRow: { flexDirection: 'row', gap: 8, marginTop: 22 },
  input: { flex: 1, height: 50, borderRadius: 15, paddingHorizontal: 15, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, color: colors.ink, fontSize: 15 },
  searchButton: { width: 82, minHeight: 50, paddingHorizontal: 0 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginTop: 10 },
  chip: { color: colors.accentDark, backgroundColor: colors.accentSoft, paddingHorizontal: 11, paddingVertical: 8, borderRadius: 12, fontSize: 12, fontWeight: '700' },
  error: { color: colors.danger, backgroundColor: '#FFF1F0', borderRadius: 14, padding: 14, marginTop: 16, fontSize: 13, lineHeight: 19 },
  resultsHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 28, marginBottom: 12 },
  resultTitle: { color: colors.ink, fontSize: 16, fontWeight: '900' },
  mode: { color: colors.green, fontSize: 10, fontWeight: '900', letterSpacing: 1 },
  results: { gap: 11 },
  empty: { alignItems: 'center', paddingVertical: 44 },
  emptyTitle: { color: colors.ink, fontWeight: '800', fontSize: 16 },
  emptyBody: { color: colors.inkMuted, fontSize: 13, marginTop: 6 },
});
