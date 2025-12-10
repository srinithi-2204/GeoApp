import {LocalDB, STORAGE_KEYS} from '@data/storage';
import {LocationPoint} from '@data/models';

export interface TrackingState {
  isTracking: boolean;
  isPaused: boolean;
  currentRideId: string | null;
  startTime: number | null;
  pauseTime: number | null;
  totalPauseDuration: number;
  path: LocationPoint[];
  lastSyncTime: number | null;
}

const DEFAULT_TRACKING_STATE: TrackingState = {
  isTracking: false,
  isPaused: false,
  currentRideId: null,
  startTime: null,
  pauseTime: null,
  totalPauseDuration: 0,
  path: [],
  lastSyncTime: null,
};

class TrackingRepository {
  private static instance: TrackingRepository;
  private inMemoryPath: LocationPoint[] = [];

  private constructor() {
    this.loadPathFromStorage();
  }

  static getInstance(): TrackingRepository {
    if (!TrackingRepository.instance) {
      TrackingRepository.instance = new TrackingRepository();
    }
    return TrackingRepository.instance;
  }

  private loadPathFromStorage(): void {
    const state = this.getState();
    this.inMemoryPath = state.path;
  }

  getState(): TrackingState {
    return LocalDB.get<TrackingState>(STORAGE_KEYS.TRACKING_STATE) || DEFAULT_TRACKING_STATE;
  }

  saveState(state: Partial<TrackingState>): void {
    const currentState = this.getState();
    LocalDB.set(STORAGE_KEYS.TRACKING_STATE, {...currentState, ...state});
  }

  startTracking(rideId: string): void {
    this.inMemoryPath = [];
    this.saveState({
      isTracking: true,
      isPaused: false,
      currentRideId: rideId,
      startTime: Date.now(),
      pauseTime: null,
      totalPauseDuration: 0,
      path: [],
      lastSyncTime: null,
    });
  }

  stopTracking(): TrackingState {
    const finalState = this.getState();
    finalState.path = this.inMemoryPath;

    this.saveState(DEFAULT_TRACKING_STATE);
    this.inMemoryPath = [];

    return finalState;
  }

  pauseTracking(): void {
    this.saveState({
      isPaused: true,
      pauseTime: Date.now(),
    });
  }

  resumeTracking(): void {
    const state = this.getState();
    const pauseDuration = state.pauseTime
      ? Date.now() - state.pauseTime
      : 0;

    this.saveState({
      isPaused: false,
      pauseTime: null,
      totalPauseDuration: state.totalPauseDuration + pauseDuration,
    });
  }

  addLocation(location: LocationPoint): void {
    this.inMemoryPath.push(location);

    if (this.inMemoryPath.length % 10 === 0) {
      this.persistPath();
    }
  }

  getPath(): LocationPoint[] {
    return [...this.inMemoryPath];
  }

  getPathLength(): number {
    return this.inMemoryPath.length;
  }

  getLastLocation(): LocationPoint | null {
    return this.inMemoryPath[this.inMemoryPath.length - 1] || null;
  }

  persistPath(): void {
    this.saveState({path: this.inMemoryPath});
  }

  clearPath(): void {
    this.inMemoryPath = [];
    this.saveState({path: []});
  }

  getLocationsBatch(batchSize: number = 50): LocationPoint[] {
    return this.inMemoryPath.slice(-batchSize);
  }

  removeLocationsUpTo(timestamp: number): void {
    this.inMemoryPath = this.inMemoryPath.filter(
      loc => loc.timestamp > timestamp,
    );
    this.persistPath();
  }

  updateLastSyncTime(): void {
    this.saveState({lastSyncTime: Date.now()});
  }

  getElapsedTime(): number {
    const state = this.getState();
    if (!state.startTime) {
      return 0;
    }

    const now = Date.now();
    const totalTime = now - state.startTime;

    let currentPauseDuration = 0;
    if (state.isPaused && state.pauseTime) {
      currentPauseDuration = now - state.pauseTime;
    }

    return totalTime - state.totalPauseDuration - currentPauseDuration;
  }
}

export default TrackingRepository.getInstance();
