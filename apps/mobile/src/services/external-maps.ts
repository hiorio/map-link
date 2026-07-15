import * as Linking from 'expo-linking';
import { Platform } from 'react-native';
import type { SavedPlace } from '@/types/place';

export type MapProvider = 'kakao' | 'naver' | 'google';

function urlsFor(place: SavedPlace, provider: MapProvider) {
  const query = encodeURIComponent(place.name);
  const coordinate = `${place.latitude},${place.longitude}`;
  if (provider === 'kakao') {
    return {
      app: `kakaomap://look?p=${coordinate}`,
      web: place.providerPlaceUrl ?? `https://map.kakao.com/link/search/${query}`,
    };
  }
  if (provider === 'naver') {
    return {
      app: `nmap://search?query=${query}&appname=com.example.matzipmap`,
      web: `https://map.naver.com/p/search/${query}`,
    };
  }
  return {
    app: `comgooglemaps://?q=${coordinate}(${query})`,
    web: `https://www.google.com/maps/search/?api=1&query=${coordinate}`,
  };
}

export async function openExternalMap(place: SavedPlace, provider: MapProvider) {
  const urls = urlsFor(place, provider);
  if (Platform.OS === 'web') {
    await Linking.openURL(urls.web);
    return;
  }
  try {
    await Linking.openURL(urls.app);
  } catch {
    await Linking.openURL(urls.web);
  }
}
