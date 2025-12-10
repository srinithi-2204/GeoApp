import {configureStore} from '@reduxjs/toolkit';
import trackingReducer from './slices/tracking.slice';
import ridersReducer from './slices/riders.slice';
import rideReducer from './slices/ride.slice';

export const store = configureStore({
  reducer: {
    tracking: trackingReducer,
    riders: ridersReducer,
    ride: rideReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [
          'tracking/addLocation',
          'riders/updateRiderLocation',
          'riders/batchUpdateRiders',
        ],
        ignoredPaths: [
          'tracking.path',
          'tracking.lastLocation',
          'riders.riders',
        ],
      },
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export const selectTracking = (state: RootState) => state.tracking;
export const selectRiders = (state: RootState) => state.riders;
export const selectRide = (state: RootState) => state.ride;

export const selectIsTracking = (state: RootState) => state.tracking.isTracking;
export const selectIsPaused = (state: RootState) => state.tracking.isPaused;
export const selectTrackingStats = (state: RootState) => state.tracking.stats;
export const selectPath = (state: RootState) => state.tracking.path;
export const selectLastLocation = (state: RootState) => state.tracking.lastLocation;

export const selectAllRiders = (state: RootState) =>
  Object.values(state.riders.riders);
export const selectActiveRiders = (state: RootState) =>
  state.riders.activeRiderIds.map(id => state.riders.riders[id]).filter(Boolean);
export const selectLeader = (state: RootState) =>
  state.riders.leaderId ? state.riders.riders[state.riders.leaderId] : null;
export const selectRiderById = (riderId: string) => (state: RootState) =>
  state.riders.riders[riderId];

export const selectCurrentRide = (state: RootState) => state.ride.currentRide;
export const selectRecentRides = (state: RootState) => state.ride.recentRides;
export const selectCurrentDayWaypoints = (state: RootState) => {
  const ride = state.ride.currentRide;
  if (!ride) return [];
  return ride.days[ride.currentDayIndex].waypoints;
};

export default store;
