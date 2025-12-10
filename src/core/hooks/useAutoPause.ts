import {useEffect, useCallback, useState} from 'react';
import {useDispatch, useSelector} from 'react-redux';
import AutoPauseService, {AutoPauseStatus} from '@domain/services/AutoPauseService';
import TrackingService from '@domain/services/TrackingService';
import {pauseRide} from '@domain/usecases/PauseRide';
import {resumeRide} from '@domain/usecases/ResumeRide';
import {
  setAutoPauseState,
  pauseTracking,
  resumeTracking,
} from '@state/slices/tracking.slice';
import {setRideStatus} from '@state/slices/ride.slice';
import {selectIsTracking, selectIsPaused, AppDispatch, RootState} from '@state/store';
import {GeolocationConfig} from '@config/geolocation.config';

export interface UseAutoPauseOptions {
  enabled?: boolean;
  onAutoPause?: () => void;
  onAutoResume?: () => void;
}

export interface UseAutoPauseResult {
  isAutoPauseEnabled: boolean;
  autoPauseStatus: AutoPauseStatus;
  enable: () => void;
  disable: () => void;
  configure: (config: Partial<GeolocationConfig['autoPause']>) => void;
  forceResume: () => void;
}

export const useAutoPause = (
  options: UseAutoPauseOptions = {},
): UseAutoPauseResult => {
  const {enabled = true, onAutoPause, onAutoResume} = options;
  const dispatch = useDispatch<AppDispatch>();
  const isTracking = useSelector(selectIsTracking);
  const isPaused = useSelector(selectIsPaused);
  const autoPauseState = useSelector(
    (state: RootState) => state.tracking.autoPauseState,
  );

  const [isAutoPauseEnabled, setIsAutoPauseEnabled] = useState(enabled);
  const [autoPauseStatus, setAutoPauseStatus] = useState<AutoPauseStatus>(
    AutoPauseService.getStatus(),
  );

  const handleAutoPause = useCallback(async () => {
    console.log('[useAutoPause] Auto-pause triggered');
    await pauseRide();
    dispatch(pauseTracking());
    dispatch(setRideStatus('paused'));
    dispatch(setAutoPauseState('paused'));
    onAutoPause?.();
  }, [dispatch, onAutoPause]);

  const handleAutoResume = useCallback(async () => {
    console.log('[useAutoPause] Auto-resume triggered');
    await resumeRide();
    dispatch(resumeTracking());
    dispatch(setRideStatus('active'));
    dispatch(setAutoPauseState('moving'));
    onAutoResume?.();
  }, [dispatch, onAutoResume]);

  useEffect(() => {
    if (!isTracking || !isAutoPauseEnabled) {
      return;
    }

    AutoPauseService.setCallbacks(handleAutoPause, handleAutoResume);

    const unsubscribe = TrackingService.onLocation(location => {
      const status = AutoPauseService.processLocation(location);
      setAutoPauseStatus(status);
      dispatch(setAutoPauseState(status.state));
    });

    return () => {
      unsubscribe();
    };
  }, [
    isTracking,
    isAutoPauseEnabled,
    handleAutoPause,
    handleAutoResume,
    dispatch,
  ]);

  const enable = useCallback(() => {
    setIsAutoPauseEnabled(true);
    AutoPauseService.enable();
  }, []);

  const disable = useCallback(() => {
    setIsAutoPauseEnabled(false);
    AutoPauseService.disable();
  }, []);

  const configure = useCallback(
    (config: Partial<GeolocationConfig['autoPause']>) => {
      AutoPauseService.configure(config);
    },
    [],
  );

  const forceResume = useCallback(() => {
    AutoPauseService.forceResume();
    dispatch(setAutoPauseState('moving'));
    setAutoPauseStatus(AutoPauseService.getStatus());
  }, [dispatch]);

  return {
    isAutoPauseEnabled,
    autoPauseStatus,
    enable,
    disable,
    configure,
    forceResume,
  };
};

export default useAutoPause;
