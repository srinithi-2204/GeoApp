import {LocationPoint} from './LocationPoint';
import {Waypoint} from './Waypoint';

export interface Roadbook {
  id: string;
  rideId: string;
  name: string;
  createdAt: number;
  totalDistance: number;
  totalDuration: number;
  days: RoadbookDay[];
  summary: RoadbookSummary;
  exportedFormats: ExportFormat[];
}

export interface RoadbookDay {
  dayNumber: number;
  date: string;
  distance: number;
  duration: number;
  avgSpeed: number;
  maxSpeed: number;
  elevationGain: number;
  elevationLoss: number;
  path: LocationPoint[];
  waypoints: Waypoint[];
  segments: RouteSegment[];
}

export interface RouteSegment {
  id: string;
  startIndex: number;
  endIndex: number;
  distance: number;
  duration: number;
  avgSpeed: number;
  type: 'moving' | 'stopped';
}

export interface RoadbookSummary {
  totalDays: number;
  totalDistance: number;
  totalDuration: number;
  totalMovingTime: number;
  totalStoppedTime: number;
  avgSpeed: number;
  maxSpeed: number;
  totalElevationGain: number;
  totalElevationLoss: number;
  waypointsVisited: number;
  waypointsTotal: number;
}

export type ExportFormat = 'gpx' | 'kml' | 'json' | 'pdf';

export const createRoadbook = (
  id: string,
  rideId: string,
  name: string,
  days: RoadbookDay[],
): Roadbook => {
  const summary = calculateRoadbookSummary(days);

  return {
    id,
    rideId,
    name,
    createdAt: Date.now(),
    totalDistance: summary.totalDistance,
    totalDuration: summary.totalDuration,
    days,
    summary,
    exportedFormats: [],
  };
};

const calculateRoadbookSummary = (days: RoadbookDay[]): RoadbookSummary => {
  let totalDistance = 0;
  let totalDuration = 0;
  let totalMovingTime = 0;
  let totalStoppedTime = 0;
  let maxSpeed = 0;
  let totalElevationGain = 0;
  let totalElevationLoss = 0;
  let waypointsVisited = 0;
  let waypointsTotal = 0;

  for (const day of days) {
    totalDistance += day.distance;
    totalDuration += day.duration;
    totalElevationGain += day.elevationGain;
    totalElevationLoss += day.elevationLoss;

    if (day.maxSpeed > maxSpeed) {
      maxSpeed = day.maxSpeed;
    }

    waypointsTotal += day.waypoints.length;
    waypointsVisited += day.waypoints.filter(wp => wp.isVisited).length;

    for (const segment of day.segments) {
      if (segment.type === 'moving') {
        totalMovingTime += segment.duration;
      } else {
        totalStoppedTime += segment.duration;
      }
    }
  }

  const avgSpeed = totalMovingTime > 0 ? totalDistance / (totalMovingTime / 1000) : 0;

  return {
    totalDays: days.length,
    totalDistance,
    totalDuration,
    totalMovingTime,
    totalStoppedTime,
    avgSpeed,
    maxSpeed,
    totalElevationGain,
    totalElevationLoss,
    waypointsVisited,
    waypointsTotal,
  };
};
