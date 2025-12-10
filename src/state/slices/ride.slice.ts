import {createSlice, PayloadAction} from '@reduxjs/toolkit';
import {Ride, RideStatus, Waypoint} from '@data/models';

export interface RideState {
  currentRide: Ride | null;
  recentRides: Ride[];
  isLoading: boolean;
  error: string | null;
}

const initialState: RideState = {
  currentRide: null,
  recentRides: [],
  isLoading: false,
  error: null,
};

const rideSlice = createSlice({
  name: 'ride',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setCurrentRide: (state, action: PayloadAction<Ride | null>) => {
      state.currentRide = action.payload;
      state.isLoading = false;
      state.error = null;
    },
    updateCurrentRide: (state, action: PayloadAction<Partial<Ride>>) => {
      if (state.currentRide) {
        state.currentRide = {
          ...state.currentRide,
          ...action.payload,
          updatedAt: Date.now(),
        };
      }
    },
    setRideStatus: (state, action: PayloadAction<RideStatus>) => {
      if (state.currentRide) {
        state.currentRide.status = action.payload;
        state.currentRide.updatedAt = Date.now();
      }
    },
    updateRideStats: (
      state,
      action: PayloadAction<{distance: number; duration: number}>,
    ) => {
      if (state.currentRide) {
        const currentDayIndex = state.currentRide.currentDayIndex;
        state.currentRide.days[currentDayIndex].distance = action.payload.distance;
        state.currentRide.days[currentDayIndex].duration = action.payload.duration;

        let totalDistance = 0;
        let totalDuration = 0;
        state.currentRide.days.forEach(day => {
          totalDistance += day.distance;
          totalDuration += day.duration;
        });

        state.currentRide.totalDistance = totalDistance;
        state.currentRide.totalDuration = totalDuration;
        state.currentRide.updatedAt = Date.now();
      }
    },
    markWaypointVisited: (state, action: PayloadAction<string>) => {
      if (state.currentRide) {
        const currentDayIndex = state.currentRide.currentDayIndex;
        const waypoints = state.currentRide.days[currentDayIndex].waypoints;

        const waypointIndex = waypoints.findIndex(wp => wp.id === action.payload);
        if (waypointIndex !== -1) {
          waypoints[waypointIndex].isVisited = true;
          waypoints[waypointIndex].visitedAt = Date.now();
        }

        state.currentRide.updatedAt = Date.now();
      }
    },
    addWaypoint: (state, action: PayloadAction<Waypoint>) => {
      if (state.currentRide) {
        const currentDayIndex = state.currentRide.currentDayIndex;
        state.currentRide.days[currentDayIndex].waypoints.push(action.payload);
        state.currentRide.updatedAt = Date.now();
      }
    },
    startNewDay: (state) => {
      if (state.currentRide && state.currentRide.type === 'multi_day') {
        const newDayNumber = state.currentRide.days.length + 1;
        state.currentRide.days.push({
          dayNumber: newDayNumber,
          date: new Date().toISOString().split('T')[0],
          startTime: Date.now(),
          endTime: null,
          distance: 0,
          duration: 0,
          path: [],
          waypoints: [],
          status: 'active',
        });
        state.currentRide.currentDayIndex = state.currentRide.days.length - 1;
        state.currentRide.updatedAt = Date.now();
      }
    },
    setRecentRides: (state, action: PayloadAction<Ride[]>) => {
      state.recentRides = action.payload;
    },
    addToRecentRides: (state, action: PayloadAction<Ride>) => {
      const existingIndex = state.recentRides.findIndex(
        r => r.id === action.payload.id,
      );

      if (existingIndex !== -1) {
        state.recentRides[existingIndex] = action.payload;
      } else {
        state.recentRides.unshift(action.payload);
        if (state.recentRides.length > 20) {
          state.recentRides = state.recentRides.slice(0, 20);
        }
      }
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
      state.isLoading = false;
    },
    clearCurrentRide: (state) => {
      if (state.currentRide) {
        const completedRideIndex = state.recentRides.findIndex(
          r => r.id === state.currentRide!.id,
        );
        if (completedRideIndex !== -1) {
          state.recentRides[completedRideIndex] = state.currentRide;
        } else {
          state.recentRides.unshift(state.currentRide);
        }
      }
      state.currentRide = null;
    },
    resetRide: () => initialState,
  },
});

export const {
  setLoading,
  setCurrentRide,
  updateCurrentRide,
  setRideStatus,
  updateRideStats,
  markWaypointVisited,
  addWaypoint,
  startNewDay,
  setRecentRides,
  addToRecentRides,
  setError,
  clearCurrentRide,
  resetRide,
} = rideSlice.actions;

export default rideSlice.reducer;
