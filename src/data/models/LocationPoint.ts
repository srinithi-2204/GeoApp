export interface LocationPoint {
  id: string;
  latitude: number;
  longitude: number;
  altitude: number | null;
  accuracy: number;
  speed: number | null;
  heading: number | null;
  timestamp: number;
  isFiltered: boolean;
  battery?: {
    level: number;
    isCharging: boolean;
  };
}

export interface RawLocation {
  coords: {
    latitude: number;
    longitude: number;
    altitude: number | null;
    accuracy: number;
    speed: number | null;
    heading: number | null;
  };
  timestamp: string | number;
  battery?: {
    level: number;
    is_charging: boolean;
  };
}

export const createLocationPoint = (
  raw: RawLocation,
  id: string,
  isFiltered = false,
): LocationPoint => ({
  id,
  latitude: raw.coords.latitude,
  longitude: raw.coords.longitude,
  altitude: raw.coords.altitude,
  accuracy: raw.coords.accuracy,
  speed: raw.coords.speed,
  heading: raw.coords.heading,
  timestamp:
    typeof raw.timestamp === 'string'
      ? new Date(raw.timestamp).getTime()
      : raw.timestamp,
  isFiltered,
  battery: raw.battery
    ? {
        level: raw.battery.level,
        isCharging: raw.battery.is_charging,
      }
    : undefined,
});
