import {LocationPoint} from './LocationPoint';

export type RiderStatus = 'active' | 'paused' | 'offline' | 'sos';
export type RiderRole = 'leader' | 'member';

export interface Rider {
  id: string;
  name: string;
  avatarUrl?: string;
  role: RiderRole;
  status: RiderStatus;
  currentLocation: LocationPoint | null;
  lastSeenAt: number;
  path: LocationPoint[];
  stats: RiderStats;
  deviceInfo?: DeviceInfo;
}

export interface RiderStats {
  distance: number;
  duration: number;
  avgSpeed: number;
  maxSpeed: number;
  currentSpeed: number;
}

export interface DeviceInfo {
  platform: 'ios' | 'android';
  batteryLevel: number;
  isCharging: boolean;
  signalStrength?: number;
}

export const createRider = (
  id: string,
  name: string,
  role: RiderRole = 'member',
  avatarUrl?: string,
): Rider => ({
  id,
  name,
  avatarUrl,
  role,
  status: 'offline',
  currentLocation: null,
  lastSeenAt: Date.now(),
  path: [],
  stats: {
    distance: 0,
    duration: 0,
    avgSpeed: 0,
    maxSpeed: 0,
    currentSpeed: 0,
  },
});

export const updateRiderLocation = (
  rider: Rider,
  location: LocationPoint,
): Rider => {
  const newPath = [...rider.path, location];
  const newStats = calculateRiderStats(newPath);

  return {
    ...rider,
    currentLocation: location,
    lastSeenAt: location.timestamp,
    path: newPath,
    stats: newStats,
    status: 'active',
  };
};

const calculateRiderStats = (path: LocationPoint[]): RiderStats => {
  if (path.length < 2) {
    return {
      distance: 0,
      duration: 0,
      avgSpeed: 0,
      maxSpeed: 0,
      currentSpeed: path[0]?.speed ?? 0,
    };
  }

  let totalDistance = 0;
  let maxSpeed = 0;

  for (let i = 1; i < path.length; i++) {
    const prev = path[i - 1];
    const curr = path[i];
    totalDistance += haversineDistance(
      prev.latitude,
      prev.longitude,
      curr.latitude,
      curr.longitude,
    );
    if (curr.speed && curr.speed > maxSpeed) {
      maxSpeed = curr.speed;
    }
  }

  const duration = path[path.length - 1].timestamp - path[0].timestamp;
  const avgSpeed = duration > 0 ? totalDistance / (duration / 1000) : 0;
  const currentSpeed = path[path.length - 1].speed ?? 0;

  return {
    distance: totalDistance,
    duration,
    avgSpeed,
    maxSpeed,
    currentSpeed,
  };
};

const haversineDistance = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number => {
  const R = 6371e3;
  const phi1 = (lat1 * Math.PI) / 180;
  const phi2 = (lat2 * Math.PI) / 180;
  const deltaPhi = ((lat2 - lat1) * Math.PI) / 180;
  const deltaLambda = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
    Math.cos(phi1) *
      Math.cos(phi2) *
      Math.sin(deltaLambda / 2) *
      Math.sin(deltaLambda / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
};
