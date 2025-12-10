import {LocationPoint} from './LocationPoint';
import {Waypoint} from './Waypoint';

export type RideStatus =
  | 'pending'
  | 'active'
  | 'paused'
  | 'completed'
  | 'cancelled';
export type RideType = 'single_day' | 'multi_day';

export interface RideDay {
  dayNumber: number;
  date: string;
  startTime: number | null;
  endTime: number | null;
  distance: number;
  duration: number;
  path: LocationPoint[];
  waypoints: Waypoint[];
  status: RideStatus;
}

export interface Ride {
  id: string;
  name: string;
  description?: string;
  type: RideType;
  status: RideStatus;
  createdAt: number;
  updatedAt: number;
  startTime: number | null;
  endTime: number | null;
  totalDistance: number;
  totalDuration: number;
  currentDayIndex: number;
  days: RideDay[];
  leaderId: string;
  memberIds: string[];
  plannedRoute?: {
    coordinates: Array<{latitude: number; longitude: number}>;
    waypoints: Waypoint[];
  };
  settings: RideSettings;
}

export interface RideSettings {
  autoPauseEnabled: boolean;
  autoPauseSpeedThreshold: number;
  autoPauseDuration: number;
  autoResumeSpeedThreshold: number;
  autoResumeDuration: number;
  distanceFilter: number;
  accuracyThreshold: number;
}

export const DEFAULT_RIDE_SETTINGS: RideSettings = {
  autoPauseEnabled: true,
  autoPauseSpeedThreshold: 2,
  autoPauseDuration: 120,
  autoResumeSpeedThreshold: 2,
  autoResumeDuration: 15,
  distanceFilter: 10,
  accuracyThreshold: 50,
};

export const createNewRide = (
  id: string,
  name: string,
  leaderId: string,
  type: RideType = 'single_day',
  plannedWaypoints: Waypoint[] = [],
): Ride => {
  const now = Date.now();
  return {
    id,
    name,
    type,
    status: 'pending',
    createdAt: now,
    updatedAt: now,
    startTime: null,
    endTime: null,
    totalDistance: 0,
    totalDuration: 0,
    currentDayIndex: 0,
    days: [
      {
        dayNumber: 1,
        date: new Date().toISOString().split('T')[0],
        startTime: null,
        endTime: null,
        distance: 0,
        duration: 0,
        path: [],
        waypoints: plannedWaypoints,
        status: 'pending',
      },
    ],
    leaderId,
    memberIds: [leaderId],
    plannedRoute: plannedWaypoints.length
      ? {
          coordinates: plannedWaypoints.map(wp => ({
            latitude: wp.latitude,
            longitude: wp.longitude,
          })),
          waypoints: plannedWaypoints,
        }
      : undefined,
    settings: DEFAULT_RIDE_SETTINGS,
  };
};
