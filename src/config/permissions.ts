import {Platform, PermissionsAndroid, Alert, Linking} from 'react-native';

export type PermissionStatus = 'granted' | 'denied' | 'blocked' | 'unavailable';

export interface PermissionResult {
  location: PermissionStatus;
  backgroundLocation: PermissionStatus;
  motion: PermissionStatus;
}

export const requestLocationPermission = async (): Promise<PermissionStatus> => {
  if (Platform.OS === 'ios') {
    return 'granted';
  }

  try {
    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      {
        title: 'Location Permission',
        message: 'GeoApp needs access to your location to track your ride.',
        buttonNeutral: 'Ask Me Later',
        buttonNegative: 'Cancel',
        buttonPositive: 'OK',
      },
    );

    if (granted === PermissionsAndroid.RESULTS.GRANTED) {
      return 'granted';
    } else if (granted === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) {
      return 'blocked';
    }
    return 'denied';
  } catch (err) {
    console.error('Location permission error:', err);
    return 'denied';
  }
};

export const requestBackgroundLocationPermission = async (): Promise<PermissionStatus> => {
  if (Platform.OS === 'ios') {
    return 'granted';
  }

  if (Platform.Version < 29) {
    return 'granted';
  }

  try {
    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.ACCESS_BACKGROUND_LOCATION,
      {
        title: 'Background Location Permission',
        message:
          'GeoApp needs background location access to track your ride even when the app is minimized.',
        buttonNeutral: 'Ask Me Later',
        buttonNegative: 'Cancel',
        buttonPositive: 'OK',
      },
    );

    if (granted === PermissionsAndroid.RESULTS.GRANTED) {
      return 'granted';
    } else if (granted === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) {
      return 'blocked';
    }
    return 'denied';
  } catch (err) {
    console.error('Background location permission error:', err);
    return 'denied';
  }
};

export const requestAllPermissions = async (): Promise<PermissionResult> => {
  const location = await requestLocationPermission();

  let backgroundLocation: PermissionStatus = 'unavailable';
  if (location === 'granted') {
    backgroundLocation = await requestBackgroundLocationPermission();
  }

  return {
    location,
    backgroundLocation,
    motion: 'granted',
  };
};

export const checkPermissions = async (): Promise<PermissionResult> => {
  if (Platform.OS === 'ios') {
    return {
      location: 'granted',
      backgroundLocation: 'granted',
      motion: 'granted',
    };
  }

  const locationGranted = await PermissionsAndroid.check(
    PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
  );

  let backgroundGranted = true;
  if (Platform.Version >= 29) {
    backgroundGranted = await PermissionsAndroid.check(
      PermissionsAndroid.PERMISSIONS.ACCESS_BACKGROUND_LOCATION,
    );
  }

  return {
    location: locationGranted ? 'granted' : 'denied',
    backgroundLocation: backgroundGranted ? 'granted' : 'denied',
    motion: 'granted',
  };
};

export const openSettings = (): void => {
  Alert.alert(
    'Permission Required',
    'Please enable location permissions in settings to use this feature.',
    [
      {text: 'Cancel', style: 'cancel'},
      {text: 'Open Settings', onPress: () => Linking.openSettings()},
    ],
  );
};

export const hasAllRequiredPermissions = (result: PermissionResult): boolean => {
  return (
    result.location === 'granted' && result.backgroundLocation === 'granted'
  );
};
