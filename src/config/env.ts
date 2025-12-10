export const ENV = {
  API_BASE_URL: __DEV__
    ? 'http://localhost:3000/api'
    : 'https://api.geoapp.com/api',
  WS_URL: __DEV__
    ? 'ws://localhost:3000/ws'
    : 'wss://api.geoapp.com/ws',
  APP_VERSION: '1.0.0',
  BUILD_NUMBER: '1',
  ENVIRONMENT: __DEV__ ? 'development' : 'production',
  OSM_TILE_URL: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
  OSM_TILE_SUBDOMAINS: ['a', 'b', 'c'],
  SENTRY_DSN: '',
  ENABLE_ANALYTICS: !__DEV__,
  ENABLE_CRASHLYTICS: !__DEV__,
  LOG_LEVEL: __DEV__ ? 'debug' : 'error',
} as const;

export type Environment = typeof ENV;
