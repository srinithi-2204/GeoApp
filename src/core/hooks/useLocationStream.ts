import {useState, useEffect, useCallback, useRef} from 'react';
import {BackgroundGeolocationWrapper} from '@core/background';
import {LocationPoint} from '@data/models';

export interface UseLocationStreamOptions {
  enabled?: boolean;
  onLocation?: (location: LocationPoint) => void;
  onError?: (error: Error) => void;
}

export interface UseLocationStreamResult {
  location: LocationPoint | null;
  isStreaming: boolean;
  error: Error | null;
  startStream: () => void;
  stopStream: () => void;
  getCurrentPosition: () => Promise<LocationPoint>;
}

export const useLocationStream = (
  options: UseLocationStreamOptions = {},
): UseLocationStreamResult => {
  const {enabled = true, onLocation, onError} = options;
  const [location, setLocation] = useState<LocationPoint | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const unsubscribeRef = useRef<(() => void) | null>(null);
  const errorUnsubscribeRef = useRef<(() => void) | null>(null);

  const handleLocation = useCallback(
    (newLocation: LocationPoint) => {
      setLocation(newLocation);
      setError(null);
      onLocation?.(newLocation);
    },
    [onLocation],
  );

  const handleError = useCallback(
    (err: Error) => {
      setError(err);
      onError?.(err);
    },
    [onError],
  );

  const startStream = useCallback(() => {
    if (isStreaming) {
      return;
    }

    unsubscribeRef.current = BackgroundGeolocationWrapper.onLocation(handleLocation);
    errorUnsubscribeRef.current = BackgroundGeolocationWrapper.onError(handleError);
    setIsStreaming(true);
    setError(null);
  }, [isStreaming, handleLocation, handleError]);

  const stopStream = useCallback(() => {
    if (unsubscribeRef.current) {
      unsubscribeRef.current();
      unsubscribeRef.current = null;
    }
    if (errorUnsubscribeRef.current) {
      errorUnsubscribeRef.current();
      errorUnsubscribeRef.current = null;
    }
    setIsStreaming(false);
  }, []);

  const getCurrentPosition = useCallback(async (): Promise<LocationPoint> => {
    try {
      const pos = await BackgroundGeolocationWrapper.getCurrentPosition();
      setLocation(pos);
      return pos;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to get position');
      setError(error);
      throw error;
    }
  }, []);

  useEffect(() => {
    if (enabled) {
      startStream();
    } else {
      stopStream();
    }

    return () => {
      stopStream();
    };
  }, [enabled, startStream, stopStream]);

  return {
    location,
    isStreaming,
    error,
    startStream,
    stopStream,
    getCurrentPosition,
  };
};

export default useLocationStream;
