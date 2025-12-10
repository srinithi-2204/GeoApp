import {BackgroundGeolocationWrapper} from '@core/background';
import TrackingRepository from '@data/repositories/tracking.repository';
import RideRepository from '@data/repositories/ride.repository';
import {OfflineQueue} from '@data/storage';
import {LocationPoint} from '@data/models';
import {calculateDistance} from '@utils/distance';

export interface TrackingStats {
  distance: number;
  duration: number;
  avgSpeed: number;
  currentSpeed: number;
  maxSpeed: number;
  pathLength: number;
}

class TrackingService {
  private static instance: TrackingService;
  private maxSpeed = 0;
  private locationListeners: Set<(location: LocationPoint) => void> = new Set();
  private statsListeners: Set<(stats: TrackingStats) => void> = new Set();
  private unsubscribeLocation: (() => void) | null = null;

  private constructor() {}

  static getInstance(): TrackingService {
    if (!TrackingService.instance) {
      TrackingService.instance = new TrackingService();
    }
    return TrackingService.instance;
  }

  async initialize(): Promise<void> {
    await BackgroundGeolocationWrapper.init();

    this.unsubscribeLocation = BackgroundGeolocationWrapper.onLocation(
      this.handleLocation.bind(this),
    );
  }

  private handleLocation(location: LocationPoint): void {
    const state = TrackingRepository.getState();

    if (!state.isTracking || state.isPaused) {
      return;
    }

    TrackingRepository.addLocation(location);

    if (location.speed && location.speed > this.maxSpeed) {
      this.maxSpeed = location.speed;
    }

    if (state.currentRideId) {
      RideRepository.addLocationToCurrentDay(state.currentRideId, location);
    }

    this.locationListeners.forEach(listener => {
      try {
        listener(location);
      } catch (error) {
        console.error('[TrackingService] Location listener error:', error);
      }
    });

    const stats = this.getStats();
    this.statsListeners.forEach(listener => {
      try {
        listener(stats);
      } catch (error) {
        console.error('[TrackingService] Stats listener error:', error);
      }
    });

    this.queueLocationBatch();
  }

  private queueLocationBatch(): void {
    const path = TrackingRepository.getPath();
    const state = TrackingRepository.getState();

    if (path.length >= 50 && state.currentRideId) {
      const batch = path.slice(-50);
      OfflineQueue.enqueueLocationBatch({
        rideId: state.currentRideId,
        riderId: 'current-user',
        locations: batch,
      });
    }
  }

  async startTracking(rideId: string): Promise<void> {
    this.maxSpeed = 0;
    TrackingRepository.startTracking(rideId);
    await BackgroundGeolocationWrapper.startTracking();
  }

  async stopTracking(): Promise<TrackingStats> {
    const stats = this.getStats();
    const finalState = TrackingRepository.stopTracking();

    await BackgroundGeolocationWrapper.stopTracking();

    if (finalState.currentRideId) {
      OfflineQueue.enqueueLocationBatch({
        rideId: finalState.currentRideId,
        riderId: 'current-user',
        locations: finalState.path,
      });
    }

    return stats;
  }

  async pauseTracking(): Promise<void> {
    TrackingRepository.pauseTracking();
    await BackgroundGeolocationWrapper.pauseTracking();
  }

  async resumeTracking(): Promise<void> {
    TrackingRepository.resumeTracking();
    await BackgroundGeolocationWrapper.resumeTracking();
  }

  getStats(): TrackingStats {
    const path = TrackingRepository.getPath();
    const distance = calculateDistance(path);
    const duration = TrackingRepository.getElapsedTime();
    const currentSpeed = path[path.length - 1]?.speed ?? 0;

    const avgSpeed = duration > 0 ? distance / (duration / 1000) : 0;

    return {
      distance,
      duration,
      avgSpeed,
      currentSpeed,
      maxSpeed: this.maxSpeed,
      pathLength: path.length,
    };
  }

  getPath(): LocationPoint[] {
    return TrackingRepository.getPath();
  }

  getLastLocation(): LocationPoint | null {
    return TrackingRepository.getLastLocation();
  }

  async getCurrentPosition(): Promise<LocationPoint> {
    return BackgroundGeolocationWrapper.getCurrentPosition();
  }

  isTracking(): boolean {
    return TrackingRepository.getState().isTracking;
  }

  isPaused(): boolean {
    return TrackingRepository.getState().isPaused;
  }

  onLocation(listener: (location: LocationPoint) => void): () => void {
    this.locationListeners.add(listener);
    return () => this.locationListeners.delete(listener);
  }

  onStatsUpdate(listener: (stats: TrackingStats) => void): () => void {
    this.statsListeners.add(listener);
    return () => this.statsListeners.delete(listener);
  }

  destroy(): void {
    if (this.unsubscribeLocation) {
      this.unsubscribeLocation();
      this.unsubscribeLocation = null;
    }
    this.locationListeners.clear();
    this.statsListeners.clear();
  }
}

export default TrackingService.getInstance();
