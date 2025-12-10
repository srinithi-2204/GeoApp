import React, {forwardRef, useImperativeHandle, useRef, useCallback} from 'react';
import {StyleSheet, View} from 'react-native';
import MapView, {
  MapViewProps,
  Region,
  UrlTile,
  PROVIDER_DEFAULT,
} from 'react-native-maps';
import {APP_CONFIG} from '@config/app.config';
import {ENV} from '@config/env';

export interface OSMMapRef {
  animateToRegion: (region: Region, duration?: number) => void;
  animateToCoordinate: (
    coordinate: {latitude: number; longitude: number},
    duration?: number,
  ) => void;
  fitToCoordinates: (
    coordinates: Array<{latitude: number; longitude: number}>,
    options?: {edgePadding?: {top: number; right: number; bottom: number; left: number}; animated?: boolean},
  ) => void;
  getCamera: () => Promise<{center: {latitude: number; longitude: number}; heading: number; pitch: number; zoom: number}>;
  setCamera: (camera: {center?: {latitude: number; longitude: number}; heading?: number; pitch?: number; zoom?: number}) => void;
}

export interface OSMMapProps extends Omit<MapViewProps, 'provider'> {
  children?: React.ReactNode;
  initialRegion?: Region;
  showsUserLocation?: boolean;
  followsUserLocation?: boolean;
  onRegionChange?: (region: Region) => void;
  onRegionChangeComplete?: (region: Region) => void;
  onMapReady?: () => void;
  onPress?: (event: {nativeEvent: {coordinate: {latitude: number; longitude: number}}}) => void;
}

export const OSMMap = forwardRef<OSMMapRef, OSMMapProps>(
  (
    {
      children,
      initialRegion = APP_CONFIG.map.defaultRegion,
      showsUserLocation = true,
      followsUserLocation = false,
      onRegionChange,
      onRegionChangeComplete,
      onMapReady,
      onPress,
      style,
      ...rest
    },
    ref,
  ) => {
    const mapRef = useRef<MapView>(null);

    useImperativeHandle(ref, () => ({
      animateToRegion: (region: Region, duration = APP_CONFIG.map.animationDuration) => {
        mapRef.current?.animateToRegion(region, duration);
      },
      animateToCoordinate: (
        coordinate: {latitude: number; longitude: number},
        duration = APP_CONFIG.map.animationDuration,
      ) => {
        const region: Region = {
          ...coordinate,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        };
        mapRef.current?.animateToRegion(region, duration);
      },
      fitToCoordinates: (coordinates, options) => {
        mapRef.current?.fitToCoordinates(coordinates, {
          edgePadding: options?.edgePadding || {top: 50, right: 50, bottom: 50, left: 50},
          animated: options?.animated ?? true,
        });
      },
      getCamera: async () => {
        const camera = await mapRef.current?.getCamera();
        return camera || {
          center: {latitude: 0, longitude: 0},
          heading: 0,
          pitch: 0,
          zoom: APP_CONFIG.map.defaultZoom,
        };
      },
      setCamera: (camera) => {
        mapRef.current?.setCamera(camera);
      },
    }));

    const handleMapReady = useCallback(() => {
      onMapReady?.();
    }, [onMapReady]);

    return (
      <View style={[styles.container, style]}>
        <MapView
          ref={mapRef}
          provider={PROVIDER_DEFAULT}
          style={styles.map}
          initialRegion={initialRegion}
          showsUserLocation={showsUserLocation}
          followsUserLocation={followsUserLocation}
          showsMyLocationButton={false}
          showsCompass={false}
          showsScale={true}
          rotateEnabled={true}
          pitchEnabled={false}
          mapType="none"
          minZoomLevel={APP_CONFIG.map.minZoom}
          maxZoomLevel={APP_CONFIG.map.maxZoom}
          onRegionChange={onRegionChange}
          onRegionChangeComplete={onRegionChangeComplete}
          onMapReady={handleMapReady}
          onPress={onPress}
          {...rest}>
          <UrlTile
            urlTemplate={ENV.OSM_TILE_URL}
            maximumZ={APP_CONFIG.map.maxZoom}
            flipY={false}
            zIndex={-1}
          />
          {children}
        </MapView>
      </View>
    );
  },
);

OSMMap.displayName = 'OSMMap';

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
});

export default OSMMap;
