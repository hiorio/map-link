import { useIncomingShare } from 'expo-sharing';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { resolveInstagramShare } from '@/api/client';
import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { colors } from '@/constants/colors';
import { useImportStore } from '@/store/import-store';

const DEMO_TEXT = `성수동에서 꼭 가봐야 할 소금빵 맛집
자연도소금빵 성수점
https://www.instagram.com/reel/ABC123/?igsh=localtest`;
const DEMO_URL = 'https://www.instagram.com/reel/ABC123/?igsh=localtest';

export default function HandleShareScreen() {
  const router = useRouter();
  const { demo } = useLocalSearchParams<{ demo?: string }>();
  const incoming = useIncomingShare();
  const setPayload = useImportStore((state) => state.setPayload);
  const setResolved = useImportStore((state) => state.setResolved);
  const [error, setError] = useState<string>();
  const handled = useRef(false);

  useEffect(() => {
    if (handled.current || incoming.isResolving) return;
    const demoText = demo === 'text' ? DEMO_TEXT : demo === 'url-only' ? DEMO_URL : undefined;
    const rawPayloads = incoming.sharedPayloads;
    const sharedText = demoText ?? rawPayloads.map((payload) => payload.value ?? '').filter(Boolean).join('\n');
    const sourceUrl = rawPayloads.find((payload) => payload.shareType === 'url')?.value;
    if (!sharedText && !sourceUrl) return;

    handled.current = true;
    setPayload({ sourceUrl, sharedText });
    void resolveInstagramShare({ url: sourceUrl, sharedText })
      .then((result) => {
        setResolved({ sourceUrl: result.sourceUrl, queries: result.queries });
        incoming.clearSharedPayloads();
        router.replace({ pathname: '/search', params: { auto: result.queries.length ? '1' : '0' } });
      })
      .catch((reason: unknown) => {
        setError(reason instanceof Error ? reason.message : '공유 내용을 분석할 수 없습니다.');
      });
  }, [demo, incoming, router, setPayload, setResolved]);

  const goManual = () => router.replace('/search');

  return (
    <Screen style={styles.screen}>
      <View style={styles.visual}>
        <View style={styles.outerRing}>
          <View style={styles.innerRing}><Text style={styles.pin}>⌖</Text></View>
        </View>
      </View>
      {error ? (
        <>
          <Text style={styles.title}>장소를 자동으로 찾지 못했습니다</Text>
          <Text style={styles.body}>{error}{'\n'}가게 이름이나 지역을 직접 입력해 주세요.</Text>
          <Button style={styles.button} onPress={goManual}>직접 장소 검색</Button>
        </>
      ) : !incoming.isResolving && !demo && incoming.sharedPayloads.length === 0 ? (
        <>
          <Text style={styles.title}>공유 데이터가 없습니다</Text>
          <Text style={styles.body}>장소를 직접 검색하거나 설정 화면의 시뮬레이션을 사용해 주세요.</Text>
          <Button style={styles.button} onPress={goManual}>직접 장소 검색</Button>
        </>
      ) : (
        <>
          <Text style={styles.title}>게시물에서 장소 찾는 중</Text>
          <Text style={styles.body}>Instagram 링크 확인 · 가게 이름 분석 · 지도 장소 검색</Text>
          <ActivityIndicator style={{ marginTop: 24 }} size="large" color={colors.accent} />
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: { paddingHorizontal: 26, alignItems: 'center', justifyContent: 'center' },
  visual: { marginBottom: 32 },
  outerRing: { width: 128, height: 128, borderRadius: 64, backgroundColor: colors.accentSoft, alignItems: 'center', justifyContent: 'center' },
  innerRing: { width: 82, height: 82, borderRadius: 41, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  pin: { color: colors.accent, fontSize: 44, lineHeight: 48 },
  title: { color: colors.ink, fontSize: 23, fontWeight: '900', letterSpacing: -0.7, textAlign: 'center' },
  body: { marginTop: 12, color: colors.inkMuted, fontSize: 14, lineHeight: 22, textAlign: 'center', maxWidth: 340 },
  button: { marginTop: 24, minWidth: 210 },
});
