import {useState, useEffect, useCallback} from 'react';
import {AppState, AppStateStatus} from 'react-native';
import {
  requestAllPermissions,
  checkPermissions,
  hasAllRequiredPermissions,
  openSettings,
  PermissionResult,
  PermissionStatus,
} from '@config/permissions';

export interface UsePermissionsResult {
  permissions: PermissionResult | null;
  isChecking: boolean;
  hasAllPermissions: boolean;
  locationStatus: PermissionStatus | null;
  backgroundLocationStatus: PermissionStatus | null;
  requestPermissions: () => Promise<boolean>;
  checkCurrentPermissions: () => Promise<PermissionResult>;
  openAppSettings: () => void;
}

export const usePermissions = (): UsePermissionsResult => {
  const [permissions, setPermissions] = useState<PermissionResult | null>(null);
  const [isChecking, setIsChecking] = useState(true);

  const checkCurrentPermissions = useCallback(async (): Promise<PermissionResult> => {
    setIsChecking(true);
    try {
      const result = await checkPermissions();
      setPermissions(result);
      return result;
    } finally {
      setIsChecking(false);
    }
  }, []);

  const requestPermissions = useCallback(async (): Promise<boolean> => {
    setIsChecking(true);
    try {
      const result = await requestAllPermissions();
      setPermissions(result);
      return hasAllRequiredPermissions(result);
    } finally {
      setIsChecking(false);
    }
  }, []);

  const openAppSettings = useCallback(() => {
    openSettings();
  }, []);

  useEffect(() => {
    checkCurrentPermissions();
  }, [checkCurrentPermissions]);

  useEffect(() => {
    const handleAppStateChange = (nextAppState: AppStateStatus) => {
      if (nextAppState === 'active') {
        checkCurrentPermissions();
      }
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);

    return () => {
      subscription.remove();
    };
  }, [checkCurrentPermissions]);

  const hasAllPermissions = permissions
    ? hasAllRequiredPermissions(permissions)
    : false;

  return {
    permissions,
    isChecking,
    hasAllPermissions,
    locationStatus: permissions?.location ?? null,
    backgroundLocationStatus: permissions?.backgroundLocation ?? null,
    requestPermissions,
    checkCurrentPermissions,
    openAppSettings,
  };
};

export default usePermissions;
