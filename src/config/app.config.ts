import {Dimensions} from 'react-native';

const {width, height} = Dimensions.get('window');

export const APP_CONFIG = {
  app: {
    name: 'GeoApp',
    version: '1.0.0',
  },
  screen: {
    width,
    height,
  },
  map: {
    defaultZoom: 15,
    minZoom: 5,
    maxZoom: 19,
    clusterRadius: 50,
    clusterMinPoints: 2,
    animationDuration: 300,
    defaultRegion: {
      latitude: 37.7749,
      longitude: -122.4194,
      latitudeDelta: 0.0922,
      longitudeDelta: 0.0421,
    },
  },
  tracking: {
    minPathPoints: 2,
    maxPathPointsInMemory: 1000,
    locationBatchSize: 50,
    syncIntervalMs: 30000,
    staleLocationThresholdMs: 60000,
  },
  ride: {
    maxMembersPerRide: 50,
    maxWaypoints: 100,
    maxDaysForMultiDayRide: 30,
  },
  ui: {
    bottomSheetSnapPoints: ['25%', '50%', '90%'],
    toastDuration: 3000,
    debounceMs: 300,
  },
  storage: {
    maxCacheSize: 100 * 1024 * 1024,
    cacheExpirationMs: 7 * 24 * 60 * 60 * 1000,
  },
} as const;

export type AppConfig = typeof APP_CONFIG;
