import BackgroundGeolocation, {
  Location,
  MotionChangeEvent,
  ProviderChangeEvent,
  HeartbeatEvent,
  HttpEvent,
  Subscription,
} from 'react-native-background-geolocation';
import {DEFAULT_BG_CONFIG, createBGConfig, BGConfigOptions} from './bg-config';
import {KalmanFilter, isValidLocation} from './kalman-filter';
import {LocationPoint, RawLocation, createLocationPoint} from '@data/models';
import uuid from 'react-native-uuid';

export type LocationCallback = (location: LocationPoint) => void;
export type MotionChangeCallback = (isMoving: boolean, location: LocationPoint) => void;
export type ErrorCallback = (error: Error) => void;
export type ProviderChangeCallback = (provider: ProviderChangeEvent) => void;
export type HeartbeatCallback = (event: HeartbeatEvent) => void;

interface TrackingState {
  isTracking: boolean;
  isPaused: boolean;
  isMoving: boolean;
  lastLocation: LocationPoint | null;
}

class BackgroundGeolocationWrapper {
  private static instance: BackgroundGeolocationWrapper;
  private kalmanFilter: KalmanFilter;
  private subscriptions: Subscription[] = [];
  private locationCallbacks: Set<LocationCallback> = new Set();
  private motionChangeCallbacks: Set<MotionChangeCallback> = new Set();
  private errorCallbacks: Set<ErrorCallback> = new Set();
  private providerChangeCallbacks: Set<ProviderChangeCallback> = new Set();
  private heartbeatCallbacks: Set<HeartbeatCallback> = new Set();
  private state: TrackingState = {
    isTracking: false,
    isPaused: false,
    isMoving: false,
    lastLocation: null,
  };
  private isReady = false;
  private accuracyThreshold = 50;

  private constructor() {
    this.kalmanFilter = new KalmanFilter();
  }

  static getInstance(): BackgroundGeolocationWrapper {
    if (!BackgroundGeolocationWrapper.instance) {
      BackgroundGeolocationWrapper.instance = new BackgroundGeolocationWrapper();
    }
    return BackgroundGeolocationWrapper.instance;
  }

  async init(options: BGConfigOptions = {}): Promise<void> {
    if (this.isReady) {
      console.log('[BGWrapper] Already initialized');
      return;
    }

    const config = options ? createBGConfig(options) : DEFAULT_BG_CONFIG;

    this.subscriptions.push(
      BackgroundGeolocation.onLocation(
        this.handleLocation.bind(this),
        this.handleLocationError.bind(this),
      ),
    );

    this.subscriptions.push(
      BackgroundGeolocation.onMotionChange(this.handleMotionChange.bind(this)),
    );

    this.subscriptions.push(
      BackgroundGeolocation.onProviderChange(this.handleProviderChange.bind(this)),
    );

    this.subscriptions.push(
      BackgroundGeolocation.onHeartbeat(this.handleHeartbeat.bind(this)),
    );

    this.subscriptions.push(
      BackgroundGeolocation.onHttp(this.handleHttp.bind(this)),
    );
   
    

  
  


    try {
      const state = await BackgroundGeolocation.ready(config);
      this.isReady = true;
      this.state.isTracking = state.enabled;
      console.log('[BGWrapper] Ready:', state);
    } catch (error) {
      console.error('[BGWrapper] Init error:', error);
      throw error;
    }
  }

  private handleLocation(bgLocation: Location): void {
    const rawLocation: RawLocation = {
      coords: {
        latitude: bgLocation.coords.latitude,
        longitude: bgLocation.coords.longitude,
        altitude: bgLocation.coords.altitude ?? null,
        accuracy: bgLocation.coords.accuracy,
        speed: bgLocation.coords.speed ?? null,
        heading: bgLocation.coords.heading ?? null,
      },
      timestamp: bgLocation.timestamp,
      battery: bgLocation.battery
        ? {
            level: bgLocation.battery.level,
            is_charging: bgLocation.battery.is_charging,
          }
        : undefined,
    };

    const locationId = uuid.v4() as string;
    let locationPoint = createLocationPoint(rawLocation, locationId);

    if (!isValidLocation(locationPoint, this.accuracyThreshold)) {
      console.log('[BGWrapper] Invalid location, skipping:', locationPoint.accuracy);
      return;
    }

    locationPoint = this.kalmanFilter.filter(locationPoint);

    this.state.lastLocation = locationPoint;

    this.locationCallbacks.forEach(callback => {
      try {
        callback(locationPoint);
      } catch (error) {
        console.error('[BGWrapper] Location callback error:', error);
      }
    });
  }

  private handleMotionChange(event: MotionChangeEvent): void {
    this.state.isMoving = event.isMoving;

    const rawLocation: RawLocation = {
      coords: {
        latitude: event.location.coords.latitude,
        longitude: event.location.coords.longitude,
        altitude: event.location.coords.altitude ?? null,
        accuracy: event.location.coords.accuracy,
        speed: event.location.coords.speed ?? null,
        heading: event.location.coords.heading ?? null,
      },
      timestamp: event.location.timestamp,
    };

    const locationId = uuid.v4() as string;
    const locationPoint = createLocationPoint(rawLocation, locationId);

    this.motionChangeCallbacks.forEach(callback => {
      try {
        callback(event.isMoving, locationPoint);
      } catch (error) {
        console.error('[BGWrapper] Motion change callback error:', error);
      }
    });
  }

  private handleProviderChange(event: ProviderChangeEvent): void {
    console.log('[BGWrapper] Provider change:', event);
    this.providerChangeCallbacks.forEach(callback => {
      try {
        callback(event);
      } catch (error) {
        console.error('[BGWrapper] Provider change callback error:', error);
      }
    });
  }

  private handleHeartbeat(event: HeartbeatEvent): void {
    console.log('[BGWrapper] Heartbeat:', event);
    this.heartbeatCallbacks.forEach(callback => {
      try {
        callback(event);
      } catch (error) {
        console.error('[BGWrapper] Heartbeat callback error:', error);
      }
    });
  }

  private handleHttp(event: HttpEvent): void {
    console.log('[BGWrapper] HTTP:', event.status, event.responseText);
  }


  private handleLocationError(errorCode: number): void {
    const error = new Error(`Location error code: ${errorCode}`);
    console.error('[BGWrapper] Location error:', error);
    this.errorCallbacks.forEach(callback => {
      try {
        callback(error);
      } catch (e) {
        console.error('[BGWrapper] Error callback error:', e);
      }
    });
  }

  async startTracking(): Promise<void> {
    if (!this.isReady) {
      throw new Error('BackgroundGeolocation not initialized');
    }

    this.kalmanFilter.reset();
    const state = await BackgroundGeolocation.start();
    this.state.isTracking = state.enabled;
    this.state.isPaused = false;
    console.log('[BGWrapper] Started:', state);
  }

  async stopTracking(): Promise<void> {
    if (!this.isReady) {
      return;
    }

    const state = await BackgroundGeolocation.stop();
    this.state.isTracking = false;
    this.state.isPaused = false;
    this.state.lastLocation = null;
    console.log('[BGWrapper] Stopped:', state);
  }

  async pauseTracking(): Promise<void> {
    if (!this.state.isTracking) {
      return;
    }

    await BackgroundGeolocation.changePace(false);
    this.state.isPaused = true;
    console.log('[BGWrapper] Paused');
  }

  async resumeTracking(): Promise<void> {
    if (!this.state.isTracking) {
      return;
    }

    await BackgroundGeolocation.changePace(true);
    this.state.isPaused = false;
    console.log('[BGWrapper] Resumed');
  }

  async getCurrentPosition(): Promise<LocationPoint> {
    const bgLocation = await BackgroundGeolocation.getCurrentPosition({
      samples: 3,
      persist: false,
      timeout: 30,
      maximumAge: 5000,
      desiredAccuracy: BackgroundGeolocation.DESIRED_ACCURACY_HIGH,
    });

    const rawLocation: RawLocation = {
      coords: {
        latitude: bgLocation.coords.latitude,
        longitude: bgLocation.coords.longitude,
        altitude: bgLocation.coords.altitude ?? null,
        accuracy: bgLocation.coords.accuracy,
        speed: bgLocation.coords.speed ?? null,
        heading: bgLocation.coords.heading ?? null,
      },
      timestamp: bgLocation.timestamp,
      battery: bgLocation.battery
        ? {
            level: bgLocation.battery.level,
            is_charging: bgLocation.battery.is_charging,
          }
        : undefined,
    };

    const locationId = uuid.v4() as string;
    return createLocationPoint(rawLocation, locationId);
  }

  onLocation(callback: LocationCallback): () => void {
    this.locationCallbacks.add(callback);
    return () => this.locationCallbacks.delete(callback);
  }

  onMotionChange(callback: MotionChangeCallback): () => void {
    this.motionChangeCallbacks.add(callback);
    return () => this.motionChangeCallbacks.delete(callback);
  }

  onError(callback: ErrorCallback): () => void {
    this.errorCallbacks.add(callback);
    return () => this.errorCallbacks.delete(callback);
  }

  onProviderChange(callback: ProviderChangeCallback): () => void {
    this.providerChangeCallbacks.add(callback);
    return () => this.providerChangeCallbacks.delete(callback);
  }

  onHeartbeat(callback: HeartbeatCallback): () => void {
    this.heartbeatCallbacks.add(callback);
    return () => this.heartbeatCallbacks.delete(callback);
  }

  setAccuracyThreshold(threshold: number): void {
    this.accuracyThreshold = threshold;
  }

  getState(): TrackingState {
    return {...this.state};
  }

  async updateConfig(options: BGConfigOptions): Promise<void> {
    const config = createBGConfig(options);
    await BackgroundGeolocation.setConfig(config);
  }

  async destroy(): Promise<void> {
    this.subscriptions.forEach(sub => sub.remove());
    this.subscriptions = [];
    this.locationCallbacks.clear();
    this.motionChangeCallbacks.clear();
    this.errorCallbacks.clear();
    this.providerChangeCallbacks.clear();
    this.heartbeatCallbacks.clear();
    this.isReady = false;
    await BackgroundGeolocation.stop();
  }
}

export default BackgroundGeolocationWrapper.getInstance();
