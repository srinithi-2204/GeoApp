import {useEffect, useCallback} from 'react';
import {useDispatch, useSelector} from 'react-redux';
import TrackingService from '@domain/services/TrackingService';
import {
  setInitialized,
  startTracking as startTrackingAction,
  stopTracking as stopTrackingAction,
  pauseTracking as pauseTrackingAction,
  resumeTracking as resumeTrackingAction,
  addLocation,
  updateStats,
  setError,
} from '@state/slices/tracking.slice';
import {
  setCurrentRide,
  updateRideStats,
  setRideStatus,
  clearCurrentRide,
} from '@state/slices/ride.slice';
import {
  selectIsTracking,
  selectIsPaused,
  selectTrackingStats,
  selectPath,
  selectLastLocation,
  selectCurrentRide,
  AppDispatch,
  RootState,
} from '@state/store';
import {startRide} from '@domain/usecases/StartRide';
import {pauseRide} from '@domain/usecases/PauseRide';
import {resumeRide} from '@domain/usecases/ResumeRide';
import {finishRide} from '@domain/usecases/FinishRide';
import {Waypoint} from '@data/models';

export const useLiveTracking = () => {
  const dispatch = useDispatch<AppDispatch>();
  const isTracking = useSelector(selectIsTracking);
  const isPaused = useSelector(selectIsPaused);
  const stats = useSelector(selectTrackingStats);
  const path = useSelector(selectPath);
  const lastLocation = useSelector(selectLastLocation);
  const currentRide = useSelector(selectCurrentRide);
  const isInitialized = useSelector((state: RootState) => state.tracking.isInitialized);
  const error = useSelector((state: RootState) => state.tracking.error);

  useEffect(() => {
    const initTracking = async () => {
      try {
        await TrackingService.initialize();
        dispatch(setInitialized(true));
      } catch (err) {
        dispatch(setError(err instanceof Error ? err.message : 'Failed to initialize tracking'));
      }
    };

    if (!isInitialized) {
      initTracking();
    }

    const unsubscribeLocation = TrackingService.onLocation(location => {
      dispatch(addLocation(location));
    });

    const unsubscribeStats = TrackingService.onStatsUpdate(newStats => {
      dispatch(updateStats(newStats));
      dispatch(updateRideStats({
        distance: newStats.distance,
        duration: newStats.duration,
      }));
    });

    return () => {
      unsubscribeLocation();
      unsubscribeStats();
    };
  }, [dispatch, isInitialized]);

  const start = useCallback(
    async (
      name: string,
      leaderId: string,
      options?: {
        type?: 'single_day' | 'multi_day';
        plannedWaypoints?: Waypoint[];
        autoPauseEnabled?: boolean;
      },
    ) => {
      try {
        const result = await startRide({
          name,
          leaderId,
          type: options?.type,
          plannedWaypoints: options?.plannedWaypoints,
          autoPauseEnabled: options?.autoPauseEnabled,
        });

        if (result.success && result.ride) {
          dispatch(startTrackingAction(result.ride.id));
          dispatch(setCurrentRide(result.ride));
          return {success: true, ride: result.ride};
        }

        dispatch(setError(result.error || 'Failed to start ride'));
        return {success: false, error: result.error};
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Failed to start ride';
        dispatch(setError(errorMsg));
        return {success: false, error: errorMsg};
      }
    },
    [dispatch],
  );

  const pause = useCallback(async () => {
    try {
      const result = await pauseRide();

      if (result.success) {
        dispatch(pauseTrackingAction());
        dispatch(setRideStatus('paused'));
        return {success: true};
      }

      dispatch(setError(result.error || 'Failed to pause ride'));
      return {success: false, error: result.error};
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to pause ride';
      dispatch(setError(errorMsg));
      return {success: false, error: errorMsg};
    }
  }, [dispatch]);

  const resume = useCallback(async () => {
    try {
      const result = await resumeRide();

      if (result.success) {
        dispatch(resumeTrackingAction());
        dispatch(setRideStatus('active'));
        return {success: true};
      }

      dispatch(setError(result.error || 'Failed to resume ride'));
      return {success: false, error: result.error};
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to resume ride';
      dispatch(setError(errorMsg));
      return {success: false, error: errorMsg};
    }
  }, [dispatch]);

  const finish = useCallback(async () => {
    try {
      const result = await finishRide();

      if (result.success) {
        dispatch(stopTrackingAction());
        dispatch(clearCurrentRide());
        return {success: true, ride: result.ride, stats: result.stats};
      }

      dispatch(setError(result.error || 'Failed to finish ride'));
      return {success: false, error: result.error};
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to finish ride';
      dispatch(setError(errorMsg));
      return {success: false, error: errorMsg};
    }
  }, [dispatch]);

  const getCurrentPosition = useCallback(async () => {
    return TrackingService.getCurrentPosition();
  }, []);

  return {
    isTracking,
    isPaused,
    isInitialized,
    stats,
    path,
    lastLocation,
    currentRide,
    error,
    start,
    pause,
    resume,
    finish,
    getCurrentPosition,
  };
};

export default useLiveTracking;
