import {createSlice, PayloadAction} from '@reduxjs/toolkit';
import {Rider, LocationPoint} from '@data/models';

export interface RidersState {
  riders: Record<string, Rider>;
  activeRiderIds: string[];
  leaderId: string | null;
  lastUpdated: number | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: RidersState = {
  riders: {},
  activeRiderIds: [],
  leaderId: null,
  lastUpdated: null,
  isLoading: false,
  error: null,
};

const ridersSlice = createSlice({
  name: 'riders',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setRiders: (state, action: PayloadAction<Rider[]>) => {
      state.riders = {};
      state.activeRiderIds = [];

      action.payload.forEach(rider => {
        state.riders[rider.id] = rider;
        if (rider.status === 'active') {
          state.activeRiderIds.push(rider.id);
        }
        if (rider.role === 'leader') {
          state.leaderId = rider.id;
        }
      });

      state.lastUpdated = Date.now();
      state.isLoading = false;
    },
    addRider: (state, action: PayloadAction<Rider>) => {
      const rider = action.payload;
      state.riders[rider.id] = rider;

      if (rider.status === 'active' && !state.activeRiderIds.includes(rider.id)) {
        state.activeRiderIds.push(rider.id);
      }

      if (rider.role === 'leader') {
        state.leaderId = rider.id;
      }

      state.lastUpdated = Date.now();
    },
    removeRider: (state, action: PayloadAction<string>) => {
      const riderId = action.payload;
      delete state.riders[riderId];
      state.activeRiderIds = state.activeRiderIds.filter(id => id !== riderId);

      if (state.leaderId === riderId) {
        state.leaderId = null;
      }

      state.lastUpdated = Date.now();
    },
    updateRiderLocation: (
      state,
      action: PayloadAction<{riderId: string; location: LocationPoint}>,
    ) => {
      const {riderId, location} = action.payload;
      const rider = state.riders[riderId];

      if (rider) {
        rider.currentLocation = location;
        rider.lastSeenAt = location.timestamp;
        rider.status = 'active';

        if (!state.activeRiderIds.includes(riderId)) {
          state.activeRiderIds.push(riderId);
        }

        state.lastUpdated = Date.now();
      }
    },
    updateRiderStatus: (
      state,
      action: PayloadAction<{riderId: string; status: Rider['status']}>,
    ) => {
      const {riderId, status} = action.payload;
      const rider = state.riders[riderId];

      if (rider) {
        rider.status = status;
        rider.lastSeenAt = Date.now();

        if (status === 'active' && !state.activeRiderIds.includes(riderId)) {
          state.activeRiderIds.push(riderId);
        } else if (status !== 'active') {
          state.activeRiderIds = state.activeRiderIds.filter(id => id !== riderId);
        }

        state.lastUpdated = Date.now();
      }
    },
    batchUpdateRiders: (
      state,
      action: PayloadAction<Array<{riderId: string; location: LocationPoint; status?: Rider['status']}>>,
    ) => {
      action.payload.forEach(update => {
        const rider = state.riders[update.riderId];
        if (rider) {
          rider.currentLocation = update.location;
          rider.lastSeenAt = update.location.timestamp;

          if (update.status) {
            rider.status = update.status;
          } else {
            rider.status = 'active';
          }

          if (rider.status === 'active' && !state.activeRiderIds.includes(update.riderId)) {
            state.activeRiderIds.push(update.riderId);
          }
        }
      });

      state.lastUpdated = Date.now();
    },
    markStaleRiders: (state, action: PayloadAction<number>) => {
      const staleThreshold = action.payload;
      const now = Date.now();

      Object.values(state.riders).forEach(rider => {
        if (rider.status === 'active' && now - rider.lastSeenAt > staleThreshold) {
          rider.status = 'offline';
          state.activeRiderIds = state.activeRiderIds.filter(id => id !== rider.id);
        }
      });

      state.lastUpdated = now;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
      state.isLoading = false;
    },
    clearRiders: () => initialState,
  },
});

export const {
  setLoading,
  setRiders,
  addRider,
  removeRider,
  updateRiderLocation,
  updateRiderStatus,
  batchUpdateRiders,
  markStaleRiders,
  setError,
  clearRiders,
} = ridersSlice.actions;

export default ridersSlice.reducer;
