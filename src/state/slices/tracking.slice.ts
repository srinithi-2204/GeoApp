import {createSlice, PayloadAction} from '@reduxjs/toolkit';
import {LocationPoint} from '@data/models';

export interface TrackingState {
  isTracking: boolean;
  isPaused: boolean;
  isInitialized: boolean;
  currentRideId: string | null;
  path: LocationPoint[];
  lastLocation: LocationPoint | null;
  stats: TrackingStats;
  autoPauseState: AutoPauseState;
  error: string | null;
}

export interface TrackingStats {
  distance: number;
  duration: number;
  avgSpeed: number;
  currentSpeed: number;
  maxSpeed: number;
}

export type AutoPauseState = 'moving' | 'checking_pause' | 'paused' | 'checking_resume';

const initialState: TrackingState = {
  isTracking: false,
  isPaused: false,
  isInitialized: false,
  currentRideId: null,
  path: [],
  lastLocation: null,
  stats: {
    distance: 0,
    duration: 0,
    avgSpeed: 0,
    currentSpeed: 0,
    maxSpeed: 0,
  },
  autoPauseState: 'moving',
  error: null,
};

const trackingSlice = createSlice({
  name: 'tracking',
  initialState,
  reducers: {
    setInitialized: (state, action: PayloadAction<boolean>) => {
      state.isInitialized = action.payload;
    },
    startTracking: (state, action: PayloadAction<string>) => {
      state.isTracking = true;
      state.isPaused = false;
      state.currentRideId = action.payload;
      state.path = [];
      state.lastLocation = null;
      state.stats = initialState.stats;
      state.autoPauseState = 'moving';
      state.error = null;
    },
    stopTracking: (state) => {
      state.isTracking = false;
      state.isPaused = false;
      state.currentRideId = null;
      state.path = [];
      state.lastLocation = null;
      state.autoPauseState = 'moving';
    },
    pauseTracking: (state) => {
      state.isPaused = true;
    },
    resumeTracking: (state) => {
      state.isPaused = false;
      state.autoPauseState = 'moving';
    },
    addLocation: (state, action: PayloadAction<LocationPoint>) => {
      state.path.push(action.payload);
      state.lastLocation = action.payload;

      if (state.path.length > 1000) {
        state.path = state.path.slice(-1000);
      }
    },
    updateStats: (state, action: PayloadAction<TrackingStats>) => {
      state.stats = action.payload;
    },
    setAutoPauseState: (state, action: PayloadAction<AutoPauseState>) => {
      state.autoPauseState = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    clearPath: (state) => {
      state.path = [];
    },
    resetTracking: () => initialState,
  },
});

export const {
  setInitialized,
  startTracking,
  stopTracking,
  pauseTracking,
  resumeTracking,
  addLocation,
  updateStats,
  setAutoPauseState,
  setError,
  clearPath,
  resetTracking,
} = trackingSlice.actions;

export default trackingSlice.reducer;
