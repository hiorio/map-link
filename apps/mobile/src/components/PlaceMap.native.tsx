import * as Location from 'expo-location';
import { forwardRef, useImperativeHandle, useMemo, useRef } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import MapView, { Marker, type Region } from 'react-native-maps';
import { colors } from '@/constants/colors';
import type { SavedPlace } from '@/types/place';

export type PlaceMapHandle = { moveToCurrentLocation: () => Promise<void> };
type Props = { places: SavedPlace[]; selectedId?: string; onSelect: (place: SavedPlace) => void };

export const PlaceMap = forwardRef<PlaceMapHandle, Props>(function PlaceMap({ places, selectedId, onSelect }, ref) {
  const mapRef = useRef<MapView>(null);
  const initialRegion = useMemo<Region>(() => {
    const first = places[0];
    return {
      latitude: first?.latitude ?? 37.5665,
      longitude: first?.longitude ?? 126.978,
      latitudeDelta: first ? 0.08 : 0.18,
      longitudeDelta: first ? 0.08 : 0.18,
    };
  }, [places]);

  const moveToCurrentLocation = async () => {
    const permission = await Location.requestForegroundPermissionsAsync();
    if (permission.status !== 'granted') return;
    const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
    mapRef.current?.animateToRegion({
      latitude: position.coords.latitude,
      longitude: position.coords.longitude,
      latitudeDelta: 0.025,
      longitudeDelta: 0.025,
    });
  };

  useImperativeHandle(ref, () => ({ moveToCurrentLocation }));

  return (
    <View style={styles.container}>
      <MapView ref={mapRef} style={StyleSheet.absoluteFill} initialRegion={initialRegion} showsUserLocation>
        {places.map((place) => (
          <Marker
            key={place.id}
            coordinate={{ latitude: place.latitude, longitude: place.longitude }}
            title={place.name}
            description={place.roadAddress ?? place.address}
            pinColor={selectedId === place.id ? colors.accentDark : colors.accent}
            onPress={() => onSelect(place)}
          />
        ))}
      </MapView>
      <Pressable style={styles.locationButton} onPress={() => void moveToCurrentLocation()}>
        <Text style={styles.locationText}>◎</Text>
      </Pressable>
    </View>
  );
});

const styles = StyleSheet.create({
  container: { flex: 1 },
  locationButton: {
    position: 'absolute', right: 16, top: 16, width: 44, height: 44, borderRadius: 16,
    alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface,
    shadowColor: colors.shadow, shadowOpacity: 0.18, shadowRadius: 8, elevation: 4,
  },
  locationText: { fontSize: 26, color: colors.ink, fontWeight: '700' },
});
