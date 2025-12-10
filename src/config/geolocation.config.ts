export interface GeolocationConfig {
  distanceFilter: number;
  accuracyThreshold: number;
  stopTimeout: number;
  heartbeatInterval: number;
  autoPause: AutoPauseConfig;
  kalmanFilter: KalmanFilterConfig;
}

export interface AutoPauseConfig {
  enabled: boolean;
  speedThreshold: number;
  pauseDuration: number;
  resumeSpeedThreshold: number;
  resumeDuration: number;
}

export interface KalmanFilterConfig {
  enabled: boolean;
  qMetersPerSecond: number;
}

export const DEFAULT_GEOLOCATION_CONFIG: GeolocationConfig = {
  distanceFilter: 10,
  accuracyThreshold: 50,
  stopTimeout: 2,
  heartbeatInterval: 60,
  autoPause: {
    enabled: true,
    speedThreshold: 2,
    pauseDuration: 120,
    resumeSpeedThreshold: 2,
    resumeDuration: 15,
  },
  kalmanFilter: {
    enabled: true,
    qMetersPerSecond: 3,
  },
};

export const HIGH_ACCURACY_CONFIG: GeolocationConfig = {
  distanceFilter: 5,
  accuracyThreshold: 30,
  stopTimeout: 1,
  heartbeatInterval: 30,
  autoPause: {
    enabled: true,
    speedThreshold: 1,
    pauseDuration: 60,
    resumeSpeedThreshold: 1,
    resumeDuration: 10,
  },
  kalmanFilter: {
    enabled: true,
    qMetersPerSecond: 2,
  },
};

export const BATTERY_SAVER_CONFIG: GeolocationConfig = {
  distanceFilter: 50,
  accuracyThreshold: 100,
  stopTimeout: 5,
  heartbeatInterval: 120,
  autoPause: {
    enabled: true,
    speedThreshold: 3,
    pauseDuration: 180,
    resumeSpeedThreshold: 3,
    resumeDuration: 20,
  },
  kalmanFilter: {
    enabled: false,
    qMetersPerSecond: 3,
  },
};

export type ConfigPreset = 'default' | 'high_accuracy' | 'battery_saver';

export const getConfigPreset = (preset: ConfigPreset): GeolocationConfig => {
  switch (preset) {
    case 'high_accuracy':
      return HIGH_ACCURACY_CONFIG;
    case 'battery_saver':
      return BATTERY_SAVER_CONFIG;
    default:
      return DEFAULT_GEOLOCATION_CONFIG;
  }
};
