import BackgroundGeolocation from 'react-native-background-geolocation';

export interface BGConfigOptions {
  distanceFilter?: number;
  stopTimeout?: number;
  heartbeatInterval?: number;
  debug?: boolean;
}

export const createBGConfig = (options: BGConfigOptions = {}) => ({
  desiredAccuracy: BackgroundGeolocation.DESIRED_ACCURACY_HIGH,
  distanceFilter: options.distanceFilter ?? 10,
  stopTimeout: options.stopTimeout ?? 2,

  stopOnTerminate: false,
  startOnBoot: true,

  heartbeatInterval: options.heartbeatInterval ?? 60,

  foregroundService: true,

  notification: {
    title: 'Live Tracking',
    text: 'Tracking your ride...',
    channelName: 'GeoApp Location',
    smallIcon: 'drawable/ic_notification',
    largeIcon: 'drawable/ic_notification',
    color: '#4CAF50',
    priority: BackgroundGeolocation.NOTIFICATION_PRIORITY_HIGH,
    sticky: true,
  },

  debug: options.debug ?? false,
  logLevel: options.debug
    ? BackgroundGeolocation.LOG_LEVEL_VERBOSE
    : BackgroundGeolocation.LOG_LEVEL_OFF,

  allowIdenticalLocations: false,
  disableElasticity: false,

  batchSync: true,
  autoSync: true,
  maxBatchSize: 50,

  pausesLocationUpdatesAutomatically: false,
  showsBackgroundLocationIndicator: true,

  locationAuthorizationRequest: 'Always' as const,

  backgroundPermissionRationale: {
    title: 'Allow background location access',
    message:
      'GeoApp needs background location access to track your ride even when the app is in the background.',
    positiveAction: 'Allow',
    negativeAction: 'Deny',
  },

  enableHeadless: true,

  reset: false,
});

export const DEFAULT_BG_CONFIG = createBGConfig();

export const HIGH_ACCURACY_CONFIG = createBGConfig({
  distanceFilter: 5,
  stopTimeout: 1,
  heartbeatInterval: 30,
});

export const BATTERY_SAVER_CONFIG = createBGConfig({
  distanceFilter: 50,
  stopTimeout: 5,
  heartbeatInterval: 120,
});
